import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { absenceDays, isSchoolPupil } from "./school-notes";

describe("медицински бележки за отсъствие", () => {
  it("ученическите бележки са само за пациенти под 18 години", () => {
    assert.equal(isSchoolPupil(17), true);
    assert.equal(isSchoolPupil(18), false);
    assert.equal(isSchoolPupil(25), false);
  });
  it("броят на дните включва първия и последния ден", () => {
    assert.equal(absenceDays("2026-12-14", "2026-12-18"), 5);
    assert.equal(absenceDays("2026-12-18", "2026-12-18"), 1);
  });

  it("краят преди началото не е валиден период", () => {
    assert.equal(absenceDays("2026-12-18", "2026-12-14"), null);
    assert.equal(absenceDays("", "2026-12-14"), null);
  });
});
