import { describe, expect, it } from "bun:test";
import { buildModuleDocument, DOCTOR_DIRECTORY, getModule, GROUPS, MODULES, type ModuleRecord } from "./modules";

const referral = getModule("referrals")!;
const row: ModuleRecord = {
  id: "test-referral", module: "referrals", title: "НАП-0001", status: "Изпратено", patient_id: "patient-1",
  data: { number: "НАП-0001", date: "2026-12-15", specialty: "Кардиология", doctor: "д-р Николай Петров", diagnosis: "Есенциална хипертония", reason: "Контрол на артериалното налягане" },
  created_at: "2026-12-15T08:00:00Z", updated_at: "2026-12-15T08:00:00Z",
};

describe("регистратура и направления", () => {
  it("регистратурата е първата група, а направленията са първият модул", () => {
    expect(GROUPS[0]).toBe("Регистратура");
    expect(MODULES[0]?.key).toBe("referrals");
  });

  it("направлението изисква пациент, лекар и клиничен въпрос", () => {
    expect(referral.fields.find((f) => f.name === "patient")?.required).toBe(true);
    expect(referral.fields.find((f) => f.name === "doctor")?.required).toBe(true);
    expect(referral.fields.find((f) => f.name === "reason")?.required).toBe(true);
  });

  it("справочникът има поне 30 лекари със специалности", () => {
    expect(DOCTOR_DIRECTORY.length).toBeGreaterThanOrEqual(30);
    expect(new Set(DOCTOR_DIRECTORY.map((d) => d.specialty)).size).toBeGreaterThanOrEqual(20);
  });

  it("Word документът съдържа избрания лекар и причината", () => {
    const doc = buildModuleDocument(referral, row);
    expect(doc.kind).toBe("referral");
    expect(doc.signedBy).toBe("д-р Николай Петров");
    expect(doc.sections.flatMap((s) => s.fields ?? []).some((f) => f.value.includes("Контрол на артериалното налягане"))).toBe(true);
  });
});
