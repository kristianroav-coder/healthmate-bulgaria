import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Database, FilePlus2, FolderOpen, HelpCircle, Info, LogOut, RefreshCw, Stethoscope,
  UserCog, UserPlus, Users, CalendarDays, GraduationCap, LayoutGrid, PanelLeft, Maximize2, ChevronRight,
} from "lucide-react";
import {
  Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator,
  MenubarSub, MenubarSubTrigger, MenubarSubContent, MenubarCheckboxItem,
} from "@/components/ui/menubar";
import { supabase } from "@/integrations/supabase/client";
import { meQuery } from "@/lib/db";
import { GROUPS, MODULES } from "@/lib/modules";
import logo from "@/assets/logo-mbal.png";

function TreeLink({ to, icon: Icon, children }: { to: string; icon: typeof Users; children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return <Link to={to} aria-current={path === to ? "page" : undefined} className={`tree-item ${path === to ? "tree-item-active" : ""}`}>
    <Icon className="size-4 shrink-0 text-primary" /> {children}
  </Link>;
}

export function AppShell({ title, toolbar, children }: { title: string; toolbar?: ReactNode; children: ReactNode }) {
  const { data: me } = useQuery(meQuery);
  const qc = useQueryClient();
  const fetching = useIsFetching();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [sidebar, setSidebar] = useState(true);
  const [finder, setFinder] = useState("");
  const [compact, setCompact] = useState(false);
  const currentModule = MODULES.find((m) => path === `/m/${m.key}`);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { toast.info("Целият екран не е разрешен в този прозорец. Отворете приложението в отделен раздел."); }
  }
  const today = new Date().toLocaleDateString("bg-BG");
  const matches = (text: string) => text.toLocaleLowerCase("bg").includes(finder.trim().toLocaleLowerCase("bg"));
  const groupModules = (group: string) => MODULES.filter((m) => m.group === group && (matches(m.title) || matches(group)));

  return (
    <div className={`hospital-shell flex h-dvh flex-col bg-[var(--word-canvas)] p-0 sm:p-2 ${compact ? "hospital-compact" : ""}`}>
      <div className="win-window flex min-h-0 flex-1 flex-col">
        <div className="win-titlebar">
          <img src={logo} alt="" className="h-8 w-auto" />
          <div className="min-w-0 flex-1"><div className="truncate font-semibold">МБАЛ – Балчик</div><div className="truncate text-xs text-muted-foreground">Болнична информационна система · {title}</div></div>
          <span className="hidden border border-border bg-secondary px-2 py-1 text-xs sm:block">Работно място на персонала</span>
          <button className="tool-btn" title="Цял екран" aria-label="Цял екран" onClick={fullscreen}><Maximize2 className="size-4" /></button>
        </div>
        <Menubar className="h-auto flex-wrap gap-0 rounded-none border-x-0 border-t-0 bg-card p-0.5 shadow-none">
          <MenubarMenu><MenubarTrigger>Програма</MenubarTrigger><MenubarContent>
            <MenubarItem asChild><Link to="/modules">Модули и справки</Link></MenubarItem>
            <MenubarItem asChild><Link to="/registry">Регистратура и пациенти</Link></MenubarItem>
            <MenubarItem asChild><Link to="/m/$module" params={{ module: "referrals" }}>Направления към лекари</Link></MenubarItem>
            <MenubarItem asChild><Link to="/m/$module" params={{ module: "doctors" }}>Лекари и специалности</Link></MenubarItem>
            <MenubarItem asChild><Link to="/m/$module" params={{ module: "patient-documents" }}>Документи на пациенти</Link></MenubarItem>
            <MenubarItem asChild><Link to="/patients/new">Нов пациент</Link></MenubarItem>
            <MenubarItem asChild><Link to="/doctor" search={{ tab: "dashboard", patient: "" }}>Лекарски кабинет</Link></MenubarItem>
            <MenubarItem asChild><Link to="/school-notes">Ученически бележки</Link></MenubarItem>
            {me?.isAdmin && <MenubarItem asChild><Link to="/staff">Управление на персонала</Link></MenubarItem>}
            <MenubarSeparator /><MenubarItem onSelect={signOut}>Изход от системата</MenubarItem>
          </MenubarContent></MenubarMenu>
          <MenubarMenu><MenubarTrigger>База данни</MenubarTrigger><MenubarContent>
            {GROUPS.map((g) => <MenubarSub key={g}><MenubarSubTrigger>{g}</MenubarSubTrigger><MenubarSubContent>
              {MODULES.filter((m) => m.group === g).map((m) => <MenubarItem key={m.key} asChild><Link to="/m/$module" params={{ module: m.key }}>{m.title}</Link></MenubarItem>)}
            </MenubarSubContent></MenubarSub>)}
          </MenubarContent></MenubarMenu>
          <MenubarMenu><MenubarTrigger>Команди</MenubarTrigger><MenubarContent>
            <MenubarItem onSelect={() => { void qc.invalidateQueries(); }}>Обнови данните</MenubarItem>
            <MenubarItem asChild><Link to="/patients/new">Създай пациентско досие</Link></MenubarItem>
            <MenubarItem asChild><Link to="/m/$module" params={{ module: "referrals" }}>Издай направление към лекар</Link></MenubarItem>
            <MenubarItem asChild><Link to="/m/$module" params={{ module: "appointments" }}>Запиши час за преглед</Link></MenubarItem>
            <MenubarItem asChild><Link to="/m/$module" params={{ module: "lab" }}>Заяви лабораторно изследване</Link></MenubarItem>
            <MenubarItem asChild><Link to="/modules">Отвори справките</Link></MenubarItem>
          </MenubarContent></MenubarMenu>
          <MenubarMenu><MenubarTrigger>Прозорец</MenubarTrigger><MenubarContent>
            <MenubarCheckboxItem checked={sidebar} onCheckedChange={setSidebar}>Показвай менюто вляво</MenubarCheckboxItem>
            <MenubarCheckboxItem checked={compact} onCheckedChange={setCompact}>Компактни таблици</MenubarCheckboxItem>
            <MenubarSeparator /><MenubarItem onSelect={fullscreen}>Цял екран / възстанови</MenubarItem>
          </MenubarContent></MenubarMenu>
          <MenubarMenu><MenubarTrigger>Помощ</MenubarTrigger><MenubarContent>
            <MenubarItem asChild><Link to="/help">Ръководство за работа</Link></MenubarItem>
          </MenubarContent></MenubarMenu>
        </Menubar>
        <div className="win-toolbar flex-wrap">
          <button onClick={() => setSidebar(!sidebar)} className="tool-btn" title="Покажи / скрий менюто" aria-label="Покажи / скрий менюто" aria-expanded={sidebar}><PanelLeft className="size-4" /></button>
          <Link to="/modules" className="tool-btn gap-1 px-2 text-xs" title="Модули и справки"><LayoutGrid className="size-4" /> Модули</Link>
          <Link to="/registry" className="tool-btn" title="Регистър" aria-label="Регистър"><Users className="size-4" /></Link>
          <Link to="/patients/new" className="tool-btn" title="Нов пациент" aria-label="Нов пациент"><UserPlus className="size-4" /></Link>
          <button onClick={() => { void qc.invalidateQueries(); }} className="tool-btn" title="Обнови" aria-label="Обнови"><RefreshCw className={`size-4 ${fetching ? "animate-spin" : ""}`} /></button>
          <span className="tool-sep" />{toolbar}<span className="ml-auto" />
          <Link to="/help" className="tool-btn" title="Ръководство" aria-label="Ръководство"><HelpCircle className="size-4 text-muted-foreground" /></Link>
          <button onClick={signOut} className="tool-btn gap-1 px-2 text-xs" title="Изход"><LogOut className="size-4" /> Изход</button>
        </div>
        <div className="relative flex min-h-0 flex-1">
          {sidebar && <aside className="absolute inset-y-0 left-0 z-20 flex w-64 shrink-0 flex-col border-r border-border bg-card shadow-lg md:static md:shadow-none" aria-label="Навигация по модули">
            <div className="flex items-center justify-between border-b border-border bg-secondary px-2 py-1 text-xs font-semibold">
              Меню на потребителя <span className="text-muted-foreground">{MODULES.length} модула</span>
            </div>
            <div className="border-b border-border p-2"><input className="win-input" aria-label="Намери модул" placeholder="Намери модул…" value={finder} onChange={(e) => setFinder(e.target.value)} /></div>
            <nav className="min-h-0 flex-1 overflow-y-auto p-1 text-sm">
              <TreeLink to="/modules" icon={LayoutGrid}>Модули и справки</TreeLink>
              {!finder && <div className="mb-2 border-b border-border pb-2">
                <TreeLink to="/registry" icon={Users}>регистратура</TreeLink>
                <TreeLink to="/patients/new" icon={FilePlus2}>нов пациент</TreeLink>
                <TreeLink to="/school-notes" icon={GraduationCap}>ученически бележки</TreeLink>
                <TreeLink to="/doctor" icon={Stethoscope}>лекарски кабинет</TreeLink>
              </div>}
              {GROUPS.map((g) => {
                const items = groupModules(g);
                if (!items.length) return null;
                return <details key={`${g}-${Boolean(finder)}`} open className="mb-1">
                  <summary className="tree-group cursor-pointer select-none text-xs font-semibold"><FolderOpen className="size-4 shrink-0 text-warning" />{g}</summary>
                  <div className="ml-3 border-l border-border pl-1">{items.map((m) => <Link key={m.key} to="/m/$module" params={{ module: m.key }} aria-current={path === `/m/${m.key}` ? "page" : undefined} className={`tree-item text-xs ${path === `/m/${m.key}` ? "tree-item-active" : ""}`}><ChevronRight className="size-3 shrink-0 text-muted-foreground" />{m.title}</Link>)}</div>
                </details>;
              })}
              {finder && !GROUPS.some((g) => groupModules(g).length) && <p className="p-2 text-xs text-muted-foreground">Няма намерен модул.</p>}
              {!finder && <div className="mt-2 border-t border-border pt-2">
                {me?.isAdmin && <TreeLink to="/staff" icon={UserCog}>персонал</TreeLink>}
                <TreeLink to="/help" icon={HelpCircle}>помощ</TreeLink>
              </div>}
            </nav>
          </aside>}
          <main className="flex min-w-0 flex-1 flex-col overflow-auto bg-background">
            <div className="flex shrink-0 items-center gap-2 border-b border-border bg-secondary px-3 py-1.5 text-xs"><LayoutGrid className="size-3.5 text-primary" /><Link to="/modules" className="text-muted-foreground">Работно пространство</Link><ChevronRight className="size-3" />{currentModule && <><span className="text-muted-foreground">{currentModule.group}</span><ChevronRight className="size-3" /></>}<span className="font-semibold">{title}</span></div>
            <div className="min-h-0 flex-1">{children}</div>
          </main>
        </div>
        <div className="win-statusbar min-w-0">
          <Info className="size-3.5 shrink-0 text-primary" /><span className="shrink-0">v2.6.0</span><span className="tool-sep shrink-0" />
          <Database className="size-3.5 shrink-0" /><span className="hidden shrink-0 sm:inline">{fetching ? "Зареждане…" : "Lovable Cloud"}</span>
          <span className="tool-sep shrink-0" /><Stethoscope className="size-3.5 shrink-0 text-success" />
          <span className="min-w-0 truncate font-medium">{me ? `${me.full_name} — ${me.position}` : "Служебен достъп"}</span>
          <span className="ml-auto hidden shrink-0 items-center gap-1 sm:flex"><CalendarDays className="size-3.5" />{today}</span>
        </div>
      </div>
    </div>
  );
}
