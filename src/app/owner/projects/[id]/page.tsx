'use client';

import { use, useState } from "react";
import { useCentrix } from "@/lib/CentrixContext";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  ChevronLeft, MapPin, Users, TrendingUp, AlertTriangle, 
  CheckCircle, Clock, Building2, Activity, Layers,
  Shield, X, Plus, BarChart3, Map, Monitor
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageTransition } from "@/components/PageTransition";
import { AddZoneModal } from "@/components/dashboard/AddZoneModal";
import { GanttTimeline } from "@/components/GanttTimeline";
import { WeatherWidget } from "@/components/WeatherWidget";
import { DocumentsPanel } from "@/components/DocumentsPanel";
import { ZoneChat } from "@/components/ZoneChat";
import { MessageSquare, FileText, Cloud } from "lucide-react";
import { NexusMapV3 } from "@/components/dashboard/NexusMapV3";


// ─────────────────────────────────────────────────
//  STATUS CONFIG
// ─────────────────────────────────────────────────
const zoneStatusConfig = {
  ready:       { label: 'Připraveno',  color: 'text-green-400',  bg: 'rgba(74,222,128,0.25)',   stroke: 'rgba(74,222,128,0.9)',  dot: 'bg-green-500' },
  waiting:     { label: 'Čeká se',    color: 'text-orange-400', bg: 'rgba(251,146,60,0.25)',   stroke: 'rgba(251,146,60,0.9)',  dot: 'bg-orange-500' },
  blocked:     { label: 'Blokováno',  color: 'text-red-400',    bg: 'rgba(248,113,113,0.25)',  stroke: 'rgba(248,113,113,0.9)', dot: 'bg-red-500' },
  in_progress: { label: 'V procesu',  color: 'text-blue-400',   bg: 'rgba(59,130,246,0.25)',   stroke: 'rgba(59,130,246,0.9)',  dot: 'bg-blue-500' },
  done:        { label: 'Hotovo',     color: 'text-emerald-400', bg: 'rgba(16,185,129,0.25)',  stroke: 'rgba(16,185,129,0.9)', dot: 'bg-emerald-500' },
};

const projectStatusConfig = {
  normal:   { label: 'V pořádku', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
  warning:  { label: 'Varování',  color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' },
  critical: { label: 'Kritický',  color: 'text-red-400',   bg: 'bg-red-500/10 border-red-500/30' },
};

// Hardcoded paths for 4 known zones (same as CenterMap)
const ZONE_PATHS = {
  z1: { path: "M 150 150 L 450 150 L 450 400 L 150 400 Z", center: { x: 300, y: 275 } },
  z2: { path: "M 500 150 L 850 150 L 850 300 L 650 300 L 650 400 L 500 400 Z", center: { x: 650, y: 225 } },
  z3: { path: "M 150 450 L 550 450 L 550 650 L 150 650 Z", center: { x: 350, y: 550 } },
  z4: { path: "M 600 450 L 850 450 L 850 650 L 600 650 Z", center: { x: 725, y: 550 } },
};

function formatTimeLeft(deadline?: number): string {
  if (!deadline) return 'Neurčeno';
  const diff = deadline - Date.now();
  if (diff < 0) return 'Překročen!';
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return hours > 0 ? `${hours}h ${mins}min` : `${mins} min`;
}

export default function OwnerProjectDetail(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const { projects, zones, teams, tasks } = useCentrix();
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [showAddZone, setShowAddZone] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'gantt'>('map');

  const project = projects.find(p => p.id === params.id);
  const projectZones = zones.filter(z => z.projectId === params.id);
  const selectedZone = projectZones.find(z => z.id === selectedZoneId);
  const selectedTask = tasks.find(t => t.zoneId === selectedZoneId);
  const selectedTeams = teams.filter(t => t.assignedZoneId === selectedZoneId);

  if (!project) {
    return (
      <div className="w-full h-screen bg-background flex flex-col items-center justify-center gap-4">
        <MapPin className="w-12 h-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">Projekt nenalezen</p>
        <Link href="/owner" className="text-accent hover:underline text-sm">← Zpět na přehled</Link>
      </div>
    );
  }

  const projStatus = projectStatusConfig[project.status];

  return (
    <PageTransition>
      <div className="w-full h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden relative">
        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

        {/* Header */}
        <header className="h-16 flex-none border-b border-border/50 bg-background/95 backdrop-blur-md flex items-center px-6 justify-between z-20 relative">
          <div className="flex items-center gap-4">
            <Link href="/owner" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </Link>
            <div className="w-8 h-8 rounded-sm bg-green-500/20 text-green-500 flex items-center justify-center font-bold text-sm shadow-[0_0_15px_rgba(74,222,128,0.3)]">
              CX
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-widest uppercase leading-tight">{project.name}</h1>
              <p className="text-[10px] text-muted-foreground/50 font-mono uppercase">{project.location} · Read-only</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* View toggle */}
            <div className="flex items-center gap-1 p-1 bg-secondary/50 rounded-lg border border-border/40">
              <button onClick={() => setViewMode('map')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                  viewMode === 'map' ? 'bg-card text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Map className="w-3 h-3" /> Mapa
              </button>
              <button onClick={() => setViewMode('gantt')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                  viewMode === 'gantt' ? 'bg-card text-white' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <BarChart3 className="w-3 h-3" /> Gantt
              </button>
            </div>
            
            <Link href={`/owner/projects/${params.id}/war-room`} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-500 hover:bg-cyan-500/20 transition-all shadow-[0_0_15px_rgba(34,211,238,0.1)]">
              <Monitor className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">War Room</span>
            </Link>

            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${projStatus.bg} ${projStatus.color}`}>
              <Shield className="w-3 h-3" />
              Read-only
            </div>
            <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Live
            </div>
          </div>
        </header>

        {/* Main layout */}
        <main className="flex-1 flex overflow-hidden z-10">

          {/* Left: Stats sidebar */}
          <div className="w-72 flex-none border-r border-border/50 flex flex-col overflow-hidden">
            {/* Project summary */}
            <div className="p-5 border-b border-border/30">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="w-4 h-4 text-green-400" />
                <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Stav Projektu</span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Celkový postup</span>
                  <span className="text-sm font-bold font-mono text-white">{project.progress}%</span>
                </div>
                <div className="h-2 bg-secondary/50 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-card/40 border border-border/30 rounded-lg p-3">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest mb-1">Zóny</p>
                    <p className="text-xl font-bold font-mono">{projectZones.length}</p>
                  </div>
                  <div className="bg-card/40 border border-border/30 rounded-lg p-3">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest mb-1">Týmy</p>
                    <p className="text-xl font-bold font-mono">{project.activeTeamsCount}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Weather widget */}
            <div className="px-4 pt-3 pb-2 border-b border-border/20">
              <WeatherWidget location={project.location} projectId={project.id} />
            </div>

            {/* Zone list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">

              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-3">Zóny projektu</p>
              {projectZones.map(zone => {
                const sc = zoneStatusConfig[zone.status];
                const isSelected = selectedZoneId === zone.id;
                return (
                  <button
                    key={zone.id}
                    onClick={() => setSelectedZoneId(isSelected ? null : zone.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      isSelected 
                        ? 'bg-accent/10 border-accent/50' 
                        : 'bg-card/40 border-border/30 hover:border-border'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${sc.dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{zone.name}</p>
                      <p className="text-[10px] text-muted-foreground">{zone.company}</p>
                    </div>
                    <span className={`text-[9px] font-mono uppercase ${sc.color}`}>{sc.label}</span>
                  </button>
                );
              })}

              {projectZones.length === 0 && (
                <div className="text-center py-8">
                  <Layers className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">Žádné zóny</p>
                </div>
              )}

              {/* Add Zone button */}
              <button
                onClick={() => setShowAddZone(true)}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-border/40 text-muted-foreground/50 hover:border-accent/40 hover:text-accent/70 hover:bg-accent/5 transition-all text-xs uppercase tracking-wider font-medium mt-2"
              >
                <Plus className="w-3.5 h-3.5" />
                Přidat zónu
              </button>
            </div>
          </div>

          {/* Center: Map or Gantt */}
          <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-[#070709]">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

            {/* Gantt view */}
            {viewMode === 'gantt' && (
              <motion.div
                key="gantt"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute inset-0 overflow-auto p-6"
              >
                <div className="mb-5">
                  <h3 className="text-sm font-bold uppercase tracking-widest mb-1">Časová osa projektu</h3>
                  <p className="text-xs text-muted-foreground/50">Zobrazení zón a deadline v čase (≥4 dny zpět, +6 dopředu)</p>
                </div>
                <GanttTimeline projects={[project]} zones={projectZones} />
              </motion.div>
            )}

            <div className="w-full h-full p-4">
              <NexusMapV3 
                selectedZoneId={selectedZoneId} 
                onZoneSelect={setSelectedZoneId} 
              />
            </div>
          </div>

          {/* Right: Zone detail panel */}
          <AnimatePresence>
            {selectedZone && (
              <motion.div
                initial={{ x: 320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 320, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="w-80 flex-none border-l border-border/50 flex flex-col overflow-hidden bg-background/95"
              >
                {/* Panel header */}
                <div className="p-5 border-b border-border/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Detail Zóny</span>
                    <button onClick={() => setSelectedZoneId(null)} className="w-6 h-6 rounded bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{selectedZone.name}</h3>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border ${zoneStatusConfig[selectedZone.status].color} ${
                    selectedZone.status === 'ready' ? 'bg-green-500/10 border-green-500/30' :
                    selectedZone.status === 'waiting' ? 'bg-orange-500/10 border-orange-500/30' :
                    'bg-red-500/10 border-red-500/30'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${zoneStatusConfig[selectedZone.status].dot} animate-pulse`} />
                    {zoneStatusConfig[selectedZone.status].label}
                  </div>
                </div>

                {/* Info rows */}
                <div className="p-5 space-y-4 overflow-y-auto flex-1">
                  {[
                    { icon: Building2, label: 'Firma', value: selectedZone.company },
                    { icon: Clock, label: 'Deadline', value: formatTimeLeft(selectedZone.deadline) },
                  ].map(row => (
                    <div key={row.label} className="flex items-center gap-3 p-3 bg-card/40 border border-border/30 rounded-xl">
                      <row.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">{row.label}</p>
                        <p className="text-sm font-medium">{row.value}</p>
                      </div>
                    </div>
                  ))}

                  {/* Task info */}
                  {selectedTask && (
                    <div className="p-3 bg-card/40 border border-border/30 rounded-xl">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mb-2">Aktuální úkol</p>
                      <p className="text-sm mb-3">{selectedTask.description}</p>
                      <div className="space-y-1.5">
                        {selectedTask.checkItems.slice(0, 4).map(item => (
                          <div key={item.id} className="flex items-center gap-2 text-xs">
                            {item.isDone 
                              ? <CheckCircle className="w-3.5 h-3.5 text-green-400 shrink-0" />
                              : <div className="w-3.5 h-3.5 rounded-full border border-border shrink-0" />
                            }
                            <span className={item.isDone ? 'line-through text-muted-foreground' : ''}>{item.label}</span>
                          </div>
                        ))}
                        {selectedTask.checkItems.length > 4 && (
                          <p className="text-[10px] text-muted-foreground pl-5">+{selectedTask.checkItems.length - 4} dalších</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Assigned teams */}
                  {selectedTeams.length > 0 && (
                    <div className="p-3 bg-card/40 border border-border/30 rounded-xl">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mb-2">Přiřazené Týmy</p>
                      <div className="space-y-2">
                        {selectedTeams.map(team => (
                          <div key={team.id} className="flex items-center gap-2">
                            <Users className="w-3.5 h-3.5 text-accent/60" />
                            <span className="text-xs">{team.name}</span>
                            <Badge variant="secondary" className="text-[9px] ml-auto">{team.membersCount} čl.</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-orange-500/5 border border-orange-500/20 rounded-xl">
                    <div className="flex items-center gap-2 text-orange-400/70">
                      <Shield className="w-3.5 h-3.5" />
                      <p className="text-[10px] font-mono uppercase tracking-widest">Pouze čtení</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Jako zadavatel vidíte stav, ale nemůžete přiřazovat týmy. Použijte koordinátorský pohled.
                    </p>
                  </div>

                  {/* Zone Chat */}
                  <ZoneChat zoneName={selectedZone.name} compact />

                  {/* Documents */}
                  <DocumentsPanel projectId={project.id} compact />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>
      </div>
      <AddZoneModal
        open={showAddZone}
        onClose={() => setShowAddZone(false)}
        projectId={params.id}
        projectName={project.name}
      />
    </PageTransition>
  );
}
