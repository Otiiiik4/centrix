'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { useParams, useRouter } from "next/navigation";
import { WarRoomDashboard } from "@/components/dashboard/WarRoomDashboard";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function WarRoomPage() {
  const { id } = useParams();
  const { projects } = useCentrix();
  const router = useRouter();

  const project = projects.find(p => p.id === (id as string));

  if (!project) {
    return (
      <div className="h-screen bg-black flex flex-col items-center justify-center gap-6 font-mono">
        <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
        <div className="text-center space-y-2">
           <p className="text-cyan-500 font-bold uppercase tracking-widest">ERROR: PROJECT_NOT_FOUND</p>
           <p className="text-xs text-muted-foreground">ID: {id} // TELEMETRY OFFLINE</p>
        </div>
        <Link href="/owner">
          <Button variant="outline" className="border-cyan-500/30 text-cyan-500 hover:bg-cyan-500/10">
            Návrat na centrálu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen bg-black">
      <div className="absolute top-4 left-4 z-[110] group">
         <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => router.back()}
            className="text-white/20 hover:text-white hover:bg-white/5 gap-2 px-2"
          >
           <ChevronLeft className="w-4 h-4" />
           <span className="text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Exit War Room</span>
         </Button>
      </div>
      <WarRoomDashboard project={project} />
    </div>
  );
}
