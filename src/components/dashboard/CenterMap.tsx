'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { Zone } from "@/lib/mockData";
import { motion } from "framer-motion";
import { Maximize2, Crosshair, AlertTriangle, Zap, Users } from "lucide-react";
import { useDroppable } from '@dnd-kit/core';
import { useDndMonitor } from '@dnd-kit/core';
import { useState } from "react";

interface CenterMapProps {
  selectedZoneId: string | null;
  onZoneSelect: (id: string | null) => void;
}

// ─────────────────────────────────────────────────
//  ZONE COLOR LOGIC with conflict awareness
// ─────────────────────────────────────────────────
function getZoneColors(
  status: string,
  isSelected: boolean,
  isOver: boolean,
  conflictSeverity?: 'warning' | 'critical' | null,
  isDropPreviewConflict?: boolean,
) {
  // DnD hover with a conflicting team
  if (isDropPreviewConflict) {
    return { fill: 'rgba(239,68,68,0.45)', stroke: 'rgba(239,68,68,1)', strokeWidth: 4 };
  }
  // DnD hover with a compatible team
  if (isOver) {
    return { fill: 'rgba(34,211,238,0.45)', stroke: 'rgba(34,211,238,1)', strokeWidth: 4 };
  }

  // Conflict states override normal status
  if (conflictSeverity === 'critical') {
    return {
      fill: isSelected ? 'rgba(239,68,68,0.5)' : 'rgba(239,68,68,0.22)',
      stroke: 'rgba(239,68,68,0.95)',
      strokeWidth: isSelected ? 4 : 3,
    };
  }
  if (conflictSeverity === 'warning') {
    return {
      fill: isSelected ? 'rgba(234,179,8,0.45)' : 'rgba(234,179,8,0.18)',
      stroke: 'rgba(234,179,8,0.9)',
      strokeWidth: isSelected ? 4 : 2.5,
    };
  }

  // Normal status colors
  const base = {
    ready: { fill: isSelected ? 'rgba(74,222,128,0.45)' : 'rgba(74,222,128,0.18)', stroke: 'rgba(74,222,128,0.9)' },
    waiting: { fill: isSelected ? 'rgba(251,146,60,0.45)' : 'rgba(251,146,60,0.18)', stroke: 'rgba(251,146,60,0.9)' },
    blocked: { fill: isSelected ? 'rgba(248,113,113,0.45)' : 'rgba(248,113,113,0.2)', stroke: 'rgba(248,113,113,0.9)' },
  };
  const c = base[status as keyof typeof base] ?? { fill: 'rgba(39,39,42,0.4)', stroke: 'rgba(161,161,170,0.4)' };
  return { ...c, strokeWidth: isSelected ? 4 : 2 };
}

// ─────────────────────────────────────────────────
//  DROPPABLE ZONE COMPONENT
// ─────────────────────────────────────────────────
function DroppableZone({
  zone,
  isSelected,
  onZoneSelect,
  conflictSeverity,
  conflictReason,
  teamsCount,
  activeDragTeamId,
}: {
  zone: Zone;
  isSelected: boolean;
  onZoneSelect: (id: string | null) => void;
  conflictSeverity?: 'warning' | 'critical' | null;
  conflictReason?: string;
  teamsCount: number;
  activeDragTeamId: string | null;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: zone.id, data: zone });
  const { checkDropConflict } = useCentrix();

  // Preview: would dropping the dragged team HERE cause a conflict?
  const dropPreviewConflict = activeDragTeamId && isOver
    ? checkDropConflict(activeDragTeamId, zone.id)
    : null;

  const isDropPreviewConflict = !!dropPreviewConflict;

  // Zone path definitions
  let pathData = '';
  let center = { x: 0, y: 0 };

  if (['z1', 'z2', 'z3', 'z4'].includes(zone.id)) {
    const paths: Record<string, string> = {
      z1: 'M 150 150 L 450 150 L 450 400 L 150 400 Z',
      z2: 'M 500 150 L 850 150 L 850 300 L 650 300 L 650 400 L 500 400 Z',
      z3: 'M 150 450 L 550 450 L 550 650 L 150 650 Z',
      z4: 'M 600 450 L 850 450 L 850 650 L 600 650 Z',
    };
    const centers: Record<string, { x: number; y: number }> = {
      z1: { x: 300, y: 275 },
      z2: { x: 650, y: 225 },
      z3: { x: 350, y: 550 },
      z4: { x: 725, y: 550 },
    };
    pathData = paths[zone.id];
    center = centers[zone.id];
  } else {
    const w = 200, h = 150;
    const x = zone.x || 100, y = zone.y || 100;
    pathData = `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
    center = { x: x + w / 2, y: y + h / 2 };
  }

  const colors = getZoneColors(zone.status, isSelected, isOver, conflictSeverity, isDropPreviewConflict);

  return (
    <motion.g
      ref={setNodeRef}
      key={zone.id}
      onClick={() => onZoneSelect(isSelected ? null : zone.id)}
      className="cursor-pointer"
      initial={false}
      whileHover={{ scale: 1.005 }}
    >
      {/* Main zone shape */}
      <motion.path
        d={pathData}
        animate={{
          fill: colors.fill,
          stroke: colors.stroke,
          strokeWidth: colors.strokeWidth,
        }}
        transition={{ duration: 0.25 }}
        filter={
          conflictSeverity === 'critical' || isDropPreviewConflict
            ? 'url(#glow-conflict)'
            : zone.status === 'blocked'
              ? 'url(#glow-blocked)'
              : undefined
        }
      />

      {/* Striped hazard pattern for critical conflicts */}
      {(conflictSeverity === 'critical') && (
        <motion.path
          d={pathData}
          fill="url(#hazard-stripes)"
          opacity={0.15}
          animate={{ opacity: [0.08, 0.2, 0.08] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      {/* Zone label */}
      <text
        x={center.x}
        y={center.y - 14}
        textAnchor="middle"
        fill="white"
        fontSize={conflictSeverity ? 13 : 15}
        fontWeight="bold"
        className="pointer-events-none select-none"
        opacity={isSelected || isOver ? 1 : 0.85}
      >
        {zone.name.split(' (')[0]}
      </text>

      {/* Company tag */}
      <text
        x={center.x}
        y={center.y + 6}
        textAnchor="middle"
        fill="rgba(255,255,255,0.5)"
        fontSize={10}
        className="pointer-events-none select-none uppercase tracking-wider"
      >
        {isOver
          ? dropPreviewConflict
            ? '⚠ KOLIZE!'
            : '+ PŘIŘADIT'
          : zone.company}
      </text>

      {/* Status / conflict label */}
      <text
        x={center.x}
        y={center.y + 22}
        textAnchor="middle"
        fill={
          isDropPreviewConflict ? 'rgba(239,68,68,0.9)'
            : conflictSeverity === 'critical' ? 'rgba(239,68,68,0.8)'
              : conflictSeverity === 'warning' ? 'rgba(234,179,8,0.8)'
                : colors.stroke
        }
        fontSize={9}
        className="pointer-events-none select-none"
        fontFamily="monospace"
      >
        {isDropPreviewConflict
          ? 'NESLUČITELNÉ PRÁCE'
          : conflictSeverity === 'critical'
            ? '⚠ KOLIZE'
            : conflictSeverity === 'warning'
              ? '! KOORDINACE'
              : zone.status.toUpperCase()}
      </text>

      {/* Teams count badge */}
      {teamsCount > 0 && (
        <g transform={`translate(${center.x + 60}, ${center.y - 50})`}>
          <circle r={12} fill="rgba(0,0,0,0.7)" stroke={colors.stroke} strokeWidth={1.5} />
          <text textAnchor="middle" dominantBaseline="middle" fill="white" fontSize={9} fontWeight="bold" className="pointer-events-none select-none">
            {teamsCount}
          </text>
        </g>
      )}

      {/* Conflict icon badge */}
      {conflictSeverity && !isOver && (
        <g transform={`translate(${center.x - 60}, ${center.y - 50})`}>
          <circle
            r={14}
            fill={conflictSeverity === 'critical' ? 'rgba(239,68,68,0.85)' : 'rgba(234,179,8,0.85)'}
            className="pointer-events-none"
          />
          <text
            textAnchor="middle"
            dominantBaseline="middle"
            fill="white"
            fontSize={13}
            fontWeight="bold"
            className="pointer-events-none select-none"
          >
            {conflictSeverity === 'critical' ? '⚠' : '!'}
          </text>
          {/* Pulse ring for critical */}
          {conflictSeverity === 'critical' && (
            <motion.circle
              r={14}
              fill="none"
              stroke="rgba(239,68,68,0.6)"
              strokeWidth={2}
              animate={{ r: [14, 22], opacity: [0.8, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="pointer-events-none"
            />
          )}
        </g>
      )}
    </motion.g>
  );
}

// ─────────────────────────────────────────────────
//  CONFLICT LEGEND
// ─────────────────────────────────────────────────
function ConflictLegend({ conflictCount, warningCount }: { conflictCount: number; warningCount: number }) {
  if (!conflictCount && !warningCount) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute top-4 right-16 flex flex-col gap-2 z-10"
    >
      {conflictCount > 0 && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-red-900/80 border border-red-500/60 rounded-lg backdrop-blur-sm">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </motion.div>
          <span className="text-xs font-bold text-red-100 uppercase tracking-widest">
            {conflictCount} kolize
          </span>
        </div>
      )}
      {warningCount > 0 && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-900/70 border border-yellow-500/50 rounded-lg backdrop-blur-sm">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span className="text-xs font-bold text-yellow-100 uppercase tracking-widest">
            {warningCount} varování
          </span>
        </div>
      )}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────
//  MAIN MAP
// ─────────────────────────────────────────────────
export function CenterMap({ selectedZoneId, onZoneSelect }: CenterMapProps) {
  const { zones: mockZones, teams, conflicts } = useCentrix();
  const [activeDragTeamId, setActiveDragTeamId] = useState<string | null>(null);

  // Monitor DnD drag events to know which team is being dragged
  useDndMonitor({
    onDragStart(event) {
      setActiveDragTeamId(event.active.id.toString());
    },
    onDragEnd() {
      setActiveDragTeamId(null);
    },
    onDragCancel() {
      setActiveDragTeamId(null);
    },
  });

  const criticalCount = conflicts.filter(c => c.severity === 'critical').length;
  const warningCount = conflicts.filter(c => c.severity === 'warning').length;

  return (
    <div className="flex-1 h-full relative overflow-hidden flex items-center justify-center p-8 bg-[#09090b] z-0">
      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* HUD overlays */}
      <div className="absolute top-4 left-4 text-muted-foreground/50 flex flex-col items-center">
        <Crosshair className="w-8 h-8 mb-2 animate-[pulse_4s_ease-in-out_infinite]" />
        <span className="font-mono text-xs tracking-widest uppercase">Targeting</span>
      </div>

      {/* Conflict / Warning legend */}
      <ConflictLegend conflictCount={criticalCount} warningCount={warningCount} />

      {/* Drag hint */}
      {activeDragTeamId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-16 left-1/2 -translate-x-1/2 px-4 py-2 bg-accent/20 border border-accent/40 rounded-xl backdrop-blur-sm z-10"
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-accent uppercase tracking-widest">
              Přetáhněte tým na zónu — červená = kolize
            </span>
          </div>
        </motion.div>
      )}

      <div className="absolute bottom-4 right-4 flex gap-2">
        <button className="p-3 rounded bg-secondary/50 border border-border hover:bg-secondary transition-colors text-muted-foreground">
          <Maximize2 className="w-5 h-5" />
        </button>
      </div>

      {/* SVG */}
      <motion.div
        className="w-full h-full max-w-4xl max-h-[800px] relative"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <svg viewBox="0 0 1000 800" className="w-full h-full drop-shadow-2xl">
          <defs>
            <filter id="glow-conflict" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="18" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="glow-blocked" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="14" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <pattern id="hazard-stripes" patternUnits="userSpaceOnUse" width="20" height="20" patternTransform="rotate(45)">
              <rect width="10" height="20" fill="rgba(239,68,68,0.4)" />
              <rect x="10" width="10" height="20" fill="transparent" />
            </pattern>
          </defs>

          {/* Building outline */}
          <path d="M 50 50 L 950 50 L 950 750 L 50 750 Z" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
          <path d="M 100 100 L 900 100 L 900 700 L 100 700 Z" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" strokeDasharray="10 10" />

          {/* Zones */}
          {mockZones.map(zone => {
            const conflict = conflicts.find(c => c.zoneId === zone.id);
            const teamsInZone = teams.filter(
              t => t.assignedZoneId === zone.id && t.status === 'assigned'
            ).length;

            return (
              <DroppableZone
                key={zone.id}
                zone={zone}
                isSelected={selectedZoneId === zone.id}
                onZoneSelect={onZoneSelect}
                conflictSeverity={conflict?.severity ?? null}
                conflictReason={conflict?.reason}
                teamsCount={teamsInZone}
                activeDragTeamId={activeDragTeamId}
              />
            );
          })}
        </svg>
      </motion.div>
    </div>
  );
}
