'use client';

import { useCentrix, ActivityEvent } from "@/lib/CentrixContext";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, Users, Trash2, AlertTriangle, CheckCircle2, 
  Server, MapPin, FileWarning, Zap
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  team_created: <Users className="w-3.5 h-3.5 text-green-400" />,
  team_deleted: <Trash2 className="w-3.5 h-3.5 text-red-400" />,
  team_assigned: <Users className="w-3.5 h-3.5 text-blue-400" />,
  project_created: <Zap className="w-3.5 h-3.5 text-accent" />,
  project_deleted: <FileWarning className="w-3.5 h-3.5 text-red-400" />,
  zone_status: <MapPin className="w-3.5 h-3.5 text-orange-400" />,
  incident: <AlertTriangle className="w-3.5 h-3.5 text-red-500" />,
  task_completed: <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />,
  system: <Server className="w-3.5 h-3.5 text-muted-foreground" />,
};

const severityGlow: Record<string, string> = {
  normal: "border-border/30",
  warning: "border-orange-500/30 bg-orange-500/5",
  critical: "border-red-500/30 bg-red-500/5",
};

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (seconds < 60) return "právě teď";
  if (minutes < 60) return `před ${minutes} min`;
  if (hours < 24) return `před ${hours}h`;
  return `před ${Math.floor(hours / 24)}d`;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
}

interface ActivityFeedProps {
  maxItems?: number;
  compact?: boolean;
}

export function ActivityFeed({ maxItems = 15, compact = false }: ActivityFeedProps) {
  const { activities } = useCentrix();
  const visibleActivities = activities.slice(0, maxItems);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Activity className="w-4 h-4 text-accent" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          </div>
          <h3 className={`font-mono uppercase tracking-[0.15em] font-bold ${compact ? 'text-[10px]' : 'text-xs'}`}>
            Live Activity
          </h3>
        </div>
        <span className="text-[9px] font-mono text-muted-foreground/50 uppercase tracking-widest">
          {activities.length} events
        </span>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence initial={false}>
          {visibleActivities.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.02 }}
              className={`border-b border-border/20 last:border-0 ${severityGlow[event.severity || 'normal']}`}
            >
              <div className={`flex gap-3 ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}>
                {/* Timeline dot */}
                <div className="flex flex-col items-center shrink-0 pt-0.5">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                    event.severity === 'critical' ? 'bg-red-500/10' : 
                    event.severity === 'warning' ? 'bg-orange-500/10' : 'bg-card'
                  } border border-border/30`}>
                    {iconMap[event.type] || <Activity className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                  {idx < visibleActivities.length - 1 && (
                    <div className="w-[1px] flex-1 bg-border/20 mt-1 min-h-[8px]" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className={`font-semibold text-white truncate ${compact ? 'text-[11px]' : 'text-xs'}`}>
                      {event.title}
                    </p>
                    <span suppressHydrationWarning className="text-[9px] font-mono text-muted-foreground/40 shrink-0 tabular-nums">
                      {formatTime(event.timestamp)}
                    </span>
                  </div>
                  {event.description && (
                    <p className={`text-muted-foreground leading-relaxed mt-0.5 ${compact ? 'text-[10px]' : 'text-[11px]'}`}>
                      {event.description}
                    </p>
                  )}
                  <span suppressHydrationWarning className="text-[9px] text-muted-foreground/30 font-mono">
                    {timeAgo(event.timestamp)}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {visibleActivities.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground/30">
            <Activity className="w-8 h-8 mb-3 opacity-30" />
            <p className="text-[10px] font-mono uppercase tracking-widest">Žádná aktivita</p>
          </div>
        )}
      </div>
    </div>
  );
}
