'use client';

import { useEffect, useState } from "react";
import { Zone, Task } from "@/lib/mockData";
import { useCentrix } from "@/lib/CentrixContext";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, BellRing, Camera, Clock, AlertCircle, CheckCircle2, 
  AlertTriangle, Users, Zap, Shield, ChevronRight
} from "lucide-react";
import { useToast } from "@/lib/ToastContext";
import { useSoundFX } from "@/lib/useSoundFX";

interface RightPanelProps {
  selectedZoneId: string | null;
  onClose: () => void;
}

export function RightPanel({ selectedZoneId, onClose }: RightPanelProps) {
  const { zones: mockZones, updateZone, addTask, tasks: allTasks, teams, conflicts } = useCentrix();
  const [zone, setZone] = useState<Zone | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [reportComment, setReportComment] = useState("");
  const { toast } = useToast();
  const { play } = useSoundFX();

  useEffect(() => {
    if (selectedZoneId) {
      const found = mockZones.find(z => z.id === selectedZoneId) || null;
      setZone(found);
      play('panel_open');
    } else {
      setTimeout(() => setZone(null), 300);
    }
  }, [selectedZoneId, mockZones, play]);

  // Close panel on Esc
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    if (!zone || !zone.deadline) return;
    const interval = setInterval(() => {
      const diff = zone.deadline! - Date.now();
      if (diff <= 0) { setTimeLeft('PŘEKROČEN'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [zone]);

  // Conflict info for this zone
  const zoneConflict = zone ? conflicts.find(c => c.zoneId === zone.id) : null;
  const teamsInZone = zone ? teams.filter(t => t.assignedZoneId === zone.id && t.status === 'busy') : [];
  const zoneTasks = zone ? allTasks.filter(t => t.zoneId === zone.id) : [];

  return (
    <AnimatePresence>
      {selectedZoneId && zone && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute right-0 top-0 bottom-0 w-96 p-4 z-20 pointer-events-none"
        >
          <Card className="w-full h-full flex flex-col pointer-events-auto bg-background/95 backdrop-blur-xl border border-border shadow-2xl relative overflow-hidden">
            
            {/* Conflict glow line at top */}
            {zoneConflict && (
              <motion.div
                className={`absolute top-0 left-0 right-0 h-1 ${
                  zoneConflict.severity === 'critical' 
                    ? 'bg-gradient-to-r from-transparent via-red-500 to-transparent' 
                    : 'bg-gradient-to-r from-transparent via-yellow-500 to-transparent'
                }`}
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}

            <button 
              onClick={onClose} 
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
            >
              <X className="w-5 h-5" />
            </button>
            
            {/* Header */}
            <CardHeader className={`transition-colors duration-500 rounded-t-lg ${
              zoneConflict?.severity === 'critical' ? 'bg-red-500/10' :
              zoneConflict?.severity === 'warning' ? 'bg-yellow-500/8' :
              zone.status === 'blocked' ? 'bg-red-500/8' : ''
            }`}>
              <div className="flex justify-between items-start mb-2">
                <Badge variant={zone.status as any} className="uppercase tracking-widest">{zone.status}</Badge>
                <div className="flex gap-1">
                  <Button 
                    variant="ghost" size="icon" className="w-8 h-8 text-green-500 hover:bg-green-500/10" 
                    onClick={() => { updateZone(zone.id, { status: 'ready' }); play('zone_ready'); }}
                    title="Označit jako připraveno"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" size="icon" className="w-8 h-8 text-orange-500 hover:bg-orange-500/10"
                    onClick={() => { updateZone(zone.id, { status: 'waiting' }); play('click'); }}
                    title="Čeká"
                  >
                    <AlertCircle className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" size="icon" className="w-8 h-8 text-red-500 hover:bg-red-500/10"
                    onClick={() => { updateZone(zone.id, { status: 'blocked' }); play('zone_blocked'); }}
                    title="Blokovat"
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight text-white uppercase">{zone.name}</CardTitle>
              <p className="text-muted-foreground text-[10px] uppercase tracking-widest mt-1">
                Zodpovědná firma: <strong className="text-accent">{zone.company}</strong>
              </p>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col gap-5 overflow-y-auto custom-scrollbar pt-4">

              {/* ── CONFLICT ALERT ── */}
              <AnimatePresence>
                {zoneConflict && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`rounded-xl border overflow-hidden ${
                      zoneConflict.severity === 'critical'
                        ? 'border-red-500/60 bg-red-500/8'
                        : 'border-yellow-500/50 bg-yellow-500/8'
                    }`}
                  >
                    <div className={`flex items-center gap-3 px-4 py-2 border-b ${
                      zoneConflict.severity === 'critical' ? 'border-red-500/30 bg-red-500/15' : 'border-yellow-500/25 bg-yellow-500/10'
                    }`}>
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        {zoneConflict.severity === 'critical'
                          ? <AlertTriangle className="w-4 h-4 text-red-400" />
                          : <Zap className="w-4 h-4 text-yellow-400" />
                        }
                      </motion.div>
                      <span className={`text-xs font-bold uppercase tracking-widest ${
                        zoneConflict.severity === 'critical' ? 'text-red-300' : 'text-yellow-300'
                      }`}>
                        {zoneConflict.severity === 'critical' ? '⚠ Detekována kolize prací' : 'Varování: Koordinace'}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-xs text-muted-foreground">{zoneConflict.reason}</p>
                      {zoneConflict.companiesInvolved.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {zoneConflict.companiesInvolved.map((name, i) => (
                            <span key={i} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono uppercase tracking-wider text-muted-foreground">
                              {name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── Teams in zone ── */}
              {teamsInZone.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold border-b border-border/50 pb-2 flex items-center gap-2">
                    <Users className="w-3.5 h-3.5" />
                    Přiřazené týmy ({teamsInZone.length})
                  </h3>
                  {teamsInZone.map(team => (
                    <div key={team.id} className="flex items-center gap-3 p-2.5 bg-card/40 border border-border/30 rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{team.name}</p>
                        <p className="text-[10px] text-muted-foreground font-mono uppercase">{team.specialization}</p>
                      </div>
                      <span className="text-[9px] text-muted-foreground/60 font-mono">{team.members}čl.</span>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Camera feed ── */}
              <div className="relative w-full h-36 rounded-xl overflow-hidden border border-border bg-black group bg-[url('https://images.unsplash.com/photo-1541888082470-de569f4ea477?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center shrink-0">
                <div className="absolute inset-0 bg-black/50 group-hover:bg-black/25 transition-colors" />
                <div className="absolute top-2 left-2 bg-black/70 backdrop-blur px-2 py-1 rounded text-[10px] text-white flex items-center gap-2 border border-white/10 uppercase tracking-widest">
                  <Camera className="w-3 h-3" />
                  Live Feed
                </div>
                <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-red-600/80 px-2 py-1 rounded text-[9px] text-white font-bold uppercase">
                  <motion.span className="w-1.5 h-1.5 rounded-full bg-white" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} />
                  REC
                </div>
              </div>

              {/* ── Incident Reporting ── */}
              <div className="space-y-3">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold border-b border-border/50 pb-2 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5" />
                  Krizové hlášení
                </h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Materiál', text: 'Chybí materiál. ' },
                    { label: 'Zpoždění', text: 'Zpoždění (Logistika). ' },
                    { label: 'Kolize', text: 'Kolize prací. ' },
                    { label: 'Bezpečnost', text: 'Bezpečnostní riziko. ' },
                  ].map(btn => (
                    <Button
                      key={btn.label}
                      variant="outline"
                      size="sm"
                      className="text-[9px] h-7 border-orange-500/30 text-orange-400 font-bold uppercase tracking-wider hover:bg-orange-500/10"
                      onClick={() => setReportComment(prev => prev + btn.text)}
                    >
                      {btn.label}
                    </Button>
                  ))}
                </div>

                <div className="relative">
                  <textarea
                    value={reportComment}
                    onChange={(e) => setReportComment(e.target.value)}
                    placeholder="Přidejte komentář k problému..."
                    className="w-full bg-black/40 border border-border/50 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-accent min-h-[70px] resize-none pr-10"
                  />
                  <Button
                    disabled={!reportComment}
                    onClick={() => {
                      addTask({
                        id: `rt-${Date.now()}`,
                        title: "Hlášení Incidentu",
                        company: zone.company,
                        companyId: zone.companyId,
                        zoneId: zone.id,
                        description: reportComment,
                        status: 'blocked',
                        checkItems: [],
                        photoUrls: [],
                      });
                      setReportComment("");
                      updateZone(zone.id, { status: 'blocked' });
                      toast("error", "Incident nahlášen", `Zóna ${zone.name} přepnuta do krizového režimu.`);
                      play('zone_blocked');
                    }}
                    className="absolute bottom-2 right-2 h-7 w-7 rounded p-0 bg-accent hover:bg-accent/80 text-accent-foreground"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* ── Tasks ── */}
              {zoneTasks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold border-b border-border/50 pb-2">
                    Aktivní úkoly ({zoneTasks.length})
                  </h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                    {zoneTasks.map(task => (
                      <div key={task.id} className="p-3 bg-card/40 border border-border/30 rounded-lg">
                        <div className="flex justify-between items-start mb-1.5">
                          <Badge variant={task.status as any} className="scale-75 origin-left uppercase text-[9px] tracking-widest">{task.status}</Badge>
                          <span className="text-[9px] font-mono text-muted-foreground/50">
                            {task.checkItems?.filter(i => i.isDone).length ?? 0}/{task.checkItems?.length ?? 0} ✓
                          </span>
                        </div>
                        <p className="text-xs text-white/80 font-mono leading-relaxed">{task.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>

            {/* Footer */}
            <CardFooter className="pt-4 border-t border-border/50 flex flex-col gap-3">
              <div className="w-full bg-secondary/30 rounded-xl p-3 border border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-accent" />
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Uvolnění za:</p>
                </div>
                <p className={`font-mono text-lg font-bold tracking-widest leading-none ${
                  timeLeft === 'PŘEKROČEN' ? 'text-red-400' : 'text-white'
                }`}>
                  {timeLeft || '00:00:00'}
                </p>
              </div>

              <Button 
                className="w-full h-12 text-xs font-bold uppercase tracking-widest gap-3"
                variant={zoneConflict?.severity === 'critical' || zone.status === 'blocked' ? 'destructive' : 'default'}
                onClick={() => {
                  toast(
                    zoneConflict?.severity === 'critical' ? 'error' : 'warning',
                    `Upozornění: ${zone.name}`,
                    zoneConflict ? zoneConflict.reason : `Zóna ${zone.name} vyžaduje pozornost.`
                  );
                  play('zone_blocked');
                }}
              >
                <BellRing className="w-4 h-4" />
                {zoneConflict?.severity === 'critical' ? 'Kritická kolize — Upozornit!' : 'Upozornit tým'}
              </Button>
            </CardFooter>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
