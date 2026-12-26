// lib/mailheaders.ts
// Xat sarlavhalarini o‘qiydi va phishing belgilarini topadi. Faqat yopishtirilgan matn tahlil qilinadi:
// SPF, DKIM va DMARC qayta tekshirilmaydi, ularni qabul qilgan server yozib qo‘ygan natijadan olinadi.

export type MailHeader = { name: string; value: string };

export type MailAnalysis = {
  from: string;
  fromDomain: string;
  replyTo: string | null;
  replyToDomain: string | null;
  returnPath: string | null;
  returnPathDomain: string | null;
  subject: string;
  messageId: string | null;
  receivedCount: number;
  auth: { spf: string | null; dkim: string | null; dmarc: string | null };
  issues: string[];
};

/** Birinchi bo‘sh qatorgacha sarlavhalar turadi, undan keyin xat tanasi boshlanadi. */
export function parseHeaders(raw: string): { headers: MailHeader[]; body: string } {
  const lines = raw.split(/\r?\n/);
  const blank = lines.indexOf("");
  const end = blank === -1 ? lines.length : blank;

  const headers: MailHeader[] = [];
  let current: MailHeader | undefined;
  for (const line of lines.slice(0, end)) {
    if (/^[ \t]/.test(line)) {
      // Uzun sarlavha keyingi qatorda bo‘sh joy bilan davom etadi
      if (current) current.value = `${current.value} ${line.trim()}`.trim();
      continue;
    }
    // Nomda bo‘sh joy bo‘lmaydi, shuning uchun mbox’ning "From olim@example.uz ..." qatori mos kelmaydi
    const match = /^([^\s:]+)[ \t]*:(.*)$/.exec(line);
    current = match ? { name: match[1], value: match[2].trim() } : undefined;
    if (current) headers.push(current);
  }
  return { headers, body: lines.slice(end + 1).join("\n") };
}

const withoutComments = (value: string) => value.replace(/\([^()]*\)/g, " ");

/** Manzil domeni. Ism va izoh qismi olib tashlanadi: u yerga istalgan boshqa manzilni yozib qo‘yish mumkin. */
function domainOf(value: string | null): string | null {
  const bare = withoutComments((value ?? "").replace(/"(?:[^"\\]|\\.)*"/g, ""));
  const address = /<([^<>]*)>/.exec(bare)?.[1] ?? bare;
  const at = address.lastIndexOf("@");
  const domain = at === -1 ? "" : address.slice(at + 1).split(/[\s<>,;]/, 1)[0];
  return domain.toLowerCase() || null;
}

const ENCODED_WORD = /=\?([^?\s]+)\?([bq])\?([^?\s]*)\?=/gi;

/** "=?UTF-8?B?...?=" ko‘rinishida kodlangan matnni o‘qiladigan holga keltiradi (RFC 2047). */
function decodeWords(value: string): string {
  return value
    .replace(/\?=\s+=\?/g, "?==?") // qo‘shni bo‘laklar orasidagi bo‘sh joy matnga kirmaydi
    .replace(ENCODED_WORD, (word: string, charset: string, encoding: string, text: string) => {
      try {
        const binary =
          encoding.toLowerCase() === "b"
            ? atob(text)
            : text
                .replaceAll("_", " ")
                .replace(/=([0-9a-f]{2})/gi, (_: string, hex: string) =>
                  String.fromCharCode(parseInt(hex, 16)),
                );
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        return new TextDecoder(charset).decode(bytes);
      } catch {
        return word; // notanish kodirovka yoki buzilgan matn o‘z holicha qoladi
      }
    });
}

/** Sarlavha umuman topilmasa null qaytaradi. */
export function analyzeMail(raw: string): MailAnalysis | null {
  const { headers } = parseHeaders(raw.trimStart());
  if (headers.length === 0) return null;

  const all = (name: string) =>
    headers.filter((header) => header.name.toLowerCase() === name).map(({ value }) => value);
  const first = (name: string): string | null => all(name)[0] ?? null;

  const from = first("from");
  const fromDomain = domainOf(from);
  const replyTo = first("reply-to");
  const replyToDomain = domainOf(replyTo);
  const returnPath = first("return-path");
  const returnPathDomain = domainOf(returnPath);
  const receivedCount = all("received").length;

  // Har bir server o‘z natijasini tepaga yozadi, shuning uchun birinchi uchragani oxirgi serverniki
  const authResults = all("authentication-results").map(withoutComments);
  const authResult = (method: keyof MailAnalysis["auth"]): string | null =>
    new RegExp(`(?:^|[\\s;])${method}\\s*=\\s*(\\w+)`, "i")
      .exec(authResults.join(";"))?.[1]
      .toLowerCase() ?? null;
  const auth = { spf: authResult("spf"), dkim: authResult("dkim"), dmarc: authResult("dmarc") };

  const issues: string[] = [];
  if (from === null) issues.push("From sarlavhasi yo‘q");
  if (fromDomain && replyToDomain && replyToDomain !== fromDomain) {
    issues.push(`Reply-To manzili From bilan mos emas: ${replyToDomain} ≠ ${fromDomain}`);
  }
  if (fromDomain && returnPathDomain && returnPathDomain !== fromDomain) {
    issues.push(`Return-Path domeni From domeniga mos emas: ${returnPathDomain} ≠ ${fromDomain}`);
  }
  if (auth.spf && ["fail", "softfail", "none"].includes(auth.spf)) {
    issues.push(`SPF natijasi: ${auth.spf}`);
  }
  if (auth.dkim === "fail") issues.push("DKIM natijasi: fail");
  if (auth.dmarc === "fail") issues.push("DMARC natijasi: fail");
  if (receivedCount === 0) {
    issues.push("Received sarlavhasi yo‘q — sarlavhalar qo‘lda yozilgan bo‘lishi mumkin");
  }
  if (authResults.length === 0) {
    issues.push("Authentication-Results yo‘q — SPF, DKIM va DMARC noma’lum");
  }

  return {
    from: decodeWords(from ?? ""),
    fromDomain: fromDomain ?? "",
    replyTo: replyTo === null ? null : decodeWords(replyTo),
    replyToDomain,
    returnPath,
    returnPathDomain,
    subject: decodeWords(first("subject") ?? ""),
    messageId: first("message-id"),
    receivedCount,
    auth,
    issues,
  };
}
