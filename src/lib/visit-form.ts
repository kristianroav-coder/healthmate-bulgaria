import { z } from "zod";

const measurement = (min: number, max: number, label: string, integer = false) => z.preprocess(
  (value) => typeof value === "string" ? (value.trim() ? Number(value.replace(",", ".")) : null) : value,
  (integer ? z.number().int() : z.number()).min(min, `Проверете „${label}“.`).max(max, `Проверете „${label}“.`).nullable(),
);

export const visitSchema = z.object({
  visit_date: z.string().min(10),
  department: z.string().trim().max(300),
  doctor: z.string().trim().min(2, "Изчакайте профилът да се зареди.").max(300),
  weight_kg: measurement(0.5, 400, "Тегло"),
  height_cm: measurement(30, 250, "Ръст"),
  pulse: measurement(20, 250, "Пулс", true),
  temperature: measurement(30, 45, "Температура"),
  blood_pressure: z.string().trim().refine((value) => !value || /^\d{2,3}\/\d{2,3}$/.test(value), "RR във формат 120/80"),
  complaints: z.string().trim().max(20000),
  diagnosis: z.string().trim().max(5000),
  icd: z.string().trim().max(500),
  notes: z.string().trim().max(20000),
  final_notes: z.string().trim().max(20000),
});