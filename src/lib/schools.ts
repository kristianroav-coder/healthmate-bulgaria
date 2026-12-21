import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const SCHOOL_SOURCE = "https://www.listbase.org/bg/education/bg-uchilishta-registar/";
export const SCHOOL_PAGE_SIZE = 50;
export const schoolsQuery = (search: string, page: number) => queryOptions({
  queryKey: ["schools", search, page],
  queryFn: async () => {
    let query = supabase.from("schools").select("mon_id,name,town,region,institution_type", { count: "exact" });
    const term = search.replace(/[%,_()"\\]/g, " ").trim().split(/\s+/).join("%");
    if (term) query = query.or(`name.ilike.%${term}%,town.ilike.%${term}%,region.ilike.%${term}%`);
    const { data, error, count } = await query.order("name").order("mon_id").range(page * SCHOOL_PAGE_SIZE, (page + 1) * SCHOOL_PAGE_SIZE - 1);
    if (error) throw error;
    return { rows: data ?? [], total: count ?? 0 };
  },
});