import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { patientAge, patientEditSchema, canIssueSchoolNote } from "./patient-edit";

describe("редактиране на пациент", () => {
  it("ръчната възраст замества изчислената без промяна на рождената дата", () => {
    assert.equal(patientAge("1980-01-01", 16, "2026-12-23", new Date("2026-12-23")), 16);
    assert.equal(patientAge("1980-01-01", null, null, new Date("2026-12-23")), 46);
    assert.equal(patientAge("1980-01-01", 16, "2026-12-23", new Date("2027-12-23")), 17);
  });
  it("празната възраст връща автоматичното изчисление, а не нула", () => {
    assert.equal(patientEditSchema.parse({ age_override: "", is_student: false, school_name: "", school_location: "", grade: "" }).age_override, null);
    assert.equal(patientEditSchema.safeParse({ age_override: "-1", is_student: true, school_name: "", school_location: "", grade: "" }).success, false);
  });
  it("ученическият статус може да се включи и изключи", () => {
    assert.equal(canIssueSchoolNote(16, true), true);
    assert.equal(canIssueSchoolNote(16, false), false);
    assert.equal(canIssueSchoolNote(18, true), false);
  });
});
