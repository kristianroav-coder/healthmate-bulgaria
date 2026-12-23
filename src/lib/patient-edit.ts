import { z } from "zod";
import { calcAge } from "./patients";

export const patientEditSchema = z.object({
  age_override: z.preprocess(v => typeof v === "string" ? (v.trim() === "" ? null : Number(v)) : v, z.number().int().min(0).max(130).nullable()),
  is_student: z.boolean(),
  school_name: z.string().trim().max(500),
  school_location: z.string().trim().max(500),
  grade: z.string().trim().max(300),
});

export function patientAge(birthDate: string, age: number | null, recordedOn: string | null, now = new Date()): number {
  return age !== null && recordedOn ? age + Math.max(0, calcAge(recordedOn, now)) : calcAge(birthDate, now);
}

export function canIssueSchoolNote(age: number, student: boolean): boolean {
  return student && age >= 0 && age < 18;
}
