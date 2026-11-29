'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Clock, CheckCircle, AlertTriangle, Zap, ChevronRight } from "lucide-react";
import { useState } from "react";

export function LeftPanel() {
  const { tasks: mockTasks, conflicts, zones, teams } = useCentrix();
  const [activeTab, setActiveTab] = useState<'tasks' | 'conflicts'>('conflicts');

  const criticalConflicts = conflicts.filter(c => c.severity === 'critical');
  const warningConflicts = conflicts.filter(c => c.severity === 'warning');

  const getIcon = (status: string) => {
    switch (status) {
      case 'ready':   return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'waiting': return <Clock className="w-4 h-4 text-orange-400" />;
      case 'blocked': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="w-80 h-full flex flex-col border-r border-border/50 bg-background/80 relative z-10 backdrop-blur-md rounded-none border-y-0 border-l-0 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
      {/* Header with tab switcher */}
      <CardHeader className="border-b border-border/50 pb-0 px-4 pt-4">
        <div className="flex gap-1 mb-0">
          <button
            onClick={() => setActiveTab('conflicts')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'conflicts'
                ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Kolize
            {conflicts.length > 0 && (
              <span className={`${criticalConflicts.length > 0 ? 'bg-red-500' : 'bg-yellow-500'} text-white text-[9px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center`}>
                {conflicts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'tasks'
                ? 'bg-accent/15 text-accent border border-accent/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Úkoly
          </button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 overflow-hidden">
        <div className="h-full overflow-y-auto custom-scrollbar p-4 space-y-3">

          {/* ── CONFLICTS TAB ── */}
          <AnimatePresence mode="wait">
            {activeTab === 'conflicts' && (
              <motion.div
                key="conflicts"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                {/* Summary strip */}
                {conflicts.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div className={`p-3 rounded-xl border text-center ${
                      criticalConflicts.length > 0 
                        ? 'bg-red-500/10 border-red-500/30' 
                        : 'bg-secondary/30 border-border/30'
                    }`}>
                      <p className="text-2xl font-black text-red-400 font-mono">{criticalConflicts.length}</p>
                      <p className="text-[9px] uppercase tracking-widest text-muted-foreground">Kritické</p>
                    </div>
                    <div className={`p-3 rounded-xl border text-center ${
                      warningConflicts.length > 0 
                        ? 'bg-yellow-500/10 border-yellow-500/30' 
                        : 'bg-secondary/30 border-border/30'
                    }`}>
                      <p className="text-2xl font-black text-yellow-400 font-mono">{warningConflicts.length}</p>
                      <p className="text-[9px] uppercase tracking-widest text-muted-foreground">Varování</p>
                    </div>
                  </div>
                )}

                {/* Critical conflicts first */}
                {criticalConflicts.map((conflict, idx) => (
                  <motion.div
                    key={conflict.zoneId + '-critical'}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="p-3 rounded-xl border border-red-500/50 bg-red-500/8 hover:bg-red-500/12 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1.2, repeat: Infinity, delay: idx * 0.2 }}
                        >
                          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        </motion.div>
                        <span className="text-xs font-bold text-red-300 uppercase tracking-widest">Kolize</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-red-400/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-sm font-bold text-white mb-1">{conflict.zoneName}</p>
                    <p className="text-[11px] text-red-300/70 leading-relaxed">{conflict.reason}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {conflict.companiesInvolved.slice(0, 2).map((name, i) => (
                        <span key={i} className="text-[9px] font-mono bg-red-500/15 border border-red-500/20 text-red-300/70 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          {name.split('(')[0].trim()}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}

                {/* Warning conflicts */}
                {warningConflicts.map((conflict, idx) => (
                  <motion.div
                    key={conflict.zoneId + '-warning'}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (criticalConflicts.length + idx) * 0.06 }}
                    className="p-3 rounded-xl border border-yellow-500/40 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Zap className="w-4 h-4 text-yellow-400 shrink-0" />
                      <span className="text-xs font-bold text-yellow-400/80 uppercase tracking-widest">Koordinace</span>
                    </div>
                    <p className="text-sm font-bold text-white mb-1">{conflict.zoneName}</p>
                    <p className="text-[11px] text-yellow-300/60 leading-relaxed">{conflict.reason}</p>
                  </motion.div>
                ))}

                {/* No conflicts */}
                {conflicts.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-10"
                  >
                    <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                      <CheckCircle className="w-7 h-7 text-green-400" />
                    </div>
                    <p className="text-sm font-bold text-green-400 mb-1">Bez kolizí</p>
                    <p className="text-xs text-muted-foreground">Všechny zóny jsou koordinovány.</p>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ── TASKS TAB ── */}
            {activeTab === 'tasks' && (
              <motion.div
                key="tasks"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                {mockTasks.length === 0 ? (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-10">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-accent/5 border border-accent/20 flex items-center justify-center">
                      <Activity className="w-7 h-7 text-accent/30" />
                    </div>
                    <p className="text-sm font-bold text-muted-foreground mb-1">Žádné úkoly</p>
                    <p className="text-xs text-muted-foreground/60">Úkoly se zobrazí po přiřazení týmů.</p>
                  </motion.div>
                ) : mockTasks.map((task, idx) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.07, duration: 0.3 }}
                    className="p-3 rounded-xl border border-border bg-card/40 hover:bg-card/80 transition-colors cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-sm text-foreground/90 truncate">{task.company}</span>
                      {getIcon(task.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{task.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono text-muted-foreground/70">
                        {zones.find(z => z.id === task.zoneId)?.name || 'Neznámá zóna'}
                      </span>
                      <Badge variant={task.status as any} className="text-[9px] uppercase tracking-widest">
                        {task.status === 'pending' ? 'Čeká' : task.status === 'in_progress' ? 'Probíhá' : task.status === 'done' ? 'Hotovo' : 'Blokováno'}
                      </Badge>
                    </div>
                    {task.checkItems && task.checkItems.length > 0 && (
                      <div className="mt-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1 bg-secondary/50 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-accent to-green-400 rounded-full transition-all"
                              style={{ width: `${Math.round((task.checkItems.filter(i => i.isDone).length / task.checkItems.length) * 100)}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-mono text-muted-foreground/50">
                            {task.checkItems.filter(i => i.isDone).length}/{task.checkItems.length}
                          </span>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
