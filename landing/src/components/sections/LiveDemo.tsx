"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCentrixEngine, Zone, ZoneStatus } from "@/lib/useCentrixEngine";
import { Crosshair, AlertTriangle, CheckCircle2, Clock, Zap, Maximize2, Activity } from "lucide-react";

export function LiveDemo() {
  const { zones, lastLog, efficiency, updateZoneStatus, triggerSimulation } = useCentrixEngine();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedZone = zones.find(z => z.id === selectedId);

  return (
    <div className="w-full bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[600px] relative group">
      {/* HUD Header */}
      <div className="h-12 bg-zinc-900/50 border-b border-white/5 flex items-center px-6 justify-between backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
            SIMULATION_MODE // CENTRIX_ENGINE // PROTOCOL_V4.2.1
          </span>
        </div>
        <div className="flex items-center gap-4 text-zinc-600">
          <Clock className="w-3 h-3" />
          <span className="text-[10px] font-mono">00:00:22:41_LOCAL</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Control Panel */}
        <div className="w-full lg:w-72 border-r border-white/5 p-6 space-y-6 bg-black/40 overflow-y-auto">
          <div className="space-y-2">
            <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Active_Zones</h4>
            <div className="space-y-1">
              {zones.map(z => (
                <button
                  key={z.id}
                  onClick={() => setSelectedId(z.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between group/btn ${
                    selectedId === z.id 
                    ? 'bg-accent/10 border-accent/40 text-accent' 
                    : 'bg-transparent border-transparent text-zinc-500 hover:border-zinc-800 hover:text-zinc-300'
                  }`}
                >
                  <span className="text-[11px] font-black uppercase truncate">{z.name.split(' (')[0]}</span>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    z.status === 'ready' ? 'bg-ready' : z.status === 'waiting' ? 'bg-waiting' : 'bg-blocked'
                  }`} />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-900 space-y-4">
             <button 
               onClick={triggerSimulation}
               className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg border border-white/5 text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 group-active:scale-95"
             >
                <Zap className="w-3 h-3 text-accent" />
                Simulovat Kolizi
             </button>
             <p className="text-[9px] text-zinc-600 font-medium leading-relaxed italic">
               * Simulace testuje detekční algoritmus v reálném čase.
             </p>
          </div>
        </div>

        {/* Central Map Canvas */}
        <div className="flex-1 bg-[#09090b] relative flex items-center justify-center p-8 overflow-hidden app-grid">
          <div className="absolute top-4 left-4 flex flex-col items-center opacity-20">
             <Crosshair className="w-8 h-8 mb-1 animate-[pulse_4s_ease-in-out_infinite]" />
             <span className="text-[8px] font-mono uppercase">Targeting</span>
          </div>

          <motion.div 
            className="w-full h-full max-w-2xl aspect-[4/3] relative"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <svg viewBox="0 0 1000 800" className="w-full h-full drop-shadow-2xl">
              <defs>
                <filter id="glow-accent" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="15" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Central Map Elements */}
              {[
                { id: 'z1', path: 'M 100 100 L 450 100 L 450 350 L 100 350 Z', center: { x: 275, y: 225 } },
                { id: 'z2', path: 'M 500 100 L 900 100 L 900 350 L 500 350 Z', center: { x: 700, y: 225 } },
                { id: 'z3', path: 'M 100 400 L 500 400 L 500 700 L 100 700 Z', center: { x: 300, y: 550 } },
                { id: 'z4', path: 'M 550 400 L 900 400 L 900 700 L 550 700 Z', center: { x: 725, y: 550 } },
              ].map((item, idx) => {
                const zone = zones.find(z => z.id === item.id);
                const isSelected = selectedId === item.id;
                const statusColor = zone?.status === 'ready' ? '#22c55e' : zone?.status === 'waiting' ? '#f59e0b' : '#ef4444';
                const fillColor = zone?.collision ? 'rgba(239,68,68,0.2)' : isSelected ? 'rgba(6,182,212,0.1)' : 'rgba(255,255,255,0.02)';

                return (
                  <motion.g 
                    key={item.id}
                    onClick={() => setSelectedId(isSelected ? null : item.id)}
                    className="cursor-pointer"
                  >
                    <motion.path
                      d={item.path}
                      animate={{
                        fill: fillColor,
                        stroke: isSelected ? '#06b6d4' : zone?.collision ? '#ef4444' : 'rgba(255,255,255,0.1)',
                        strokeWidth: isSelected ? 4 : 2,
                      }}
                      className="transition-all"
                    />
                    {zone?.collision && (
                      <motion.circle 
                        cx={item.center.x} cy={item.center.y} r={40} 
                        fill="none" stroke="#ef4444" strokeWidth={2}
                        animate={{ r: [40, 60], opacity: [1, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    )}
                    <text 
                      x={item.center.x} y={item.center.y} 
                      textAnchor="middle" fill="white" fontSize={14} fontWeight="black" 
                      className="pointer-events-none select-none uppercase tracking-tighter opacity-80"
                    >
                      {zone?.name.split(' (')[0]}
                    </text>
                  </motion.g>
                );
              })}
            </svg>
          </motion.div>

          {/* Interaction Bubble */}
          <AnimatePresence>
            {selectedZone && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-10 left-10 p-5 bg-black/80 border border-accent/20 rounded-xl backdrop-blur-2xl shadow-2xl max-w-xs space-y-4 z-20"
              >
                <div className="flex justify-between items-start">
                   <div className="space-y-1">
                      <div className="text-[9px] font-black text-accent uppercase tracking-widest">{selectedZone.companyId} // Site_Data:Active</div>
                      <h5 className="text-xl font-black text-white uppercase tracking-tighter">{selectedZone.name}</h5>
                   </div>
                   <button onClick={() => setSelectedId(null)} className="text-zinc-600 hover:text-white">✕</button>
                </div>

                {/* Additional Technical Details */}
                <div className="grid grid-cols-2 gap-4 py-2 border-y border-white/5">
                   <div className="space-y-1">
                      <div className="text-[7px] font-black text-zinc-500 uppercase tracking-widest">Coordinator_PIN</div>
                      <div className="text-[10px] font-mono text-white tracking-widest">{selectedZone.pinPlaceholder}</div>
                   </div>
                   <div className="space-y-1">
                      <div className="text-[7px] font-black text-zinc-500 uppercase tracking-widest">Network_Node</div>
                      <div className="text-[10px] font-mono text-accent">0xFF_A2</div>
                   </div>
                </div>
                
                <div className="flex flex-col gap-3">
                   <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Změnit_Stav:</div>
                   <div className="flex gap-2">
                      {(['ready', 'waiting', 'blocked'] as ZoneStatus[]).map(s => (
                        <button
                          key={s}
                          onClick={(e) => { e.stopPropagation(); updateZoneStatus(selectedZone.id, s); }}
                          className={`flex-1 py-2 rounded text-[9px] font-black uppercase font-mono tracking-widest border transition-all ${
                            selectedZone.status === s 
                            ? 'bg-zinc-800 border-accent/60 text-accent' 
                            : 'bg-zinc-900/50 border-zinc-800 text-zinc-600 hover:border-zinc-700'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Info Panel */}
        <div className="w-full lg:w-[400px] border-l border-white/5 p-8 space-y-10 bg-zinc-950 flex flex-col justify-between">
           <div className="space-y-8">
              <div className="space-y-4">
                 <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-accent" />
                    <h4 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Live_Engine_Feed</h4>
                 </div>
                 <div className="h-40 bg-black/60 rounded-xl border border-white/5 p-4 font-mono text-[10px] overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                    <motion.div 
                      key={lastLog}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-accent mb-2"
                    >
                      {`>> ${lastLog}`}
                    </motion.div>
                    <div className="text-zinc-700 space-y-1">
                       <div>{`>> System check complete: 100% stable`}</div>
                       <div>{`>> Sync with Multi-Site Hub active`}</div>
                       <div>{`>> All coordination paths clear`}</div>
                    </div>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="p-5 bg-ready/5 border border-ready/20 rounded-2xl flex items-center gap-5">
                    <CheckCircle2 className="w-8 h-8 text-ready" />
                    <div className="space-y-1">
                       <div className="text-[10px] font-black text-ready uppercase tracking-[0.2em]">Efficiency_Score</div>
                       <div className="text-3xl font-black text-white tabular-nums tracking-tighter">{efficiency}<span className="text-sm ml-1 opacity-50">%</span></div>
                    </div>
                 </div>
                 
                 {selectedZone?.collision && (
                   <motion.div 
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="p-5 bg-blocked/10 border border-blocked/30 rounded-2xl flex items-center gap-5 shadow-[0_0_30px_rgba(239,68,68,0.2)]"
                   >
                      <AlertTriangle className="w-8 h-8 text-blocked animate-pulse" />
                      <div className="space-y-1">
                         <div className="text-[10px] font-black text-blocked uppercase tracking-[0.2em]">Crit_Collision</div>
                         <div className="text-xs font-medium text-zinc-400">Koordinátor upozorněn v milisekundách.</div>
                      </div>
                   </motion.div>
                 )}
              </div>
           </div>

           <div className="p-6 bg-accent/5 border border-accent/10 rounded-2xl space-y-4">
              <div className="flex gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                 <div className="w-1.5 h-1.5 rounded-full bg-accent opacity-30" />
                 <div className="w-1.5 h-1.5 rounded-full bg-accent opacity-30" />
              </div>
              <p className="text-[11px] font-medium text-zinc-500 leading-relaxed">
                Náš dispečink eliminuje lidské chyby v komunikaci. Vyzkoušejte změnu stavu v sektorech a sledujte reakci systému.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
