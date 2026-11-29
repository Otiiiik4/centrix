'use client';

import { useState, use } from "react";
import { LeftPanel } from "@/components/dashboard/LeftPanel";
import { CenterMap } from "@/components/dashboard/CenterMap";
import { RightPanel } from "@/components/dashboard/RightPanel";
import { TeamManager } from "@/components/hub/TeamManager";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { 
  DndContext, 
  DragEndEvent, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useCentrix } from "@/lib/CentrixContext";

export default function ProjectDashboard(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const { updateTeam } = useCentrix();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && over.id !== "unassigned") {
      // User dropped a team on a zone (Task simulation or active location)
      updateTeam(active.id.toString(), {
        status: 'assigned',
        currentProject: params.id,
        // In a real app we would assign assignedZone: over.id.toString()
        // Here we can just store it in currentProject for demonstration, or add it to Team interface.
        // We will extend the currentProject to hold the project ID but essentially mapping it to the zone visually
      });
      // Optionally auto-select the zone they just deployed a team to:
      setSelectedZoneId(over.id.toString());
    } else if (over && over.id === "unassigned") {
       // Dragged back to available
       updateTeam(active.id.toString(), {
          status: 'available',
          currentProject: undefined
       });
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="w-full h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden selection:bg-accent/40 relative">
        {/* Top Navigation / Header */}
        <header className="h-16 flex-none border-b border-border/50 bg-background/80 backdrop-blur-md flex items-center px-6 justify-between z-20 relative">
          <div className="flex items-center gap-4">
            <Link href="/company" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </Link>
            <div className="w-8 h-8 shrink-0 rounded-sm bg-accent flex items-center justify-center font-bold text-accent-foreground text-sm">
              CX
            </div>
            <h1 className="text-xl font-bold tracking-widest uppercase">
              Centrix <span className="opacity-50 font-normal">| Projekt {params.id.toUpperCase()}</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-mono text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              System Online (Live)
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex relative overflow-hidden">
          {/* Left Column (Stats + TeamManager) */}
          <div className="w-80 flex flex-col h-full border-r border-border/50 shrink-0">
             <div className="flex-1 overflow-y-auto">
               <LeftPanel />
             </div>
             <div className="h-1/2 min-h-[400px] border-t border-border/50 overflow-hidden bg-muted/10">
               <TeamManager />
             </div>
          </div>

          {/* Center Interactive Map */}
          <CenterMap selectedZoneId={selectedZoneId} onZoneSelect={setSelectedZoneId} />

          {/* Right Panel (Krizové Řízení velína) slides in when a zone is selected */}
          <RightPanel selectedZoneId={selectedZoneId} onClose={() => setSelectedZoneId(null)} />
        </main>
      </div>
    </DndContext>
  );
}
