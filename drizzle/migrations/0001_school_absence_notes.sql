ALTER TABLE public.school_notes ADD COLUMN note_type text NOT NULL DEFAULT 'preventive', ADD COLUMN absence_from date, ADD COLUMN absence_to date;
CREATE OR REPLACE FUNCTION public.validate_school_note_period() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
IF NEW.note_type NOT IN ('preventive', 'absence') THEN RAISE EXCEPTION 'Невалиден вид бележка'; END IF;
IF NEW.note_type = 'absence' AND (NEW.absence_from IS NULL OR NEW.absence_to IS NULL OR NEW.absence_to < NEW.absence_from) THEN RAISE EXCEPTION 'Въведете валиден период на отсъствие'; END IF;
RETURN NEW;
END $$;
CREATE TRIGGER validate_school_note_period BEFORE INSERT OR UPDATE ON public.school_notes FOR EACH ROW EXECUTE FUNCTION public.validate_school_note_period();
CREATE INDEX school_notes_patient_created_idx ON public.school_notes(patient_id, created_at DESC);