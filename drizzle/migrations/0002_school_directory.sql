CREATE TABLE public.schools (mon_id text PRIMARY KEY, name text NOT NULL, town text NOT NULL DEFAULT '', region text NOT NULL DEFAULT '', institution_type text NOT NULL DEFAULT '');
GRANT SELECT ON public.schools TO authenticated;
GRANT ALL ON public.schools TO service_role;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
CREATE POLICY schools_staff_read ON public.schools FOR SELECT TO authenticated USING (true);
CREATE INDEX schools_name_id_idx ON public.schools (name, mon_id);
CREATE INDEX schools_town_idx ON public.schools (town);
CREATE INDEX schools_region_idx ON public.schools (region);
COMMENT ON TABLE public.schools IS 'School directory imported from ListBase April 2026 snapshot citing ri.mon.bg; completeness and current status not independently guaranteed.';