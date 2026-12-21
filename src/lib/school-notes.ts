import { bmi, bmiLabel, formatDateBg, type Patient } from "./patients";
import type { HospitalDocument } from "./documents";

export const isSchoolPupil = (age: number) => age >= 0 && age < 18;

export type SchoolNoteType = "preventive" | "absence";

export const SCHOOL_NOTE_TYPES: Record<SchoolNoteType, string> = {
  preventive: "Профилактична медицинска бележка",
  absence: "Медицинска бележка за отсъствие",
};

/** Calendar days covered by an absence note, inclusive. Null when the period is missing or reversed. */
export function absenceDays(from: string | null | undefined, to: string | null | undefined): number | null {
  if (!from || !to) return null;
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  return Math.round((b - a) / 86400000) + 1;
}

export type SchoolNote = {
  note_type?: SchoolNoteType; absence_from?: string | null; absence_to?: string | null;
  note_date: string; school_name: string; school_location: string; grade: string;
  weight_kg: number | null; height_cm: number | null; diseases: string; allergies: string;
  vaccinations: string; pe_group?: string; conclusion: string; doctor: string; number: string;
};

export function withoutPhysicalEducation(text: string): string {
  return text.replace(/,?\s*включително(?: и)? по физическо възпитание(?: и спорт)?/gi, "").trim();
}

export function schoolNoteDefaults(p: Patient, doctor: string, today: string) {
  const visit = p.visits[0];
  return {
    note_type: "preventive" as SchoolNoteType,
    absence_from: today, absence_to: today, note_date: today,
    school_name: p.schoolName ?? "", school_location: p.schoolLocation ?? "", grade: p.grade ?? "",
    weight_kg: visit?.weightKg ? String(visit.weightKg) : "",
    height_cm: visit?.heightCm ? String(visit.heightCm) : "",
    diseases: visit?.diagnosis ?? "", allergies: p.allergies ?? "", vaccinations: "",
    conclusion: withoutPhysicalEducation(visit?.finalNotes ?? ""), doctor,
  };
}

export function buildSchoolNote(p: Patient, n: SchoolNote): HospitalDocument {
  const idx = n.weight_kg && n.height_cm ? bmi(n.weight_kg, n.height_cm) : null;
  if (n.note_type === "absence") return buildAbsenceNote(p, n);
  return {
    kind: "school",
    title: "ПРОФИЛАКТИЧНА МЕДИЦИНСКА БЕЛЕЖКА",
    subtitle: "за ученик – за представяне в учебно заведение",
    number: n.number,
    date: formatDateBg(n.note_date),
    signedBy: n.doctor,
    footerNote: "Бележката се издава след профилактичен преглед и е валидна за текущата учебна година, с подпис и печат.",
    fileName: `Ученическа бележка - ${p.fullName} (${p.egn}).docx`,
    sections: [
      {
        heading: "Данни за ученика",
        fields: [
          { label: "Име, презиме, фамилия", value: p.fullName },
          { label: "ЕГН", value: p.egn },
          { label: "Дата на раждане", value: `${formatDateBg(p.birthDate)} (${p.age} г.)` },
          { label: "Адрес", value: `гр. ${p.city}, ${p.address}` },
        ],
      },
      {
        heading: "Учебно заведение",
        fields: [
          { label: "Училище", value: n.school_name || "—" },
          { label: "Местоположение", value: n.school_location || "—" },
          { label: "Клас", value: n.grade || "—" },
        ],
      },
      {
        heading: "Профилактичен преглед",
        fields: [
          { label: "Тегло", value: n.weight_kg ? `${n.weight_kg} кг` : "—" },
          { label: "Ръст", value: n.height_cm ? `${n.height_cm} см` : "—" },
          { label: "Индекс на телесна маса", value: idx ? `${idx} — ${bmiLabel(idx)}` : "—" },
          { label: "Заболявания", value: n.diseases || "—" },
          { label: "Алергии", value: n.allergies || "—" },
          { label: "Имунизации", value: n.vaccinations || "—" },
        ],
      },
      { heading: "Заключение", body: [withoutPhysicalEducation(n.conclusion) || "Няма въведено заключение."] },
    ],
  };
}

function buildAbsenceNote(p: Patient, n: SchoolNote): HospitalDocument {
  const days = absenceDays(n.absence_from, n.absence_to);
  const period = n.absence_from && n.absence_to
    ? `от ${formatDateBg(n.absence_from)} до ${formatDateBg(n.absence_to)}${days ? ` вкл. (${days} ${days === 1 ? "ден" : "дни"})` : ""}`
    : "—";
  return {
    kind: "school",
    title: "МЕДИЦИНСКА БЕЛЕЖКА",
    subtitle: "за извиняване на отсъствия от учебни занятия",
    number: n.number,
    date: formatDateBg(n.note_date),
    signedBy: n.doctor,
    footerNote: "Бележката се представя на класния ръководител и е валидна с подпис на лекаря и печат на лечебното заведение.",
    fileName: `Бележка за отсъствие - ${p.fullName} (${p.egn}).docx`,
    sections: [
      {
        heading: "Данни за ученика",
        fields: [
          { label: "Име, презиме, фамилия", value: p.fullName },
          { label: "ЕГН", value: p.egn },
          { label: "Дата на раждане", value: `${formatDateBg(p.birthDate)} (${p.age} г.)` },
          { label: "Адрес", value: `гр. ${p.city}, ${p.address}` },
        ],
      },
      {
        heading: "Учебно заведение",
        fields: [
          { label: "Училище", value: n.school_name || "—" },
          { label: "Местоположение", value: n.school_location || "—" },
          { label: "Клас", value: n.grade || "—" },
        ],
      },
      {
        heading: "Медицински данни",
        fields: [
          { label: "Период на отсъствие", value: period },
          { label: "Заболяване / причина", value: n.diseases || "—" },
          { label: "Тегло", value: n.weight_kg ? `${n.weight_kg} кг` : "—" },
          { label: "Ръст", value: n.height_cm ? `${n.height_cm} см` : "—" },
          { label: "Алергии", value: n.allergies || "—" },
        ],
      },
      { heading: "Заключение и препоръки", body: [withoutPhysicalEducation(n.conclusion) || "Няма въведено заключение."] },
    ],
  };
}
