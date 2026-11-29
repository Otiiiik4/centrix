'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { Zone } from "@/lib/mockData";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2, Crosshair, AlertTriangle, Zap, Users, Info, Box } from "lucide-react";
import { useDroppable, useDndMonitor, DndContext } from '@dnd-kit/core';
import { useState, useMemo } from "react";

interface NexusMapV3Props {
  selectedZoneId: string | null;
  onZoneSelect: (id: string | null) => void;
}

// ─────────────────────────────────────────────────
//  ISOMETRIC UTILS
// ─────────────────────────────────────────────────
// To create a true isometric look, we use a 3D transform on the container.
// But for SVG paths to look right, we'll draw them as "blocks" with height.

function IsometricBlock({ 
  path, 
  height = 20, 
  fill, 
  stroke, 
  isSelected,
  onClick,
  label,
  status,
  company
}: { 
  path: string; 
  height?: number; 
  fill: string; 
  stroke: string;
  isSelected: boolean;
  onClick: () => void;
  label: string;
  status: string;
  company: string;
}) {
  return (
    <motion.g 
      className="cursor-pointer" 
      onClick={onClick}
      whileHover={{ translateZ: 10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Shadow / Base */}
      <path d={path} fill="rgba(0,0,0,0.3)" transform={`translate(4, 4)`} />
      
      {/* Side Walls (Simulated 3D) */}
      <path d={path} fill={fill} opacity={0.4} transform={`translate(0, ${height})`} />
      
      {/* Top Surface */}
      <motion.path
        d={path}
        animate={{
          fill: isSelected ? fill.replace('0.18', '0.4').replace('0.2', '0.5') : fill,
          stroke: stroke,
          strokeWidth: isSelected ? 3 : 1.5,
        }}
        className="transition-colors duration-300"
      />

      {/* Label Group - Floating above */}
      <g transform={`translate(0, -10)`}>
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          fill="white"
          fontSize={12}
          fontWeight="bold"
          className="pointer-events-none select-none uppercase tracking-tighter"
          style={{ transform: 'rotateX(-60deg) rotateZ(45deg)' }} // Inverse transform to stay flat to user
        >
          {label}
        </text>
      </g>
    </motion.g>
  );
}

export function NexusMapV3({ selectedZoneId, onZoneSelect }: NexusMapV3Props) {
  const { zones, teams, conflicts, theme } = useCentrix();
  const [activeDragTeamId, setActiveDragTeamId] = useState<string | null>(null);

  useDndMonitor({
    onDragStart: (e) => setActiveDragTeamId(e.active.id.toString()),
    onDragEnd: () => setActiveDragTeamId(null),
    onDragCancel: () => setActiveDragTeamId(null),
  });

  // Trails between zones (Simulating material/data flow)
  const trails = useMemo(() => [
    { from: 'z1', to: 'z2', color: 'var(--accent)' },
    { from: 'z2', to: 'z4', color: 'var(--accent)' },
    { from: 'z3', to: 'z1', color: 'rgba(255,255,255,0.2)' },
  ], []);

  return (
    <DndContext>
      <div className="flex-1 h-full relative overflow-hidden flex items-center justify-center bg-[#050507] p-12 group">
        {/* Deep Background - Cyber Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.03)_0%,transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" />

        {/* Floating HUD Information */}
        <div className="absolute top-6 left-6 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[10px] font-mono text-accent/60 uppercase tracking-[0.3em]">
            <Box className="w-3 h-3" />
            Nexus Visualization v3.0
          </div>
          <div className="text-[9px] text-muted-foreground/30 font-mono uppercase tracking-widest">
            Spatial Projection: Active // Redundancy: Enabled
          </div>
        </div>

        {/* Legend & Stats Overlay */}
        <div className="absolute top-6 right-6 flex items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono text-muted-foreground/40 uppercase">Global Sync</span>
            <span className="text-xs font-bold text-accent font-mono">LATENCY: 14ms</span>
          </div>
          <div className="w-px h-8 bg-border/50" />
          <button className="w-10 h-10 rounded-xl bg-secondary/30 border border-border/50 flex items-center justify-center hover:bg-accent/10 hover:border-accent/40 transition-all group/btn">
            <Maximize2 className="w-4 h-4 text-muted-foreground group-hover/btn:text-accent" />
          </button>
        </div>

        {/* THE 3D MAP CONTAINER */}
        <div className="relative w-full h-full max-w-5xl perspective-[2000px] flex items-center justify-center">
          <motion.div
            className="relative w-[800px] h-[600px] preserve-3d"
            animate={{
              rotateX: 60,
              rotateZ: -35,
              y: 20
            }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Floor Base */}
            <div className="absolute inset-0 bg-accent/5 border-[2px] border-accent/10 rounded-3xl backdrop-blur-[2px] shadow-[0_0_100px_rgba(0,0,0,0.5)]" />

            {/* SVG Layer for 3D Elements */}
            <svg viewBox="0 0 800 600" className="w-full h-full overflow-visible drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <defs>
                <filter id="nexus-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="15" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Dynamic Telemetry Trails */}
              <AnimatePresence>
                {trails.map((trail, i) => (
                  <motion.path
                    key={`trail-${i}`}
                    d="M 200 150 L 600 450" // Placeholder, should map to zone centers
                    fill="none"
                    stroke={trail.color}
                    strokeWidth="1"
                    strokeDasharray="4 8"
                    animate={{ strokeDashoffset: [0, -20] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    opacity={0.3}
                  />
                ))}
              </AnimatePresence>

              {/* Zone Meshes */}
              {zones.map((zone) => {
                const isSelected = selectedZoneId === zone.id;
                const conflict = conflicts.find(c => c.zoneId === zone.id);

                // Isometric projection for rects (simplified)
                const coords = {
                  z1: { x: 50, y: 50, w: 300, h: 250 },
                  z2: { x: 400, y: 50, w: 350, h: 200 },
                  z3: { x: 50, y: 350, w: 400, h: 200 },
                  z4: { x: 500, y: 300, w: 250, h: 250 },
                }[zone.id] || { x: 100, y: 100, w: 200, h: 150 };

                const path = `M ${coords.x} ${coords.y} L ${coords.x + coords.w} ${coords.y} L ${coords.x + coords.w} ${coords.y + coords.h} L ${coords.x} ${coords.y + coords.h} Z`;

                let fill = 'rgba(255,255,255,0.05)';
                let stroke = 'rgba(255,255,255,0.1)';

                if (zone.status === 'ready') { fill = 'rgba(74,222,128,0.15)'; stroke = 'rgba(74,222,128,0.8)'; }
                if (zone.status === 'blocked') { fill = 'rgba(248,113,113,0.15)'; stroke = 'rgba(248,113,113,0.8)'; }
                if (conflict?.severity === 'critical') { fill = 'rgba(239,68,68,0.25)'; stroke = 'rgba(239,68,68,0.9)'; }

                return (
                  <motion.g
                    key={zone.id}
                    transform-style="preserve-3d"
                    initial={{ opacity: 0, translateZ: -100 }}
                    animate={{ opacity: 1, translateZ: 0 }}
                    transition={{ delay: 0.2 + (parseInt(zone.id.slice(1)) * 0.1) }}
                  >
                    {/* Shadow Layer */}
                    <path d={path} fill="rgba(0,0,0,0.4)" transform="translate(10, 10)" />

                    {/* Extrusion / Walls */}
                    <path
                      d={path}
                      fill={stroke}
                      opacity={0.1}
                      transform="translate(0, 30)"
                    />

                    {/* Top Interactive Surface */}
                    <motion.path
                      d={path}
                      className="cursor-pointer"
                      onClick={() => onZoneSelect(isSelected ? null : zone.id)}
                      animate={{
                        fill: isSelected ? stroke.replace('0.8', '0.4').replace('0.9', '0.5') : fill,
                        stroke: isSelected ? 'white' : stroke,
                        strokeWidth: isSelected ? 3 : 1,
                        translateY: isSelected ? -20 : 0,
                      }}
                      whileHover={{ translateY: -10, strokeWidth: 2 }}
                    />

                    {/* Zone Info Overlay (Floating) */}
                    <foreignObject
                      x={coords.x}
                      y={coords.y}
                      width={coords.w}
                      height={coords.h}
                      className="pointer-events-none"
                    >
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                        <span className="text-[10px] font-bold text-white uppercase tracking-widest drop-shadow-md">
                          {zone.name.split(' (')[0]}
                        </span>
                        <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest">
                          {zone.company}
                        </span>
                        {conflict && (
                          <div className="mt-2 text-[8px] font-bold text-red-400 bg-red-400/10 border border-red-400/30 px-1.5 py-0.5 rounded uppercase">
                            ⚠ Conflict
                          </div>
                        )}
                      </div>
                    </foreignObject>
                  </motion.g>
                );
              })}
            </svg>
          </motion.div>
        </div>

        {/* Bottom HUD Bar */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 px-8 py-4 bg-background/60 border border-border/50 rounded-2xl backdrop-blur-xl shadow-2xl z-20">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_10px_var(--accent)]" />
            <div className="flex flex-col">
              <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Map Status</span>
              <span className="text-xs font-bold text-foreground">OPERATIONAL</span>
            </div>
          </div>
          <div className="w-px h-8 bg-border/50" />
          <div className="flex gap-4">
            {['Sektory', 'Logistika', 'Energie', 'Telemetrie'].map((t, idx) => (
              <button key={t} className={`text-[10px] uppercase font-bold tracking-widest transition-colors ${idx === 0 ? 'text-accent' : 'text-muted-foreground/40 hover:text-muted-foreground'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Flavor: Background Data Stream */}
        <div className="absolute inset-y-0 right-10 w-px bg-gradient-to-b from-transparent via-accent/20 to-transparent overflow-hidden">
          <motion.div
            className="w-full h-20 bg-accent"
            animate={{ y: ['-100%', '1000%'] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </div>
    </DndContext>
  );
}
