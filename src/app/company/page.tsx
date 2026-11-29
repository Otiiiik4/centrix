'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { ProjectCard } from "@/components/hub/ProjectCard";
import { TeamManager } from "@/components/hub/TeamManager";
import { Activity, LayoutGrid, AlertTriangle, ShieldCheck, ChevronLeft, Zap, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { 
  DndContext, 
  DragEndEvent, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { PageTransition } from "@/components/PageTransition";
import { ActivityFeed } from "@/components/ActivityFeed";
import { Card } from "@/components/ui/card";
import { useSoundFX } from "@/lib/useSoundFX";
import { AddZoneModal } from "@/components/dashboard/AddZoneModal";
import { NotificationCenter } from "@/components/NotificationCenter";

// ─────────────────────────────────────────────────
//  INNER COMPONENT (reads search params)
// ─────────────────────────────────────────────────
function CompanyDashboardInner() {
  const searchParams = useSearchParams();
  const companyId = searchParams.get('companyId');

  const { projects, teams, companies, updateTeam, conflicts, zones, checkDropConflict } = useCentrix();
  const { play } = useSoundFX();
  const [showAddZone, setShowAddZone] = useState(false);
  const [addZoneProjectId, setAddZoneProjectId] = useState('');

  // Identify logged-in company
  const activeCompany = companyId ? companies.find(c => c.id === companyId) : null;

  // Filter projects to only those where this company has zones
  const companyZoneIds = zones
    .filter(z => !companyId || z.companyId === companyId)
    .map(z => z.projectId)
    .filter(Boolean);

  const visibleProjects = companyId
    ? projects.filter(p => companyZoneIds.includes(p.id))
    : projects;

  // Filter teams to this company
  const visibleTeams = companyId
    ? teams.filter(t => t.companyId === companyId)
    : teams;

  const availableTeams = visibleTeams.filter(t => t.status === 'available').length;
  const assignedTeams = visibleTeams.filter(t => t.status === 'assigned').length;
  
  // Conflicts involving this company
  const myConflicts = companyId
    ? conflicts.filter(c => {
        const myTeamIds = visibleTeams.map(t => t.id);
        return c.teamsInvolved.some(tid => myTeamIds.includes(tid));
      })
    : conflicts;
  const criticalCount = myConflicts.filter(c => c.severity === 'critical').length;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    if (over.id !== "unassigned") {
      // Check for conflicts before assigning
      const conflict = checkDropConflict(active.id.toString(), over.id.toString());
      if (conflict?.severity === 'critical') {
        play('zone_blocked');
        // Still allow the assign, but warn
      } else {
        play('drag_drop');
      }
      updateTeam(active.id.toString(), {
        status: 'assigned',
        currentProject: over.id.toString()
      });
    } else {
      updateTeam(active.id.toString(), {
        status: 'available',
        currentProject: undefined
      });
      play('drag_drop');
    }
  };

  return (
    <PageTransition>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="w-full h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden selection:bg-accent/40 relative">
          {/* Background Tech Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
          
          {/* Header */}
          <header className="h-16 flex-none border-b border-border/50 bg-background/95 flex items-center px-6 justify-between z-20 relative shadow-md">
            <div className="flex items-center gap-4">
              <Link href="/login" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                <ChevronLeft className="w-4 h-4 text-muted-foreground" />
              </Link>
              <div 
                className="w-8 h-8 rounded-sm flex items-center justify-center font-bold text-sm shadow-lg"
                style={{ 
                  backgroundColor: activeCompany?.color ? `${activeCompany.color}30` : 'rgba(34,211,238,0.2)',
                  color: activeCompany?.color ?? 'rgb(34,211,238)',
                  boxShadow: `0 0 15px ${activeCompany?.color ?? 'rgba(34,211,238,0.5)'}40`
                }}
              >
                CX
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-widest uppercase leading-tight">
                  Centrix{' '}
                  <span className="opacity-50 font-normal">| Koordinátor</span>
                </h1>
                {activeCompany && (
                  <p className="text-[10px] font-mono uppercase tracking-widest mt-0" style={{ color: activeCompany.color }}>
                    {activeCompany.name} · {activeCompany.specialization}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-5 text-sm font-mono text-muted-foreground">
              {/* Conflict notification badge */}
              {myConflicts.length > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="relative flex items-center"
                >
                  <motion.div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold ${
                      criticalCount > 0
                        ? 'bg-red-500/10 border-red-500/50 text-red-300'
                        : 'bg-yellow-500/10 border-yellow-500/40 text-yellow-300'
                    }`}
                    animate={criticalCount > 0 ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0)', '0 0 0 8px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0)'] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {criticalCount > 0
                      ? <AlertTriangle className="w-3.5 h-3.5" />
                      : <Zap className="w-3.5 h-3.5" />
                    }
                    <span>
                      {criticalCount > 0 
                        ? `${criticalCount} kolize!`
                        : `${myConflicts.length} varování`
                      }
                    </span>
                  </motion.div>
                </motion.div>
              )}
              
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4" /> Operations
              </div>
              <div className="relative">
                <NotificationCenter />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Online
              </div>
            </div>
          </header>

          {/* Main Layout */}
          <main className="flex-1 overflow-hidden z-10 px-6 py-6 max-w-[1600px] w-full mx-auto flex flex-col gap-6">
            
            {/* Conflict banner - shown when critical conflicts exist */}
            <AnimatePresence>
              {criticalCount > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden shrink-0"
                >
                  <div className="bg-red-900/60 border border-red-500/50 rounded-xl px-5 py-3 flex items-center gap-4">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                    </motion.div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-red-100">
                        {criticalCount} kritická kolize prací vyžaduje okamžitou pozornost!
                      </p>
                      <p className="text-xs text-red-300/70 mt-0.5">
                        {myConflicts.filter(c => c.severity === 'critical').map(c => c.zoneName).join(' · ')}
                      </p>
                    </div>
                    <div className="text-xs font-mono text-red-400/60 uppercase tracking-widest">
                      {new Date().toLocaleTimeString('cs-CZ')}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Top Metrics Row */}
            <motion.div 
              className="grid grid-cols-3 gap-6 h-28 shrink-0"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-card/40 border border-border/50 rounded-xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-accent/50 transition-colors">
                <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Activity className="w-28 h-28" />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Moje Projekty</p>
                <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
                  {visibleProjects.length}
                  <span className="text-xs font-sans text-green-400 bg-green-400/10 px-2 py-1 rounded">Aktivní</span>
                </h2>
              </div>

              <div className="bg-card/40 border border-border/50 rounded-xl p-5 flex flex-col justify-between relative overflow-hidden group hover:border-accent/50 transition-colors">
                <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <ShieldCheck className="w-28 h-28" />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Týmy</p>
                <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
                  {availableTeams}
                  <span className="text-xs font-sans text-blue-400 bg-blue-400/10 px-2 py-1 rounded">{assignedTeams} nasazeno</span>
                </h2>
              </div>

              <div className={`rounded-xl p-5 flex flex-col justify-between relative overflow-hidden group transition-colors ${
                criticalCount > 0 
                  ? 'bg-red-500/10 border border-red-500/50 hover:border-red-500/80' 
                  : 'bg-card/40 border border-border/50 hover:border-border'
              }`}>
                <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity text-red-500">
                  <AlertTriangle className="w-28 h-28" />
                </div>
                <p className={`text-xs uppercase tracking-widest ${criticalCount > 0 ? 'text-red-400/70' : 'text-muted-foreground'}`}>
                  Aktivní Kolize
                </p>
                <h2 className="text-4xl font-bold font-mono text-white flex items-center gap-3">
                  {myConflicts.length}
                  {myConflicts.length > 0 ? (
                    <span className={`text-xs font-sans px-2 py-1 rounded ${
                      criticalCount > 0 ? 'text-red-400 bg-red-400/10' : 'text-yellow-400 bg-yellow-400/10'
                    }`}>
                      {criticalCount > 0 ? 'Kritické!' : 'Varování'}
                    </span>
                  ) : (
                    <span className="text-xs font-sans text-green-400 bg-green-400/10 px-2 py-1 rounded">Čisto</span>
                  )}
                </h2>
              </div>
            </motion.div>

            {/* Lower Main Split */}
            <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
              
              {/* Projects Grid */}
              <div className="flex-[2] flex flex-col h-full bg-card/20 rounded-xl border border-border/30 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-accent" />
                    {activeCompany ? `Projekty firmy ${activeCompany.name}` : 'Přehled Projektů'}
                    <span className="ml-2 text-muted-foreground font-normal text-xs font-mono">{visibleProjects.length} projektů</span>
                  </h2>
                  <button
                    onClick={() => {
                      const firstProject = visibleProjects[0];
                      if (firstProject) { setAddZoneProjectId(firstProject.id); setShowAddZone(true); }
                    }}
                    disabled={visibleProjects.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 border border-accent/30 rounded-lg text-xs font-bold text-accent hover:bg-accent/20 hover:border-accent/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-wider"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Přidat zónu
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                  {visibleProjects.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {visibleProjects.map((project, idx) => (
                        <ProjectCard key={project.id} project={project} idx={idx} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                      <LayoutGrid className="w-12 h-12 text-muted-foreground/20" />
                      <p className="text-muted-foreground text-sm">Zatím žádné projekty pro tuto firmu.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Teams + Activity */}
              <div className="flex-1 min-w-[350px] max-w-[450px] flex flex-col gap-4 h-full">
                <div className="flex-[2] min-h-0">
                  <TeamManager companyId={companyId} />
                </div>
                <Card className="flex-[1] min-h-0 bg-background/95 rounded-xl border border-border/50 shadow-xl overflow-hidden">
                  <ActivityFeed maxItems={6} compact />
                </Card>
              </div>
            </div>
          </main>
        </div>
      </DndContext>
      {/* Add Zone Modal */}
      <AddZoneModal
        open={showAddZone}
        onClose={() => setShowAddZone(false)}
        projectId={addZoneProjectId}
        projectName={visibleProjects.find(p => p.id === addZoneProjectId)?.name ?? ''}
      />
    </PageTransition>
  );
}

export default function HubDashboard() {
  return (
    <Suspense fallback={
      <div className="w-full h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm font-mono animate-pulse">Načítání...</div>
      </div>
    }>
      <CompanyDashboardInner />
    </Suspense>
  );
}
