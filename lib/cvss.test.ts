// lib/cvss.test.ts
// CVSS 3.1: FIRST rasmiy misollari, daraja chegaralari va vektor satri.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CvssMetrics, type Severity, cvss31 } from "./cvss.ts";

/** "AV:N/AC:L/..." satridan metrikalar obyektini yasaydi. */
const metrics = (vector: string) =>
  Object.fromEntries(vector.split("/").map((pair) => pair.split(":"))) as unknown as CvssMetrics;

function check(cases: [vector: string, score: number, severity: Severity][]) {
  for (const [vector, score, severity] of cases) {
    assert.deepEqual(cvss31(metrics(vector)), { score, severity, vector: `CVSS:3.1/${vector}` });
  }
}

test("FIRST misollari", () => {
  check([
    ["AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", 9.8, "critical"],
    ["AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N", 6.1, "medium"],
    ["AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", 7.8, "high"],
    ["AV:N/AC:H/PR:N/UI:N/S:U/C:N/I:N/A:H", 5.9, "medium"],
    ["AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:H", 9.9, "critical"],
    ["AV:P/AC:H/PR:H/UI:R/S:U/C:L/I:N/A:N", 1.6, "low"],
  ]);
});

test("ta’sir bo‘lmasa ball 0, eng yuqorisi 10", () => {
  check([
    ["AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N", 0, "none"],
    ["AV:N/AC:L/PR:N/UI:N/S:C/C:N/I:N/A:N", 0, "none"],
    ["AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", 10, "critical"],
  ]);
});

test("darajalar chegarasi: 4.0, 7.0 va 9.0 yuqori darajaga kiradi", () => {
  check([
    ["AV:A/AC:H/PR:H/UI:N/S:U/C:L/I:L/A:L", 3.9, "low"],
    ["AV:N/AC:H/PR:N/UI:N/S:C/C:N/I:N/A:L", 4, "medium"],
    ["AV:N/AC:L/PR:H/UI:R/S:C/C:N/I:L/A:H", 6.9, "medium"],
    ["AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:L/A:H", 7, "high"],
    ["AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:H/A:H", 8.9, "high"],
    ["AV:N/AC:L/PR:L/UI:R/S:C/C:H/I:H/A:H", 9, "critical"],
  ]);
});
