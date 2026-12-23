import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildModuleDocument, DOCTOR_DIRECTORY, getModule, GROUPS, MODULES, type ModuleRecord } from "./modules";
import { buildDocument } from "./documents";
import { PATIENTS } from "./patients";

const referral = getModule("referrals")!;
const row: ModuleRecord = {
  id: "test-referral", module: "referrals", title: "НАП-0001", status: "Изпратено", patient_id: "patient-1",
  data: { number: "НАП-0001", date: "2026-12-15", specialty: "Кардиология", doctor: "д-р Николай Петров", diagnosis: "Есенциална хипертония", reason: "Контрол на артериалното налягане" },
  created_at: "2026-12-15T08:00:00Z", updated_at: "2026-12-15T08:00:00Z",
};

describe("регистратура и направления", () => {
  it("регистратурата е първата група, а направленията са първият модул", () => {
    assert.equal(GROUPS[0], "Регистратура");
    assert.equal(MODULES[0]?.key, "referrals");
  });

  it("направлението изисква пациент, лекар и клиничен въпрос", () => {
    assert.equal(referral.fields.find((f) => f.name === "patient")?.required, true);
    assert.equal(referral.fields.find((f) => f.name === "doctor")?.required, true);
    assert.equal(referral.fields.find((f) => f.name === "reason")?.required, true);
  });

  it("справочникът има поне 30 лекари със специалности", () => {
    assert.ok(DOCTOR_DIRECTORY.length >= 30);
    assert.ok(new Set(DOCTOR_DIRECTORY.map((d) => d.specialty)).size >= 20);
  });

  it("Word документът съдържа избрания лекар и причината", () => {
    const doc = buildModuleDocument(referral, row);
    assert.equal(doc.kind, "referral");
    assert.equal(doc.signedBy, "д-р Николай Петров");
    assert.ok(doc.sections.flatMap((s) => s.fields ?? []).some((f) => f.value.includes("Контрол на артериалното налягане")));
  });

  it("Кристиан издава направлението, а избраният специалист остава получател", () => {
    const doc = buildModuleDocument(referral, { ...row, data: { ...row.data, issuer_name: "Кристиан Димитров" } });
    assert.equal(doc.signedBy, "Кристиан Димитров");
    assert.ok(doc.subtitle.includes("д-р Николай Петров"));
  });

  it("при повторно отваряне се запазва записаният издател", () => {
    const stored = JSON.parse(JSON.stringify({ ...row, data: { ...row.data, issuer_name: "Кристиан Димитров" } })) as ModuleRecord;
    assert.equal(buildModuleDocument(referral, stored).signedBy, "Кристиан Димитров");
  });

  it("документът от регистратурата използва издателя вместо лекаря от стария преглед", () => {
    const patient = PATIENTS[0]!;
    assert.equal(buildDocument(patient, "ambulatory", "Кристиан Димитров").signedBy, "Кристиан Димитров");
    assert.equal(buildDocument(patient, "ambulatory").signedBy, patient.lastVisit.doctor);
  });
});

 it("новите обслужващи модули имат работни полета и статуси", () => {
 for (const key of ["patient-transport", "patient-nutrition", "sterilization"]) { const def = getModule(key); assert.ok(def); assert.ok(def.fields.length >= 6); assert.equal(def.statuses.length, 4); }
 });
