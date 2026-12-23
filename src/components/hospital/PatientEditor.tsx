import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Patient } from "@/lib/patients";
import { calcAge } from "@/lib/patients";
import { patientEditSchema } from "@/lib/patient-edit";

export function PatientEditor({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const qc = useQueryClient();
  const [age, setAge] = useState(String(patient.age));
  const [student, setStudent] = useState(patient.isStudent);
  const [school, setSchool] = useState(patient.schoolName ?? "");
  const [location, setLocation] = useState(patient.schoolLocation ?? "");
  const [grade, setGrade] = useState(patient.grade ?? "");
  const save = useMutation({
    mutationFn: async () => {
      const parsed = patientEditSchema.safeParse({ age_override: age, is_student: student, school_name: school, school_location: location, grade });
      if (!parsed.success) throw new Error("Възрастта трябва да е цяло число от 0 до 130.");
      const { error } = await supabase.from("patients").update({ ...parsed.data, age_recorded_on: parsed.data.age_override === null ? null : new Date().toISOString().slice(0, 10) }).eq("id", patient.dbId!).select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["patients"] }); toast.success("Досието е обновено."); onClose(); },
    onError: () => toast.error("Неуспешен запис. Проверете възрастта и опитайте отново."),
  });
  return <Dialog open onOpenChange={open => { if (!open && !save.isPending) onClose(); }}>
    <DialogContent className="hospital-shell rounded-none max-w-xl p-4">
      <DialogTitle>Редактиране на пациент</DialogTitle>
      <DialogDescription>{patient.fullName} · {patient.id}</DialogDescription>
      <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-3">
        <fieldset className="win-fieldset"><legend>Възраст и идентификация</legend>
          <label className="win-label">Възраст (години)<input type="number" min="0" max="130" step="1" className="win-input" value={age} onChange={e => setAge(e.target.value)} /></label>
          <p className="mt-2 text-xs text-muted-foreground">По дата на раждане: {calcAge(patient.birthDate)} г. Ръчната възраст не променя ЕГН или рождената дата.</p>
          <button type="button" className="win-btn mt-2" onClick={() => setAge("")}>Използвай възрастта от ЕГН</button>
        </fieldset>
        <fieldset className="win-fieldset space-y-2"><legend>Ученически статус</legend>
          <label className="flex items-center gap-2"><input type="checkbox" checked={student} onChange={e => setStudent(e.target.checked)} /> Ученик / учащ</label>
          {student && <div className="grid gap-2"><label className="win-label">Училище<input className="win-input" value={school} onChange={e => setSchool(e.target.value)} /></label><label className="win-label">Населено място на училището<input className="win-input" value={location} onChange={e => setLocation(e.target.value)} /></label><label className="win-label">Клас / курс<input className="win-input" value={grade} onChange={e => setGrade(e.target.value)} /></label></div>}
          <p className="text-xs text-muted-foreground">При изключване училищните данни се запазват. Бележки се издават само за учащи под 18 години.</p>
        </fieldset>
        <div className="flex justify-end gap-2"><button type="button" className="win-btn" disabled={save.isPending} onClick={onClose}>Отказ</button><button className="win-btn-primary" disabled={save.isPending}>{save.isPending ? "Записване…" : "Запиши промените"}</button></div>
      </form>
    </DialogContent>
  </Dialog>;
}
