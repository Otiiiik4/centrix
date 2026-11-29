'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ExtendedProject } from '@/lib/CentrixContext';
import { Zone } from '@/lib/mockData';
import { AlertTriangle, Clock, CheckCircle2, Circle } from 'lucide-react';

interface GanttProps {
  projects: ExtendedProject[];
  zones: Zone[];
}

const STATUS_COLORS: Record<string, string> = {
  ready:   'bg-green-500/70 border-green-400/50',
  waiting: 'bg-orange-500/70 border-orange-400/50',
  blocked: 'bg-red-500/70 border-red-400/50',
  normal:  'bg-cyan-500/70 border-cyan-400/50',
  critical:'bg-red-600/70 border-red-500/50',
};

// Generate pseudo-timeline positions from deadline
function getBar(zone: Zone, rangeStart: number, rangeEnd: number) {
  const total = rangeEnd - rangeStart;
  // Simulate: zone started ~2-5 days ago, ends at deadline
  const durationMs = zone.deadline
    ? Math.max(zone.deadline - rangeStart, 3_600_000 * 24)
    : 3_600_000 * 48;
  const startOffset = Math.max(Math.random() * (total * 0.5), 0); // pseudo start
  const endPos = zone.deadline
    ? Math.min((zone.deadline - rangeStart) / total, 1)
    : 0.7;
  const startPos = Math.max(endPos - durationMs / total, 0.01);

  return { startPos: Math.min(startPos, 0.9), endPos: Math.min(endPos, 1) };
}

// Format timestamp to "D. M."
function fmtDay(ts: number) {
  const d = new Date(ts);
  return `${d.getDate()}. ${d.getMonth() + 1}.`;
}

export function GanttTimeline({ projects, zones }: GanttProps) {
  const now = Date.now();
  // Show ±5 days from now
  const rangeStart = now - 4 * 86400000;
  const rangeEnd   = now + 6 * 86400000;
  const days = 10;

  // Today position
  const todayPct = ((now - rangeStart) / (rangeEnd - rangeStart)) * 100;

  const dayLabels = useMemo(() =>
    Array.from({ length: days + 1 }, (_, i) => rangeStart + i * 86400000),
    [rangeStart]
  );

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[700px]">
        {/* Header: day labels */}
        <div className="flex items-center mb-2 pl-44">
          {dayLabels.map((ts, i) => (
            <div key={ts} className="flex-1 text-[9px] font-mono text-muted-foreground/40 text-center"
              style={{ minWidth: 0 }}
            >
              {fmtDay(ts)}
            </div>
          ))}
        </div>

        {/* Today line label */}
        <div className="relative pl-44 mb-1">
          <div className="relative w-full h-4">
            <div className="absolute top-0 bottom-0 flex flex-col items-center z-10" style={{ left: `${todayPct}%` }}>
              <div className="text-[8px] font-bold text-accent uppercase tracking-widest bg-accent/10 px-1.5 py-0.5 rounded whitespace-nowrap">Dnes</div>
            </div>
          </div>
        </div>

        {/* Rows */}
        {projects.map((project, pi) => {
          const projectZones = zones.filter(z => z.projectId === project.id);
          return (
            <div key={project.id} className="mb-3">
              {/* Project row */}
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-40 shrink-0 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${
                    project.status === 'critical' ? 'bg-red-500' : project.status === 'warning' ? 'bg-orange-500' : 'bg-green-500/60'
                  }`} />
                  <span className="text-[10px] font-bold text-white truncate uppercase tracking-wider">{project.name}</span>
                </div>
                {/* Timeline track */}
                <div className="flex-1 relative h-5">
                  {/* Day grid lines */}
                  {dayLabels.map((_, i) => (
                    <div key={i} className="absolute top-0 bottom-0 w-px bg-border/20"
                      style={{ left: `${(i / days) * 100}%` }} />
                  ))}
                  {/* Today line */}
                  <div className="absolute top-0 bottom-0 w-px bg-accent/40 z-10" style={{ left: `${todayPct}%` }} />
                  {/* Project bar (full width = progress) */}
                  <div className="absolute inset-y-1 left-0 rounded-sm bg-white/5 border border-border/20" style={{ right: 0 }}>
                    <motion.div
                      className="h-full rounded-sm bg-gradient-to-r from-accent/30 to-accent/10"
                      initial={{ width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                    <div className="absolute inset-0 flex items-center px-2">
                      <span className="text-[8px] font-mono text-muted-foreground/50">{project.progress}% dokončeno</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Zone rows */}
              {projectZones.map((zone) => {
                const { startPos, endPos } = getBar(zone, rangeStart, rangeEnd);
                const width = Math.max((endPos - startPos) * 100, 2);
                const statusKey = zone.status in STATUS_COLORS ? zone.status : 'ready';
                const StatusIcon = zone.status === 'ready' ? CheckCircle2 : zone.status === 'blocked' ? AlertTriangle : Circle;

                return (
                  <div key={zone.id} className="flex items-center gap-2 mb-1">
                    <div className="w-40 shrink-0 flex items-center gap-2 pl-4">
                      <StatusIcon className={`w-3 h-3 shrink-0 ${
                        zone.status === 'ready' ? 'text-green-400/60' : zone.status === 'blocked' ? 'text-red-400/60' : 'text-orange-400/60'
                      }`} />
                      <span className="text-[9px] text-muted-foreground/60 truncate">{zone.name}</span>
                    </div>
                    {/* Track */}
                    <div className="flex-1 relative h-4">
                      {dayLabels.map((_, i) => (
                        <div key={i} className="absolute top-0 bottom-0 w-px bg-border/10"
                          style={{ left: `${(i / days) * 100}%` }} />
                      ))}
                      {/* Today line */}
                      <div className="absolute top-0 bottom-0 w-px bg-accent/20" style={{ left: `${todayPct}%` }} />
                      {/* Zone bar */}
                      <motion.div
                        className={`absolute inset-y-1 rounded-full border ${STATUS_COLORS[statusKey]} cursor-pointer group`}
                        style={{ left: `${startPos * 100}%`, width: `${width}%` }}
                        initial={{ opacity: 0, scaleX: 0 }}
                        animate={{ opacity: 1, scaleX: 1 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        whileHover={{ scaleY: 1.5 }}
                      >
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none whitespace-nowrap">
                          <div className="bg-card border border-border/60 rounded-lg px-2 py-1 text-[9px] font-mono">
                            <p className="text-white font-bold">{zone.name}</p>
                            <p className="text-muted-foreground">{zone.company}</p>
                            {zone.deadline && <p className="text-muted-foreground">Do: {new Date(zone.deadline).toLocaleDateString('cs-CZ')}</p>}
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Empty state */}
        {projects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
            <Clock className="w-8 h-8 text-muted-foreground/20" />
            <p className="text-sm text-muted-foreground/50">Žádné projekty pro zobrazení v časové ose</p>
          </div>
        )}
      </div>
    </div>
  );
}
