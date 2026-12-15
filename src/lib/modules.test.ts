import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildModuleDocument, DOCTOR_DIRECTORY, getModule, GROUPS, MODULES, type ModuleRecord } from "./modules";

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
});
