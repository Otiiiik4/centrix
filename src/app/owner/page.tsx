'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { ProjectCard } from "@/components/hub/ProjectCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, LayoutGrid, AlertTriangle, Building2, TrendingUp, ChevronLeft, Keyboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, BarChart3 as AnalyticsIcon } from "lucide-react";
import { ExtendedProject } from "@/lib/CentrixContext";
import { PageTransition } from "@/components/PageTransition";
import { useToast } from "@/lib/ToastContext";
import { ActivityFeed } from "@/components/ActivityFeed";
import { useSoundFX } from "@/lib/useSoundFX";
import { useKeyboardShortcuts } from "@/lib/useKeyboardShortcuts";
import { KeyboardShortcutsOverlay } from "@/components/KeyboardShortcutsOverlay";
import { NotificationCenter } from "@/components/NotificationCenter";
import { CommandPalette } from "@/components/CommandPalette";
import { ChangelogPanel } from "@/components/ChangelogPanel";
import { HelpCircle, User, Settings as SettingsIcon } from "lucide-react";

export default function OwnerDashboard() {
  const { projects, teams, deleteProject, zones, tasks } = useCentrix();
  const [editMode, setEditMode] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<ExtendedProject | null>(null);
  const [deleteInput, setDeleteInput] = useState("");
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const { toast } = useToast();
  const { play } = useSoundFX();

  // Computed companies from teams
  const companies = Array.from(new Set(teams.map(t => t.name.split(' ')[0])));
  const activeProjects = projects.length;
  const criticalProjects = projects.filter(t => t.status === 'critical').length;

  // Dynamic progress index — average of all project progresses
  const avgProgress = useMemo(() => {
    if (!projects.length) return 0;
    return Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length);
  }, [projects]);

  // Keyboard shortcuts
  const SHORTCUTS = [
    { key: 'E', description: 'Přepnout režim úprav', category: 'Navigace', action: () => { setEditMode(m => !m); play('click'); }, noModifiers: true },
    { key: '?', description: 'Zobrazit klávesové zkratky', category: 'Navigace', action: () => setShowShortcuts(s => !s), noModifiers: true },
    { key: 'k', description: 'Otevřít Command Palette', category: 'Navigace', action: () => setShowCommandPalette(s => !s), modifier: 'ctrl' },
    { key: 'Escape', description: 'Zavřít modál / overlay', category: 'Navigace', action: () => { setProjectToDelete(null); setShowShortcuts(false); setShowCommandPalette(false); } },
  ];
  useKeyboardShortcuts(SHORTCUTS);

  return (
    <PageTransition>
    <div className="w-full h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden selection:bg-accent/40 relative">
      {/* Background Tech Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
      
      {/* Top Navigation / Header */}
      <header className="h-16 flex-none border-b border-border/50 bg-background/95 flex items-center px-6 justify-between z-20 relative shadow-md">
        <div className="flex items-center gap-4">
          <Link href="/login" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </Link>
          <div className="w-8 h-8 rounded-sm bg-green-500/20 text-green-500 flex items-center justify-center font-bold text-sm shadow-[0_0_15px_rgba(74,222,128,0.3)]">
            CX
          </div>
          <h1 className="text-xl font-bold tracking-widest uppercase">
            Centrix <span className="opacity-50 font-normal">| Zadavatel / Majitel</span>
          </h1>
        </div>
        <div className="flex items-center gap-6 text-sm font-mono text-muted-foreground">
          <Button 
            variant="outline"
            className={`font-bold uppercase tracking-wider text-xs border ${editMode ? 'border-red-500 text-red-500 bg-red-500/10' : 'border-border'}`}
            onClick={() => { setEditMode(!editMode); play('click'); }}
          >
            {editMode ? 'Konec úprav' : 'Režim úprav'}
            <kbd className="ml-2 text-[9px] bg-secondary px-1.5 py-0.5 rounded border border-border/50 font-mono">E</kbd>
          </Button>
          <Link href="/owner/new-project" className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded font-bold uppercase tracking-wider text-xs flex items-center gap-2 transition-colors">
            + Nová Zakázka
          </Link>
          <Link href="/owner/analytics" className="bg-accent/10 hover:bg-accent/20 border border-accent/30 text-accent px-4 py-2 rounded font-bold uppercase tracking-wider text-xs flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(34,211,238,0.1)]">
            <AnalyticsIcon className="w-4 h-4" />
            Analytika
          </Link>
          <button
            onClick={() => setShowShortcuts(true)}
            className="w-8 h-8 rounded bg-secondary/70 border border-border/50 flex items-center justify-center hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            title="Klávesové zkratky (?)"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>
          {/* Notification center — needs relative parent */}
          <div className="relative">
            <NotificationCenter />
          </div>
          {/* Changelog */}
          <div className="relative">
            <ChangelogPanel />
          </div>
          {/* Help */}
          <Link href="/help"
            className="w-8 h-8 rounded-lg bg-secondary/70 border border-border/50 flex items-center justify-center hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            title="Help Center"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </Link>
          <div className="flex items-center gap-2 border-l border-border/50 pl-6">
            <Link href="/settings" className="flex items-center gap-3 group">
              <div className="text-right hidden sm:block">
                <p className="text-[11px] font-bold text-white uppercase tracking-wider leading-none">Tomáš Novotný</p>
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest mt-1">Supervizor</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center text-accent group-hover:bg-accent/20 transition-all shadow-[0_0_10px_rgba(34,211,238,0.1)]">
                <User className="w-5 h-5" />
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Supervizor Online
          </div>
        </div>
      </header>
      <CommandPalette open={showCommandPalette} onClose={() => setShowCommandPalette(false)} />

      {/* Main Layout Area */}
      <main className="flex-1 overflow-hidden z-10 px-6 py-6 max-w-[1800px] w-full mx-auto flex flex-col gap-6">
        
        {/* Top Metrics Row */}
        <motion.div 
          className="grid grid-cols-4 gap-6 shrink-0"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="bg-card/40 border border-border/50 rounded-lg p-6 flex flex-col justify-between relative overflow-hidden group hover:border-accent/50 transition-colors h-32">
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Activity className="w-32 h-32" />
            </div>
            <p className="text-sm text-muted-foreground uppercase tracking-widest">Aktivní Stavby</p>
            <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
              {activeProjects} 
            </h2>
          </div>

          <div className="bg-card/40 border border-border/50 rounded-lg p-6 flex flex-col justify-between relative overflow-hidden group hover:border-accent/50 transition-colors h-32">
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Building2 className="w-32 h-32" />
            </div>
            <p className="text-sm text-muted-foreground uppercase tracking-widest">Aktivní Subdodavatelé</p>
            <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
              {companies.length}
            </h2>
          </div>

          <div className="bg-card/40 border border-border/50 rounded-lg p-6 flex flex-col justify-between relative overflow-hidden group hover:border-accent/50 transition-colors h-32">
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <TrendingUp className="w-32 h-32 text-green-500" />
            </div>
            <p className="text-sm text-muted-foreground uppercase tracking-widest">Celkový Index Postupu</p>
            <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
              {avgProgress}%
              <span className={`text-xs font-sans px-2 py-1 rounded ${
                avgProgress >= 70 ? 'text-green-400 bg-green-400/10' :
                avgProgress >= 40 ? 'text-yellow-400 bg-yellow-400/10' :
                'text-red-400 bg-red-400/10'
              }`}>{avgProgress >= 70 ? 'Dobrý' : avgProgress >= 40 ? 'Střední' : 'Nízký'}</span>
            </h2>
          </div>

          <div className="bg-card/40 border border-red-900/30 rounded-lg p-6 flex flex-col justify-between relative overflow-hidden group hover:border-red-500/50 transition-colors h-32">
             <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity text-red-500">
              <AlertTriangle className="w-32 h-32" />
            </div>
            <p className="text-sm text-red-400/70 uppercase tracking-widest">Generální ohrožení / Prostoje</p>
            <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
              {criticalProjects} 
              <span className="text-sm font-sans text-red-400 bg-red-400/10 px-2 py-1 rounded">Okamžitá izolace</span>
            </h2>
          </div>
        </motion.div>

        {/* Lower Main Split */}
        <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
          
          {/* Projects Overview */}
          <div className="flex-[2] flex flex-col h-full bg-card/20 rounded-lg border border-border/30 p-4">
             <h2 className="text-lg font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
               <Activity className="w-5 h-5 text-green-400" />
               Globální Přehled Projektů
             </h2>
             <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
               {projects.length === 0 ? (
                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="flex flex-col items-center justify-center h-full gap-5 text-center"
                 >
                   <motion.div
                     animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                     transition={{ duration: 3, repeat: Infinity }}
                     className="w-24 h-24 rounded-full bg-accent/5 border border-accent/20 flex items-center justify-center"
                   >
                     <LayoutGrid className="w-10 h-10 text-accent/30" />
                   </motion.div>
                   <div>
                     <p className="text-lg font-bold text-muted-foreground mb-1">Žádné projekty</p>
                     <p className="text-xs text-muted-foreground/60">Vytvořte svůj první projekt a začněte koordinovat.</p>
                   </div>
                   <Link href="/owner/new-project" className="bg-green-600 hover:bg-green-500 text-white px-6 py-2.5 rounded-lg font-bold uppercase tracking-wider text-xs flex items-center gap-2 transition-all hover:shadow-[0_0_20px_rgba(74,222,128,0.3)]">
                     + Vytvořit první projekt
                   </Link>
                 </motion.div>
               ) : (
                 <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                   {projects.map((project, idx) => (
                     <ProjectCard 
                       key={project.id} 
                       project={project as any} 
                       idx={idx} 
                       editMode={editMode}
                        variant="owner"
                        onDeleteClick={(p) => { setProjectToDelete(p as any); setDeleteInput(""); }}
                     />
                   ))}
                 </div>
               )}
             </div>
          </div>

          {/* Right Column: Firms + Live Activity */}
          <div className="flex-[1] min-w-[400px] flex flex-col gap-4 h-full">
            {/* Firms Mini Panel */}
            <Card className="shrink-0 bg-background/95 rounded-lg border border-border/50 shadow-xl overflow-hidden">
              <CardHeader className="border-b border-border/50 pb-3 py-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2 font-mono uppercase tracking-wider text-primary-foreground">
                  <Building2 className="w-4 h-4 text-green-400" />
                  Subdodavatelé
                </CardTitle>
                <span className="text-[9px] font-mono text-muted-foreground/50 uppercase">{companies.length} firem</span>
              </CardHeader>
              <CardContent className="p-3">
                {companies.length === 0 ? (
                  <div className="text-center py-4">
                    <Building2 className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Žádní subdodavatelé</p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {companies.map((firm, idx) => (
                      <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-card/60 border border-border/30 rounded-full text-[11px]">
                        <span className={`w-1.5 h-1.5 rounded-full ${firm === 'Vodáci' ? 'bg-red-500' : 'bg-green-500'}`} />
                        <span className="text-muted-foreground font-medium">{firm}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Live Activity Feed */}
            <Card className="flex-1 min-h-0 bg-background/95 rounded-lg border border-border/50 shadow-xl overflow-hidden">
              <ActivityFeed maxItems={12} compact />
            </Card>
          </div>

        </div>
      </main>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {projectToDelete && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95">
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="w-full max-w-md bg-card border border-red-500/50 p-6 rounded-xl shadow-[0_0_50px_rgba(248,113,113,0.15)]"
             >
                <div className="flex items-center gap-3 text-red-500 mb-4">
                   <Trash2 className="w-8 h-8" />
                   <h2 className="text-2xl font-bold uppercase tracking-widest">Smazat Projekt</h2>
                </div>
                <p className="text-muted-foreground mb-6">
                  Tato akce je nevratná. Dojde k trvalému smazání projektu <strong className="text-white">{projectToDelete.name}</strong> a všech na něj navázaných zón!
                </p>
                <div className="mb-6">
                   <label className="text-sm font-mono text-muted-foreground uppercase mb-2 block">
                     Pro potvrzení opište název projektu: <span className="text-white font-bold select-none">{projectToDelete.name}</span>
                   </label>
                   <Input 
                      value={deleteInput} 
                      onChange={(e) => setDeleteInput(e.target.value)} 
                      className="border-red-500/30 focus-visible:ring-red-500"
                   />
                </div>
                <div className="flex justify-end gap-4">
                   <Button variant="outline" onClick={() => setProjectToDelete(null)} className="uppercase tracking-wider">
                     Zrušit
                   </Button>
                   <Button 
                     variant="destructive" 
                     className="uppercase tracking-wider bg-red-600 hover:bg-red-500 font-bold"
                     disabled={deleteInput !== projectToDelete.name}
                     onClick={() => {
                        const name = projectToDelete.name;
                        deleteProject(projectToDelete.id);
                        setProjectToDelete(null);
                        toast("error", "Projekt smazán", `${name} a všechny navázané zóny byly trvale odstraněny.`);
                     }}
                   >
                     Trvale Odstranit
                   </Button>
                </div>
             </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
    {/* Keyboard shortcuts overlay */}
    <KeyboardShortcutsOverlay
      open={showShortcuts}
      onClose={() => setShowShortcuts(false)}
      shortcuts={SHORTCUTS.map(s => ({ key: s.key, description: s.description, category: s.category }))}
    />
    </PageTransition>
  );
}
