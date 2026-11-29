'use client';

import { Team } from "@/lib/mockData";
import { useCentrix } from "@/lib/CentrixContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Users, GripVertical, Pencil, Trash2, X, Plus } from "lucide-react";
import { useDraggable } from '@dnd-kit/core';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useToast } from "@/lib/ToastContext";
import { useSoundFX } from "@/lib/useSoundFX";

// Separate component to handle the draggable state per team
function DraggableTeam({ team, onEdit, onDelete }: { team: Team, onEdit: (team: Team) => void, onDelete: (teamId: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: team.id,
    data: team
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.8 : 1,
    boxShadow: isDragging ? '0 0 30px rgba(34,211,238,0.3)' : 'none'
  } : undefined;

  const getStatusBadge = (status: Team['status']) => {
    switch(status) {
      case 'available': return <Badge variant="outline" className="border-green-500/50 text-green-400">Připraveno</Badge>;
      case 'assigned': return <Badge variant="outline" className="border-blue-500/50 text-blue-400">Nasazeno</Badge>;
      case 'transit': return <Badge variant="outline" className="border-orange-500/50 text-orange-400">Na cestě</Badge>;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-3 rounded-lg border bg-card/60 transition-all flex items-center gap-3 group hover:border-accent/60 ${
        team.status === 'available' ? 'border-border' : 'border-border/40 opacity-90'
      }`}
    >
      <div 
        {...listeners} 
        {...attributes}
        className="cursor-grab active:cursor-grabbing text-muted-foreground/30 group-hover:text-muted-foreground focus:outline-none shrink-0"
      >
        <GripVertical className="w-5 h-5 pointer-events-none" />
      </div>

      <div className="flex-1 min-w-0 pr-12 relative h-full flex flex-col justify-center">
        <div className="flex justify-between items-start mb-0.5 gap-2">
          <span className="font-semibold text-sm text-foreground truncate block">{team.name}</span>
          <div className="shrink-0 scale-90 origin-right">{getStatusBadge(team.status)}</div>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className="text-[11px] text-muted-foreground truncate uppercase tracking-wider opacity-60">
            {team.specialization}
          </p>
          <p className="text-[10px] font-mono flex items-center gap-1 text-muted-foreground/50 shrink-0">
            <Users className="w-3 h-3" /> {team.membersCount}
          </p>
        </div>

        {/* Action Buttons (Visible on hover) */}
        <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200">
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-8 h-8 hover:bg-accent/20 hover:text-accent rounded-full p-0 transition-colors"
            onClick={(e) => { e.stopPropagation(); onEdit(team); }}
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-8 h-8 hover:bg-red-500/20 hover:text-red-500 rounded-full p-0 transition-colors"
            onClick={(e) => { e.stopPropagation(); onDelete(team.id); }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function TeamManager({ companyId }: { companyId?: string | null } = {}) {
  const { teams: allTeams, addTeam, deleteTeam, updateTeam, projects } = useCentrix();
  const teams = companyId ? allTeams.filter((t: import("@/lib/mockData").Team) => t.companyId === companyId) : allTeams;
  const { toast } = useToast();
  const { play } = useSoundFX();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    membersCount: 4
  });

  const handleOpenPanel = (team?: Team) => {
    if (team) {
      setEditingTeam(team);
      setFormData({
        name: team.name,
        specialization: team.specialization,
        membersCount: team.membersCount
      });
    } else {
      setEditingTeam(null);
      setFormData({
        name: '',
        specialization: '',
        membersCount: 4
      });
    }
    setIsPanelOpen(true);
    play('panel_open');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingTeam) {
      updateTeam(editingTeam.id, formData);
      toast("success", "Tým upraven", `${formData.name} byl úspěšně aktualizován.`);
    } else {
      const newTeam: Team = {
        id: `t-${Date.now()}`,
        status: 'available',
        ...formData
      };
      addTeam(newTeam);
      toast("success", "Tým vytvořen", `${formData.name} (${formData.specialization}) je přidán do systému.`);
    }
    setIsPanelOpen(false);
    play('panel_close');
  };

  const handleDeleteTeam = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;

    if (team.status === 'assigned') {
      const proj = projects.find(p => p.id === team.currentProject);
      const confirmMsg = `Varování: Tým "${team.name}" je právě nasazen na projektu "${proj?.name || team.currentProject}". Pokud jej smažete, dojde k jeho stažení z pracoviště.\n\nChcete pokračovat?`;
      if (window.confirm(confirmMsg)) {
        deleteTeam(teamId);
        toast("warning", "Tým odstraněn", `${team.name} byl stažen z pracoviště a smazán.`);
      }
    } else {
      if (window.confirm(`Opravdu chcete smazat tým "${team.name}"?`)) {
        deleteTeam(teamId);
        toast("info", "Tým smazán", `${team.name} byl odebrán ze systému.`);
      }
    }
  };

  return (
    <Card className="flex flex-col h-full bg-background/95 rounded-lg border border-border/50 shadow-2xl overflow-hidden relative">
      <CardHeader className="border-b border-border/50 pb-4 flex flex-row items-center justify-between z-10 bg-background/90">
        <CardTitle className="text-xl flex items-center gap-2 font-mono uppercase tracking-wider text-primary-foreground">
          <Users className="w-5 h-5 text-accent" />
          Správa Týmů
        </CardTitle>
        <Button 
          variant="default" 
          size="sm"
          className="h-8 font-bold uppercase tracking-wider text-[10px] gap-1 bg-accent text-accent-foreground hover:bg-accent/80"
          onClick={() => handleOpenPanel()}
        >
          <Plus className="w-3.5 h-3.5" /> Nový Tým
        </Button>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 overflow-hidden relative">
        <div className="h-full overflow-y-auto custom-scrollbar p-4 space-y-3">
          {teams.map((team: import("@/lib/mockData").Team) => (
             <DraggableTeam 
               key={team.id} 
               team={team} 
               onEdit={handleOpenPanel}
               onDelete={handleDeleteTeam}
             />
          ))}
        </div>
      </CardContent>

      {/* CUSTOM ANIMATED SIDE PANEL (SHEET) */}
      <AnimatePresence>
        {isPanelOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPanelOpen(false)}
              className="absolute inset-0 bg-black/80 z-50 cursor-pointer"
            />
            
            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-card border-l border-border/50 shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-border/50 flex items-center justify-between">
                <h3 className="text-lg font-bold uppercase tracking-widest text-white">
                  {editingTeam ? 'Upravit Tým' : 'Nový Tým'}
                </h3>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-full w-8 h-8 hover:bg-accent/10"
                  onClick={() => setIsPanelOpen(false)}
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6 flex-1 text-white">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">
                    Název Týmu
                  </label>
                  <Input 
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Např. Tým Alfa"
                    className="bg-muted/10 border-border/50 h-11 text-sm focus-visible:ring-accent text-white"
                    required
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">
                    Specializace
                  </label>
                  <Input 
                    value={formData.specialization}
                    onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                    placeholder="Např. Elektroinstalace"
                    className="bg-muted/10 border-border/50 h-11 text-sm focus-visible:ring-accent text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">
                    Počet členů
                  </label>
                  <Input 
                    type="number"
                    min="1"
                    value={formData.membersCount}
                    onChange={e => setFormData({ ...formData, membersCount: parseInt(e.target.value) || 1 })}
                    className="bg-muted/10 border-border/50 h-11 text-sm focus-visible:ring-accent text-white"
                  />
                </div>

                <div className="mt-auto pt-6 flex flex-col gap-3">
                   <Button 
                    type="submit" 
                    className="w-full h-12 bg-accent hover:bg-accent/80 text-accent-foreground font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                   >
                     {editingTeam ? 'Uložit změny' : 'Vytvořit Tým'}
                   </Button>
                   <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={() => setIsPanelOpen(false)}
                    className="w-full uppercase tracking-widest text-[10px] text-muted-foreground"
                   >
                     Zrušit
                   </Button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Card>
  )
}
