import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { visitSchema } from "./visit-form";
import { modules, validateRecord } from "./clinical-model";

const emptyVisit = { visit_date: "2026-12-21", department: "Педиатрия", doctor: "Кристиан Димитров", weight_kg: "", height_cm: "", pulse: "", temperature: "", blood_pressure: "", complaints: "", diagnosis: "", icd: "", notes: "", final_notes: "" };
describe("записване на непълен преглед", () => {
  it("празните медицински полета не блокират записа и не стават нули", () => {
    const result = visitSchema.parse(emptyVisit);
    assert.equal(result.weight_kg, null);
    assert.equal(result.height_cm, null);
    assert.equal(result.pulse, null);
    assert.equal(result.temperature, null);
    assert.equal(result.diagnosis, "");
  });
  it("попълнените невалидни показатели остават защитени", () => {
    assert.equal(visitSchema.safeParse({ ...emptyVisit, pulse: "abc" }).success, false);
    assert.equal(visitSchema.safeParse({ ...emptyVisit, blood_pressure: "abc" }).success, false);
    assert.equal(visitSchema.parse({ ...emptyVisit, temperature: "36,7" }).temperature, 36.7);
  });
  it("и лекарският кабинет допуска непълен преглед като чернова", () => {
    assert.equal(modules["encounters"]?.fields.find((f) => f.key === "reason")?.required, false);
    assert.equal(validateRecord("encounters", {}, "Чернова", "patient-id", ""), null);
    assert.notEqual(validateRecord("encounters", {}, "Приключен", "patient-id", ""), null);
  });
});