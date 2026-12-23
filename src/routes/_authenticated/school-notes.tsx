import { canIssueSchoolNote } from "@/lib/patient-edit";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FileText, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/hospital/AppShell";
import { WordViewer } from "@/components/hospital/WordViewer";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { meQuery, patientsQuery } from "@/lib/db";
import type { HospitalDocument } from "@/lib/documents";
import type { Patient } from "@/lib/patients";
import { schoolsQuery, SCHOOL_PAGE_SIZE, SCHOOL_SOURCE } from "@/lib/schools";
import { absenceDays, buildSchoolNote, schoolNoteDefaults, SCHOOL_NOTE_TYPES, type SchoolNoteType } from "@/lib/school-notes";

export const Route = createFileRoute("/_authenticated/school-notes")({
  head: () => ({
    meta: [
      { title: "Ученически бележки · МБАЛ Балчик" },
      { name: "description", content: "Профилактични бележки и медицински бележки за отсъствия на ученици под 18 години." },
      { property: "og:title", content: "Ученически бележки · МБАЛ Балчик" },
      { property: "og:description", content: "Медицински бележки за училище с период на отсъствие и история." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(patientsQuery),
  errorComponent: () => <div className="p-6 text-destructive">Учениците не могат да се заредят. Опитайте отново.</div>,
  notFoundComponent: () => <div className="p-6">Страницата не е намерена.</div>,
  component: SchoolNotes,
});

function SchoolNotes() {
  const { data: patients } = useSuspenseQuery(patientsQuery);
  const { data: me } = useQuery(meQuery);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Patient | null>(null);
  const [doc, setDoc] = useState<HospitalDocument | null>(null);

  const pupils = useMemo(() => {
    const s = q.trim().toLowerCase();
    return patients
      .filter((p) => canIssueSchoolNote(p.age, p.isStudent))
      .filter((p) => !s || p.egn.includes(s) || p.fullName.toLowerCase().includes(s));
  }, [patients, q]);

  return (
    <AppShell title="ученически бележки">
      <Toaster position="top-center" />
      <div className="grid gap-2 p-2 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="panel flex min-h-0 flex-col">
          <div className="flex items-center gap-2 border-b border-border p-2">
            <Search className="size-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Търсене на ученик" placeholder="Име или ЕГН на ученик…" className="win-input flex-1" />
          </div>
          <div className="px-2 py-1 text-xs text-muted-foreground">Ученици под 18 г.: {pupils.length}</div>
          <div className="max-h-[70vh] overflow-auto">
            {!pupils.length && <p className="p-3 text-sm text-muted-foreground">Няма намерени ученици под 18 години.</p>}
            {pupils.map((p) => (
              <button key={p.dbId} onClick={() => setSel(p)}
                className={`block w-full border-b border-border px-2 py-1.5 text-left text-sm hover:bg-secondary ${sel?.dbId === p.dbId ? "bg-secondary font-semibold" : ""}`}>
                {p.fullName}
                <div className="text-xs text-muted-foreground">{p.egn} · {p.age} г. · {p.schoolName ?? "—"}</div>
              </button>
            ))}
          </div>
        </div>
        {sel ? (
          <div className="space-y-3">
            <NoteForm key={`${sel.dbId}-${me?.id ?? "loading"}`} p={sel} doctorDefault={me?.full_name ?? ""} userId={me?.id ?? null} onDone={setDoc} />
            <NoteHistory p={sel} onOpen={setDoc} />
          </div>
        ) : (
          <div className="panel p-4 text-sm text-muted-foreground">Изберете ученик от списъка вляво. Данните от досието ще се попълнят автоматично.</div>
        )}
      </div>
      {doc && <WordViewer doc={doc} onClose={() => setDoc(null)} />}
    </AppShell>
  );
}

function NoteForm({ p, doctorDefault, userId, onDone }: { p: Patient; doctorDefault: string; userId: string | null; onDone: (d: HospitalDocument) => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState(() => schoolNoteDefaults(p, doctorDefault, new Date().toISOString().slice(0, 10)));
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const num = (s: string) => (s.trim() ? Number(s.replace(",", ".")) : null);
  const days = absenceDays(f.absence_from, f.absence_to);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !p.dbId) { toast.error("Изчакайте профилът да се зареди."); return; }
    if (!canIssueSchoolNote(p.age, p.isStudent)) { toast.error("Изберете ученик под 18 години."); return; }
    if (!f.doctor.trim()) { toast.error("Въведете лекар"); return; }
    if (f.note_type === "absence" && !days) { toast.error("Въведете валиден период на отсъствие."); return; }
    const weight = num(f.weight_kg), height = num(f.height_cm);
    if ([weight, height].some((n) => n !== null && (!Number.isFinite(n) || n <= 0))) { toast.error("Теглото и ръстът трябва да са положителни числа."); return; }
    setBusy(true);
    try {
      const row = { ...f, doctor: doctorDefault, weight_kg: weight, height_cm: height,
        absence_from: f.note_type === "absence" ? f.absence_from : null,
        absence_to: f.note_type === "absence" ? f.absence_to : null };
      const { data, error } = await supabase.from("school_notes")
        .insert({ ...row, patient_id: p.dbId, created_by: userId }).select("id").single();
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["school-notes", p.dbId] });
      toast.success("Бележката е записана");
      onDone(buildSchoolNote(p, { ...row, number: noteNumber(data.id, f.note_date) }));
    } catch { toast.error("Бележката не е записана. Опитайте отново."); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={save} className="space-y-3">
      <div className="panel flex flex-wrap items-center justify-between gap-2 p-3">
        <div>
          <div className="text-xs text-muted-foreground">{SCHOOL_NOTE_TYPES[f.note_type]}</div>
          <div className="text-lg font-bold">{p.fullName}</div>
          <div className="text-xs text-muted-foreground">ЕГН {p.egn} · {p.age} г.</div>
        </div>
        <button disabled={busy || !userId} className="win-btn-primary">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} Запиши и отвори в Word
        </button>
      </div>
      <fieldset className="win-fieldset grid gap-3 sm:grid-cols-3">
        <legend>Вид на бележката</legend>
        <label className="win-label sm:col-span-3">Вид бележка
          <select className="win-input" value={f.note_type} onChange={(e) => setF({ ...f, note_type: e.target.value as SchoolNoteType })}>
            {Object.entries(SCHOOL_NOTE_TYPES).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
          </select>
        </label>
        {f.note_type === "absence" && <>
          <label className="win-label">Отсъствие от<input required type="date" value={f.absence_from} onChange={set("absence_from")} className="win-input" /></label>
          <label className="win-label">Отсъствие до (включително)<input required type="date" min={f.absence_from || undefined} value={f.absence_to} onChange={set("absence_to")} className="win-input" /></label>
          <p className="self-end text-sm">Период: {days ? `${days} дни` : "—"}</p>
        </>}
        <p className="text-xs text-muted-foreground sm:col-span-3">Данните са попълнени от досието и последния преглед — проверете ги преди издаване. Празните медицински полета не блокират записа. Документът не се изпраща към НЗИС или училището.</p>
      </fieldset>
      <fieldset className="win-fieldset grid gap-3 sm:grid-cols-3">
        <legend>Училище</legend>
        <SchoolPicker onPick={(name, location) => setF({ ...f, school_name: name, school_location: location })} />
        <label className="win-label">Училище<input value={f.school_name} onChange={set("school_name")} className="win-input" /></label>
        <label className="win-label">Местоположение<input value={f.school_location} onChange={set("school_location")} className="win-input" /></label>
        <label className="win-label">Клас<input value={f.grade} onChange={set("grade")} className="win-input" placeholder="напр. 5 клас" /></label>
      </fieldset>
      <fieldset className="win-fieldset grid gap-3 sm:grid-cols-4">
        <legend>Преглед</legend>
        <label className="win-label">Дата<input type="date" value={f.note_date} onChange={set("note_date")} className="win-input" /></label>
        <label className="win-label">Тегло (кг)<input inputMode="decimal" value={f.weight_kg} onChange={set("weight_kg")} className="win-input" /></label>
        <label className="win-label">Ръст (см)<input inputMode="decimal" value={f.height_cm} onChange={set("height_cm")} className="win-input" /></label>
        <label className="win-label sm:col-span-2">Заболявания<textarea rows={3} value={f.diseases} onChange={set("diseases")} className="win-input" placeholder="Хронични / прекарани заболявания…" /></label>
        <label className="win-label sm:col-span-2">Алергии<textarea rows={3} value={f.allergies} onChange={set("allergies")} className="win-input" placeholder="Не съобщава" /></label>
        <label className="win-label sm:col-span-4">Имунизации<input value={f.vaccinations} onChange={set("vaccinations")} className="win-input" /></label>
        <label className="win-label sm:col-span-4">Заключение<textarea rows={3} value={f.conclusion} onChange={set("conclusion")} className="win-input" /></label>
        <label className="win-label sm:col-span-2">Издаващ лекар<input readOnly required value={doctorDefault} className="win-input" /></label>
      </fieldset>
    </form>
  );
}

function noteNumber(id: string, date: string) {
  return `УБ-${id.slice(0, 6).toUpperCase()}/${date.slice(0, 4)}`;
}

function NoteHistory({ p, onOpen }: { p: Patient; onOpen: (d: HospitalDocument) => void }) {
  const { data: notes = [], isPending, error } = useQuery({
    queryKey: ["school-notes", p.dbId],
    queryFn: async () => {
      const { data, error } = await supabase.from("school_notes").select("*").eq("patient_id", p.dbId!).order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
  return <section className="panel p-3">
    <h2 className="mb-2 text-sm font-semibold">Издадени бележки — последни 100</h2>
    {isPending && <p className="text-sm">Зареждане на бележките…</p>}
    {error && <p role="alert" className="text-sm text-destructive">Бележките не могат да се заредят.</p>}
    {!isPending && !error && !notes.length && <p className="text-sm text-muted-foreground">Няма издадени бележки за този ученик.</p>}
    {notes.map((n) => <div key={n.id} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm">
      <div><strong>{noteNumber(n.id, n.note_date)}</strong> · {n.note_date}<span className="block text-xs text-muted-foreground">{SCHOOL_NOTE_TYPES[n.note_type === "absence" ? "absence" : "preventive"]} · {n.doctor}</span></div>
      <button type="button" className="win-btn shrink-0" onClick={() => onOpen(buildSchoolNote(p, {
        ...n, note_type: n.note_type === "absence" ? "absence" : "preventive", number: noteNumber(n.id, n.note_date),
        weight_kg: n.weight_kg === null ? null : Number(n.weight_kg), height_cm: n.height_cm === null ? null : Number(n.height_cm),
      }))}>Отвори в Word</button>
    </div>)}
  </section>;
}

function SchoolPicker({ onPick }: { onPick: (name: string, location: string) => void }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const { data, isPending, error } = useQuery(schoolsQuery(search, page));
  return <div className="sm:col-span-3 space-y-1">
    <label className="win-label">Търси училище в България
      <input className="win-input" value={search} placeholder="Име, населено място или област…" onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
    </label>
    <div className="max-h-40 overflow-auto border border-border bg-card" aria-label="Резултати за училища">
      {isPending && <p className="p-2 text-xs">Зареждане на училищата…</p>}
      {error && <p role="alert" className="p-2 text-xs text-destructive">Каталогът не се зареди. Можете да въведете училището ръчно.</p>}
      {data?.rows.map((school) => <button key={school.mon_id} type="button" className="block w-full border-b border-border px-2 py-1 text-left text-xs hover:bg-secondary" onClick={() => onPick(school.name, `${school.town}, обл. ${school.region}`)}>
        <strong>{school.name}</strong> · {school.town} · {school.region}
      </button>)}
      {data && !data.rows.length && <p className="p-2 text-xs">Няма намерени училища. Въведете училището ръчно.</p>}
    </div>
    <div className="flex items-center gap-2 text-xs">
      <span role="status">Намерени институции: {data?.total ?? "—"}</span>
      <button type="button" className="win-btn ml-auto" disabled={page === 0 || isPending} onClick={() => setPage(page - 1)}>Предишни училища</button>
      <button type="button" className="win-btn" disabled={!data || (page + 1) * SCHOOL_PAGE_SIZE >= data.total || isPending} onClick={() => setPage(page + 1)}>Следващи училища</button>
    </div>
    <p className="text-xs text-muted-foreground">Каталог ListBase · април 2026 · 2483 учебни институции. Не е текуща връзка с МОН. <a href={SCHOOL_SOURCE} target="_blank" rel="noreferrer" className="underline">Източник</a></p>
  </div>;
}
