'use client';

import { Project } from "@/lib/mockData";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, Users, MapPin, ChevronRight, Trash2 } from "lucide-react";
import Link from "next/link";
import { useDroppable } from '@dnd-kit/core';

interface ProjectCardProps {
  project: Project;
  idx: number;
  editMode?: boolean;
  onDeleteClick?: (project: Project) => void;
  variant?: 'coordinator' | 'owner';
}

export function ProjectCard({ project, idx, editMode, onDeleteClick, variant = 'coordinator' }: ProjectCardProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: project.id,
    data: project
  });

  const getStatusColor = () => {
    switch(project.status) {
      case 'normal': return 'border-green-500/30 shadow-[0_0_20px_rgba(74,222,128,0.05)]';
      case 'warning': return 'border-orange-500/30 shadow-[0_0_20px_rgba(251,146,60,0.05)]';
      case 'critical': return 'border-red-500/30 shadow-[0_0_20px_rgba(248,113,113,0.1)]';
      default: return 'border-border';
    }
  };

  const getStatusIcon = () => {
    switch(project.status) {
      case 'normal': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'warning': return <Activity className="w-4 h-4 text-orange-400" />;
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const href = variant === 'owner' ? `/owner/projects/${project.id}` : `/company/projects/${project.id}`;

  return (
    <Link href={href}>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: idx * 0.05, duration: 0.5 }}
        whileHover={{ y: -4 }}
      >
        <Card 
          ref={setNodeRef} 
          className={`h-72 cursor-pointer transition-all duration-500 border rounded-2xl overflow-hidden bg-white/[0.03] backdrop-blur-md relative group ${
            isOver ? 'ring-2 ring-accent bg-accent/10 border-accent scale-[1.02]' : 'hover:bg-white/[0.07] hover:border-accent/40'
          } ${getStatusColor()} ${editMode ? 'animate-shiver' : ''}`}
        >
          {/* Lens Flare / Glow Effect */}
          <div className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,transparent_0%,var(--accent-glow)_10%,transparent_20%)] opacity-0 group-hover:opacity-100 transition-opacity duration-1000 group-hover:animate-[spin_10s_linear_infinite] pointer-events-none" />

          <div className="relative w-full h-32 overflow-hidden">
            <img src={project.imageUrl} alt={project.name} className="object-cover w-full h-full opacity-40 group-hover:opacity-60 transition-opacity duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            
            <div className="absolute top-3 right-3 z-20 flex gap-2">
              <Badge className={`uppercase text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full ${
                project.status === 'normal' ? 'bg-green-500/20 text-green-400' : 
                project.status === 'warning' ? 'bg-orange-500/20 text-orange-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {project.status.toUpperCase()}
              </Badge>
            </div>

            <div className="absolute bottom-3 left-4 z-20">
               <p className="text-[10px] text-accent/60 font-mono uppercase tracking-[0.2em] mb-1">Project.ID: CX-00{idx + 1}</p>
               <h3 className="font-bold text-lg text-white leading-tight flex items-center gap-2">
                 {project.name}
               </h3>
            </div>

            {/* EDIT MODE OVERLAY */}
            {editMode && (
              <div className="absolute inset-0 bg-red-950/90 z-30 flex items-center justify-center backdrop-blur-sm">
                 <button 
                   onClick={(e) => { e.preventDefault(); onDeleteClick?.(project); }}
                   className="bg-red-600 hover:bg-red-500 text-white rounded-full p-4 transform transition-all hover:scale-110 shadow-[0_0_25px_rgba(248,113,113,0.5)] active:scale-95"
                 >
                   <Trash2 className="w-7 h-7" />
                 </button>
              </div>
            )}
          </div>

          <CardContent className="p-4 flex flex-col justify-between h-40">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground/80">
                 <MapPin className="w-3 h-3" />
                 {project.location}
              </div>
              
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="w-3.5 h-3.5 text-accent/50" />
                  <span className="font-mono text-[11px]">{project.activeTeamsCount} Týmů</span>
                </div>
                <div className="text-right flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground/50 uppercase font-mono">Progress</span>
                  <span className="text-sm font-bold text-white font-mono">{project.progress}%</span>
                </div>
              </div>

              {/* Mini Progress Bar */}
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className={`h-full ${project.status === 'critical' ? 'bg-red-500' : 'bg-accent'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${project.progress}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
            </div>
            
            <div className="pt-2 flex items-center justify-between">
               <div className="flex items-center gap-1.5">
                  {getStatusIcon()}
                  <span className="text-[10px] font-mono text-muted-foreground/30 uppercase tracking-widest">{project.status === 'normal' ? 'Synchronized' : 'Warning Active'}</span>
               </div>
               <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center group-hover:bg-accent/10 group-hover:border-accent/40 transition-all">
                  <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-accent" />
               </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
}
