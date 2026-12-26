// lib/mailheaders.test.ts
// Xat sarlavhalari: bo‘laklash, soxta manzil belgilari va SPF/DKIM/DMARC natijalari.
import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeMail, parseHeaders } from "./mailheaders.ts";

const SUSPICIOUS = [
  "Return-Path: <bounce@spam.ru>",
  "Received: from mail.spam.ru (mail.spam.ru [203.0.113.7])",
  "\tby mx.example.uz with ESMTP id 4Xk2; Mon, 5 Jan 2026 09:12:44 +0500",
  "Authentication-Results: mx.example.uz;",
  " spf=fail smtp.mailfrom=bounce@spam.ru;",
  " dkim=fail header.d=yandex-support.top;",
  " dmarc=fail header.from=yandex-support.top",
  "From: Yandex <security@yandex-support.top>",
  "Reply-To: help@mail-verify.ru",
  "Subject: Akkauntingiz bloklandi",
  "Message-ID: <20260105041244.1@spam.ru>",
  "",
  "Hurmatli foydalanuvchi!",
].join("\r\n");

const HEALTHY = `Return-Path: <news@example.uz>
Received: from out.example.uz by mx.example.org; Mon, 5 Jan 2026 09:12:44 +0500
Received: from app.example.uz by out.example.uz; Mon, 5 Jan 2026 09:12:43 +0500
Authentication-Results: mx.example.org; spf=pass smtp.mailfrom=news@example.uz; dkim=pass header.d=example.uz; dmarc=pass (p=REJECT) header.from=example.uz
From: "Example yangiliklari" <news@Example.UZ>
Subject: Yanvar yangiliklari

Salom!`;

/** Tekshirilayotgan sarlavhadan boshqa hammasi joyida bo‘lgan xat. */
const mail = (...lines: string[]) =>
  analyzeMail(
    ["Received: from a by b", "Authentication-Results: b; spf=pass; dkim=pass; dmarc=pass", ...lines].join("\n"),
  );

test("shubhali xat: hamma maydon va belgilar tartibi bilan", () => {
  assert.deepEqual(analyzeMail(SUSPICIOUS), {
    from: "Yandex <security@yandex-support.top>",
    fromDomain: "yandex-support.top",
    replyTo: "help@mail-verify.ru",
    replyToDomain: "mail-verify.ru",
    returnPath: "<bounce@spam.ru>",
    returnPathDomain: "spam.ru",
    subject: "Akkauntingiz bloklandi",
    messageId: "<20260105041244.1@spam.ru>",
    receivedCount: 1,
    auth: { spf: "fail", dkim: "fail", dmarc: "fail" },
    issues: [
      "Reply-To manzili From bilan mos emas: mail-verify.ru ≠ yandex-support.top",
      "Return-Path domeni From domeniga mos emas: spam.ru ≠ yandex-support.top",
      "SPF natijasi: fail",
      "DKIM natijasi: fail",
      "DMARC natijasi: fail",
    ],
  });
});

test("sog‘lom xatda belgi yo‘q, domen katta-kichik harfga qaramaydi", () => {
  const result = analyzeMail(HEALTHY);
  assert.equal(result?.fromDomain, "example.uz");
  assert.equal(result.receivedCount, 2);
  assert.equal(result.replyTo, null);
  assert.deepEqual(result.auth, { spf: "pass", dkim: "pass", dmarc: "pass" });
  assert.deepEqual(result.issues, []);
});

test("buklangan sarlavha ochiladi, mbox qatori tashlanadi, tana sarlavha emas", () => {
  assert.deepEqual(
    parseHeaders(
      "From olim@example.uz Mon Jan  5 09:12:44 2026\nSubject: birinchi\n  ikkinchi\n\tuchinchi\nX-Bo'sh:\n\nReply-To: tana@example.uz\n\noxiri",
    ),
    {
      headers: [
        { name: "Subject", value: "birinchi ikkinchi uchinchi" },
        { name: "X-Bo'sh", value: "" },
      ],
      body: "Reply-To: tana@example.uz\n\noxiri",
    },
  );
  assert.equal(mail("From: a@example.uz", "", "Reply-To: b@boshqa.uz")?.replyTo, null);
});

test("ism ichidagi soxta manzil haqiqiy manzil deb olinmaydi", () => {
  const cases = [
    '"security@yandex.ru" <evil@x.top>',
    '"Yandex <security@yandex.ru>" <evil@x.top>',
    "security@yandex.ru <evil@x.top>",
    "evil@x.top (security@yandex.ru)",
    "=?utf-8?Q?=3Csecurity=40yandex.ru=3E?= <evil@x.top>",
    "evil@X.top",
    "<evil@x.top>",
  ];
  for (const from of cases) assert.equal(mail(`From: ${from}`)?.fromDomain, "x.top", from);
});

test("sarlavha nomida katta-kichik harf farq qilmaydi", () => {
  const result = mail("FROM: a@example.uz", "reply-to: b@boshqa.uz", "SUBJECT: Salom");
  assert.equal(result?.replyToDomain, "boshqa.uz");
  assert.equal(result.subject, "Salom");
});

test("bo‘sh Return-Path (yetkazilmagan xat haqidagi xabar) nomuvofiqlik emas", () => {
  const result = mail("Return-Path: <>", "From: a@example.uz");
  assert.equal(result?.returnPath, "<>");
  assert.equal(result.returnPathDomain, null);
  assert.deepEqual(result.issues, []);
});

test("yo‘q sarlavhalar aytiladi, From bo‘lmasa domenlar solishtirilmaydi", () => {
  assert.deepEqual(analyzeMail("Reply-To: b@boshqa.uz\nSubject: x")?.issues, [
    "From sarlavhasi yo‘q",
    "Received sarlavhasi yo‘q — sarlavhalar qo‘lda yozilgan bo‘lishi mumkin",
    "Authentication-Results yo‘q — SPF, DKIM va DMARC noma’lum",
  ]);
});

test("natijalardan eng yuqoridagi Authentication-Results olinadi", () => {
  const auth = (...lines: string[]) =>
    analyzeMail(["Received: from a by b", "From: a@example.uz", ...lines].join("\n"));
  const mixed = auth(
    "ARC-Authentication-Results: i=1; x; spf=fail; dkim=fail; dmarc=fail",
    "Authentication-Results: b; SPF=SoftFail (izoh: spf=pass); dkim=none header.d=none",
    "Authentication-Results: soxta; spf=pass; dkim=pass; dmarc=pass",
  );
  assert.deepEqual(mixed?.auth, { spf: "softfail", dkim: "none", dmarc: "pass" });
  assert.deepEqual(mixed.issues, ["SPF natijasi: softfail"]);
  assert.deepEqual(auth("Authentication-Results: b; spf=none")?.issues, ["SPF natijasi: none"]);
  assert.deepEqual(auth("Authentication-Results: b; spf=neutral")?.issues, []);
});

test("kodlangan mavzu o‘qiladigan holga keladi (RFC 2047)", () => {
  const cases = {
    "=?UTF-8?B?T+KAmHpiZWtpc3Rvbg==?=": "O‘zbekiston",
    "=?utf-8?Q?Hisob_raqami=3A_42?= (1)": "Hisob raqami: 42 (1)",
    "=?utf-8?q?Sal?= =?utf-8?q?om?=": "Salom",
    "=?windows-1251?B?z/Do4uXy?=": "Привет",
    "=?nomalum?B?AAAA?=": "=?nomalum?B?AAAA?=",
    "=?utf-8?B?%%%?=": "=?utf-8?B?%%%?=",
  };
  for (const [encoded, expected] of Object.entries(cases)) {
    assert.equal(mail(`Subject: ${encoded}`)?.subject, expected, encoded);
  }
});

test("sarlavhasiz matn null qaytaradi, boshidagi bo‘sh qatorlar xalaqit bermaydi", () => {
  for (const text of ["", "\n\n", "salom dunyo", "bu yerda ikki nuqta: bor"]) {
    assert.equal(analyzeMail(text), null, text);
  }
  assert.equal(analyzeMail(`\n \r\n${SUSPICIOUS}`)?.fromDomain, "yandex-support.top");
});
