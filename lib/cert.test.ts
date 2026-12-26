// lib/cert.test.ts
// Sertifikatlar openssl bilan bir marta yaratilgan, kutilgan qiymatlar "openssl x509 -text" natijasidan olingan.
import assert from "node:assert/strict";
import { X509Certificate } from "node:crypto";
import { test } from "node:test";
import { rootCertificates } from "node:tls";
import { certStatus, parseCertificate } from "./cert.ts";

// openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=test.example/O=Test Org/C=UZ"
//   -addext "subjectAltName=DNS:test.example,DNS:www.test.example"
//   -addext "basicConstraints=critical,CA:FALSE" (usiz openssl sukut bo‘yicha CA:TRUE qo‘yadi)
const RSA = `-----BEGIN CERTIFICATE-----
MIIDdzCCAl+gAwIBAgIUCKTp4+lHn+R39sZXogP/PoAG18cwDQYJKoZIhvcNAQEL
BQAwNzEVMBMGA1UEAwwMdGVzdC5leGFtcGxlMREwDwYDVQQKDAhUZXN0IE9yZzEL
MAkGA1UEBhMCVVowHhcNMjYxMjI2MTEwNTIzWhcNMzYxMjIzMTEwNTIzWjA3MRUw
EwYDVQQDDAx0ZXN0LmV4YW1wbGUxETAPBgNVBAoMCFRlc3QgT3JnMQswCQYDVQQG
EwJVWjCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBAJ1P+GD4JCldRJg/
ysDXwbAsJ6N6sOdWIUAcSuR3F/jG7n7TpHNShbI8yncJTukyHEW9I2tgibEEs3EA
R+zaL6CTaJ9KkNA/TSyBJOGkVed1upVolkurln3vh64e1tXVcCsT1fYVx012H0kl
bNuCDVGtI5Nt1+2SeKwZxv+Jbxt1M6hauEXw5eg1cB1YK2dImCtULUvasBRYWbIB
sOsP9kBNbPC1hWrKRU4QnDSLkKhr4wTjbdeTzl/H7OfqSz3BBeXbIRqkemLDvJwP
geWOKACGQ9gwEfVjHenxdqVoyywA+IMr+Sh/xvmVbRtqKYuYxxiumNvd7zUzkXFn
f0XrjfUCAwEAAaN7MHkwHQYDVR0OBBYEFIhgyI9WW/lXYEK/3nRfB/JohbduMB8G
A1UdIwQYMBaAFIhgyI9WW/lXYEK/3nRfB/JohbduMCkGA1UdEQQiMCCCDHRlc3Qu
ZXhhbXBsZYIQd3d3LnRlc3QuZXhhbXBsZTAMBgNVHRMBAf8EAjAAMA0GCSqGSIb3
DQEBCwUAA4IBAQAO6FcgyE0eaovjUkxLaUE4/dMUpT7jD1sxZ0qo+ISreccGlIc6
tqqwS7CZp8zLHItaxkAqeTe46cSM9A6DU0ogLiCaMpjSnIGMyEjVznhWWmIN7C7A
0kVJ+x99eegVgrnpuZj78Ol+/n2U+XShA4yx5bXjnXWsV8VMjOiopQgQ6cUxQbwl
coEmuMtAhyfBubVnQOmPWfa+dJCm7OP9HsvyE0R1d/mlTA1GcNr/b1gerVf12p9B
wdOBbwsC62juvVI4dCBaX8Ogv+F5MWPV78DnjPeGpCpXYvXmUcqjKPyrQ8c/pBnb
vjFf0qTgkjpuhVBC0uBK3kRH1eeXaWrdGXY2
-----END CERTIFICATE-----`;

// EC P-256 ildiz CA: UTF-8 nom, ro‘yxatda yo‘q OID, IP manzilli SAN, muddati 2050-yildan keyin tugaydi
const EC_CA = `-----BEGIN CERTIFICATE-----
MIICMzCCAdqgAwIBAgIEAPECAzAKBggqhkjOPQQDAjBsMQswCQYDVQQGEwJVWjEY
MBYGA1UECgwPT+KAmHF1diBtYXJrYXppMRUwEwYDVQQDDAxUZXN0IFJvb3QgQ0Ex
HjAcBgkqhkiG9w0BCQEWD2NhQHRlc3QuZXhhbXBsZTEMMAoGA1UEDwwDTGFiMCAX
DTI2MTIyNjExMDUyOFoYDzIwNjYxMjE2MTEwNTI4WjBsMQswCQYDVQQGEwJVWjEY
MBYGA1UECgwPT+KAmHF1diBtYXJrYXppMRUwEwYDVQQDDAxUZXN0IFJvb3QgQ0Ex
HjAcBgkqhkiG9w0BCQEWD2NhQHRlc3QuZXhhbXBsZTEMMAoGA1UEDwwDTGFiMFkw
EwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE3A2S2fqU6DrOX+Etn8We+2ej6kMq28U6
U6SLqUTNrrWlW7VPsfv+p7Cnih5+N5TrbOhpFH7pBJg8grzrD7HWk6NoMGYwEgYD
VR0TAQH/BAgwBgEB/wIBADAxBgNVHREEKjAogg9jYS50ZXN0LmV4YW1wbGWHBMCo
AQqBD2NhQHRlc3QuZXhhbXBsZTAdBgNVHQ4EFgQUvUtaEASoYpiIhR2Y+5rInQHm
AxcwCgYIKoZIzj0EAwIDRwAwRAIgFJ48yT42ForHNYGp1d85jWfenodxmN8ooDyV
RLsFLfICIElbo7b+1gy9j3EMPPkOoUX1WphooX8DquprOqk/A8SN
-----END CERTIFICATE-----`;

// Yuqoridagi CA imzolagan Ed25519 sertifikat: SAN ham, basicConstraints ham yo‘q
const ED25519_LEAF = `-----BEGIN CERTIFICATE-----
MIIBizCCATGgAwIBAgIBBTAKBggqhkjOPQQDAjBsMQswCQYDVQQGEwJVWjEYMBYG
A1UECgwPT+KAmHF1diBtYXJrYXppMRUwEwYDVQQDDAxUZXN0IFJvb3QgQ0ExHjAc
BgkqhkiG9w0BCQEWD2NhQHRlc3QuZXhhbXBsZTEMMAoGA1UEDwwDTGFiMB4XDTI2
MTIyNjExMDUyOFoXDTI3MDMyNjExMDUyOFowHTEbMBkGA1UEAwwSaWNoa2kudGVz
dC5leGFtcGxlMCowBQYDK2VwAyEAk+Yazvs9ti4Hg2EpStPh9APOkF2M2hQnmzcI
V6SYMEujQjBAMB0GA1UdDgQWBBTxWJJ9EjUuIRSK48VJo3gzMooXSjAfBgNVHSME
GDAWgBS9S1oQBKhimIiFHZj7msidAeYDFzAKBggqhkjOPQQDAgNIADBFAiAq9IJY
7wC1/BLMv81Qet97lqjyeXuV8HIlZljL9AVDqAIhAOfBiRLy0aQsBc6+v79mb6Ye
PK+d+7Ct8VCNSLZ70Uin
-----END CERTIFICATE-----`;

// O‘zini imzolagan EC P-384 va Ed25519 sertifikatlar
const P384 = `-----BEGIN CERTIFICATE-----
MIIBsDCCATagAwIBAgIULwyfeSAHlKliThpQs7R2ZFgM93EwCgYIKoZIzj0EAwMw
DzENMAsGA1UEAwwEcDM4NDAeFw0yNjEyMjYxMTA1MjNaFw0yNzAxMjUxMTA1MjNa
MA8xDTALBgNVBAMMBHAzODQwdjAQBgcqhkjOPQIBBgUrgQQAIgNiAATgCMfuAEyd
+Dtkr0sjG5VU39IZPQllnWOADNKk8Dg2dagvmagLHFUnJdsFGAkZ+W2R+xpSbmGC
gQ1VjFQTip/2oNH79PI7vGWfgB1pj8cvDyTfFuEFaVezR+0cq5QN2BSjUzBRMB0G
A1UdDgQWBBTq82ASAVRrjoVvjfRjKiRq81etQDAfBgNVHSMEGDAWgBTq82ASAVRr
joVvjfRjKiRq81etQDAPBgNVHRMBAf8EBTADAQH/MAoGCCqGSM49BAMDA2gAMGUC
MHyzTSCJYITRwmaVfVoySZ/HL8WcDcTuq3rl0lYdA8nx440E8DNLmE9zt2ppz35T
TwIxALqISRlTiUgRzDowhSLyoyWN2HKJVwx7w5U6C9JXEogGQdbcunqiMA7/8WQ5
yg3JCA==
-----END CERTIFICATE-----`;
const ED25519 = `-----BEGIN CERTIFICATE-----
MIIBLjCB4aADAgECAhRtslMJhqCR/4zyDaEkk4yfRZwgSzAFBgMrZXAwDTELMAkG
A1UEAwwCZWQwHhcNMjYxMjI2MTEwNTIzWhcNMjcwMTI1MTEwNTIzWjANMQswCQYD
VQQDDAJlZDAqMAUGAytlcAMhAJPmGs77PbYuB4NhKUrT4fQDzpBdjNoUJ5s3CFek
mDBLo1MwUTAdBgNVHQ4EFgQU8ViSfRI1LiEUiuPFSaN4MzKKF0owHwYDVR0jBBgw
FoAU8ViSfRI1LiEUiuPFSaN4MzKKF0owDwYDVR0TAQH/BAUwAwEB/zAFBgMrZXAD
QQANQJ6WjwE296/8h9+XwnJTrYxT6vcJ2uOxS83YyRwOHg/WyZ/7mPk/Xo0nB2Es
lUZaO9/VmdpDdXe2K/rShlAM
-----END CERTIFICATE-----`;

/** Sinov uchun DER yozuvi: tur, uzunlik va ichidagi qismlar. */
function der(tag: number, ...parts: (Buffer | string)[]): Buffer {
  const body = Buffer.concat(parts.map((part) => Buffer.from(part as string)));
  const size = body.length;
  const length = size < 0x80 ? [size] : size < 0x100 ? [0x81, size] : [0x82, size >> 8, size & 0xff];
  return Buffer.concat([Buffer.from([tag, ...length]), body]);
}
const hex = (text: string) => Buffer.from(text, "hex");
const toPem = (bytes: Buffer) =>
  `-----BEGIN CERTIFICATE-----\n${bytes.toString("base64")}\n-----END CERTIFICATE-----`;

const attribute = (oid: string, tag: number, value: Buffer | string) =>
  der(0x30, der(0x06, hex(oid)), der(tag, value));
const CN = "550403";

/** Eng kichik X.509 v1 sertifikat: versiya va kengaytmalar maydoni umuman yo‘q. */
function minimalCert({ name = der(0x31, attribute(CN, 0x13, "v1")), until = der(0x17, "300101000000Z") } = {}) {
  const algorithm = der(0x30, der(0x06, hex("2a03")));
  const tbs = der(0x30, der(0x02, hex("07")), algorithm, der(0x30, name),
    der(0x30, der(0x17, "490101000000Z"), until), der(0x30, name),
    der(0x30, algorithm, der(0x03, hex("00ff"))));
  return toPem(der(0x30, tbs, algorithm, der(0x03, hex("00ff"))));
}

test("RSA sertifikatining hamma maydoni o‘qiladi", () => {
  assert.deepEqual(parseCertificate(RSA), {
    subject: "CN=test.example, O=Test Org, C=UZ",
    issuer: "CN=test.example, O=Test Org, C=UZ",
    serial: "08:A4:E9:E3:E9:47:9F:E4:77:F6:C6:57:A2:03:FF:3E:80:06:D7:C7",
    notBefore: "2026-12-26T11:05:23.000Z",
    notAfter: "2036-12-23T11:05:23.000Z",
    signatureAlgorithm: "sha256WithRSAEncryption",
    publicKey: { algorithm: "RSA", bits: 2048 },
    san: ["test.example", "www.test.example"],
    isCa: false,
    selfSigned: true,
  });
});

test("EC ildiz CA: UTF-8 nom, noma’lum OID, IP manzil va 2050-yildan keyingi sana", () => {
  assert.deepEqual(parseCertificate(EC_CA), {
    subject: "C=UZ, O=O‘quv markazi, CN=Test Root CA, emailAddress=ca@test.example, 2.5.4.15=Lab",
    issuer: "C=UZ, O=O‘quv markazi, CN=Test Root CA, emailAddress=ca@test.example, 2.5.4.15=Lab",
    serial: "F1:02:03",
    notBefore: "2026-12-26T11:05:28.000Z",
    notAfter: "2066-12-16T11:05:28.000Z",
    signatureAlgorithm: "ecdsa-with-SHA256",
    publicKey: { algorithm: "EC (P-256)", bits: 256 },
    san: ["ca.test.example", "IP:192.168.1.10"],
    isCa: true,
    selfSigned: true,
  });
});

test("CA imzolagan sertifikatda egasi va bergan tashkilot har xil", () => {
  const cert = parseCertificate(ED25519_LEAF);
  assert.equal(cert?.subject, "CN=ichki.test.example");
  assert.equal(cert?.issuer, parseCertificate(EC_CA)?.subject);
  assert.equal(cert?.selfSigned, false);
  assert.equal(cert?.serial, "05");
  assert.deepEqual(cert?.san, []);
  assert.equal(cert?.isCa, false);
});

test("kalit va imzo algoritmlarining nomi", () => {
  const leaf = parseCertificate(ED25519_LEAF);
  assert.deepEqual(leaf?.publicKey, { algorithm: "Ed25519", bits: 256 });
  assert.equal(leaf?.signatureAlgorithm, "ecdsa-with-SHA256");
  const p384 = parseCertificate(P384);
  assert.deepEqual(p384?.publicKey, { algorithm: "EC (P-384)", bits: 384 });
  assert.equal(p384?.signatureAlgorithm, "ecdsa-with-SHA384");
  assert.equal(parseCertificate(ED25519)?.signatureAlgorithm, "Ed25519");
});

test("v1 sertifikat: versiyasiz ham o‘qiladi, notanish algoritm OID bo‘lib qoladi", () => {
  const cert = parseCertificate(minimalCert());
  assert.equal(cert?.subject, "CN=v1");
  assert.equal(cert?.signatureAlgorithm, "1.2.3");
  assert.deepEqual(cert?.publicKey, { algorithm: "1.2.3", bits: null });
  // UTCTime: 50 dan kichik yil 2000-yillarga, qolgani 1900-yillarga tegishli
  assert.equal(cert?.notBefore, "2049-01-01T00:00:00.000Z");
  const old = parseCertificate(minimalCert({ until: der(0x17, "500101000000Z") }));
  assert.equal(old?.notAfter, "1950-01-01T00:00:00.000Z");
});

test("nomdagi eski kodirovka va bir nechta atributli RDN", () => {
  const bmp = Buffer.from("Ўзбек", "utf16le").swap16();
  assert.equal(parseCertificate(minimalCert({ name: der(0x31, attribute(CN, 0x1e, bmp)) }))?.subject, "CN=Ўзбек");
  const pair = der(0x31, attribute(CN, 0x13, "a"), attribute("55040b", 0x13, "b"));
  assert.equal(parseCertificate(minimalCert({ name: pair }))?.subject, "CN=a + OU=b");
});

test("PEM atrofidagi matn, CRLF va zanjir: birinchi sertifikat olinadi", () => {
  const expected = parseCertificate(RSA);
  assert.ok(expected);
  assert.deepEqual(parseCertificate(`depth=0 CN = test\n${RSA}\n---\nServer certificate`), expected);
  assert.deepEqual(parseCertificate(RSA.replaceAll("\n", "\r\n")), expected);
  assert.deepEqual(parseCertificate(`${RSA}\n${EC_CA}`), expected);
});

test("haqiqiy ildiz CA sertifikatlari Node crypto bilan bir xil o‘qiladi", () => {
  assert.ok(rootCertificates.length > 50);
  for (const pem of rootCertificates) {
    const node = new X509Certificate(pem);
    const cert = parseCertificate(pem);
    const name = node.subject;
    assert.ok(cert, name);
    assert.equal(BigInt(`0x${cert.serial.replaceAll(":", "")}`), BigInt(`0x${node.serialNumber}`), name);
    assert.equal(Date.parse(cert.notBefore), Date.parse(node.validFrom), name);
    assert.equal(Date.parse(cert.notAfter), Date.parse(node.validTo), name);
    assert.equal(cert.isCa, node.ca, name);
    assert.equal(cert.selfSigned, node.subject === node.issuer, name);
    const { modulusLength, namedCurve } = node.publicKey.asymmetricKeyDetails ?? {};
    const curveBits = { prime256v1: 256, secp384r1: 384, secp521r1: 521 }[namedCurve ?? ""];
    assert.equal(cert.publicKey.bits, modulusLength ?? curveBits, name);
    const commonName = /^CN=(.*)$/m.exec(node.subject)?.[1];
    if (commonName) assert.ok(cert.subject.includes(`CN=${commonName}`), `${name} / ${cert.subject}`);
  }
});

test("noto‘g‘ri yoki kesilgan PEM null qaytaradi", () => {
  const lines = RSA.split("\n");
  const bad = [
    "",
    "salom",
    RSA.slice(0, 600),
    [...lines.slice(0, 8), lines.at(-1)].join("\n"),
    RSA.replaceAll("CERTIFICATE", "PRIVATE KEY"),
    "-----BEGIN CERTIFICATE-----\n-----END CERTIFICATE-----",
    "-----BEGIN CERTIFICATE-----\n@@@@\n-----END CERTIFICATE-----",
    "-----END CERTIFICATE-----\n-----BEGIN CERTIFICATE-----",
    minimalCert({ until: der(0x17, "300231000000Z") }), // 31-fevral
    minimalCert({ until: der(0x17, "3001010000Z") }), // soniyasi yo‘q
    toPem(hex("3080020101000000")), // uzunligi noma’lum yozuv
  ];
  for (const pem of bad) assert.equal(parseCertificate(pem), null, JSON.stringify(pem.slice(0, 60)));
});

test("buzilgan baytlar hech qachon xato tashlamaydi", () => {
  for (const pem of [RSA, EC_CA]) {
    const bytes = Buffer.from(pem.split("\n").slice(1, -1).join(""), "base64");
    for (let i = 0; i < bytes.length; i++) {
      assert.equal(parseCertificate(toPem(bytes.subarray(0, i))), null, `uzunlik ${i}`);
      for (const value of [0x00, 0x30, 0x80, 0x84, 0xff]) {
        const broken = Buffer.from(bytes);
        broken[i] = value;
        assert.doesNotThrow(() => parseCertificate(toPem(broken)), `bayt ${i} = ${value}`);
      }
    }
  }
});

test("certStatus: muddat holatlari va chegaralar", () => {
  const cert = parseCertificate(RSA);
  assert.ok(cert);
  assert.equal(certStatus(cert, Date.UTC(2030, 0, 1)).state, "valid");
  assert.equal(certStatus(cert, Date.UTC(2020, 0, 1)).state, "not-yet-valid");
  const late = certStatus(cert, Date.UTC(2040, 0, 1));
  assert.equal(late.state, "expired");
  assert.ok(late.daysLeft < 0);

  const end = Date.parse(cert.notAfter);
  const day = 86_400_000;
  assert.deepEqual(certStatus(cert, end - 31 * day), { state: "valid", daysLeft: 31 });
  assert.deepEqual(certStatus(cert, end - 30 * day), { state: "expiring", daysLeft: 30 });
  assert.deepEqual(certStatus(cert, end), { state: "expiring", daysLeft: 0 });
  assert.deepEqual(certStatus(cert, end + 1), { state: "expired", daysLeft: -1 });
  assert.equal(certStatus(cert, Date.parse(cert.notBefore)).state, "valid");
  assert.equal(certStatus(cert, Date.parse(cert.notBefore) - 1).state, "not-yet-valid");
});
