"use client";

import { useState, useCallback, useEffect } from "react";

export type ZoneStatus = 'ready' | 'waiting' | 'blocked';
export interface Zone {
  id: string;
  name: string;
  status: ZoneStatus;
  company: string;
  companyId: string;
  pinPlaceholder: string;
  collision?: boolean;
}

const INITIAL_ZONES: Zone[] = [
  { id: 'z1', name: 'Sektor A (Základovka)', status: 'ready', company: 'Stavbař s.r.o.', companyId: 'CORP_01', pinPlaceholder: '88**22' },
  { id: 'z2', name: 'Sektor B (Suterén)', status: 'waiting', company: 'Elektro Novák', companyId: 'ELEC_04', pinPlaceholder: '12**56' },
  { id: 'z3', name: 'Sektor C (Přízemí)', status: 'blocked', company: 'Vodáci a.s.', companyId: 'PIPE_07', pinPlaceholder: '77**11' },
  { id: 'z4', name: 'Sektor D (Střecha)', status: 'ready', company: 'Jeřáby CZ', companyId: 'LIFT_02', pinPlaceholder: '33**99' },
];

export function useCentrixEngine() {
  const [zones, setZones] = useState<Zone[]>(INITIAL_ZONES);
  const [lastLog, setLastLog] = useState<string>("System Initialized: All Nodes Syncing...");
  const [efficiency, setEfficiency] = useState<number>(98.2);
  const [onlineUsers, setOnlineUsers] = useState<number>(42);

  // Auto-simulate some noise for realism
  useEffect(() => {
    const timer = setInterval(() => {
      setEfficiency(prev => {
        const delta = (Math.random() - 0.5) * 0.1;
        return Number((prev + delta).toFixed(1));
      });
      setOnlineUsers(prev => prev + (Math.random() > 0.8 ? 1 : Math.random() < 0.2 ? -1 : 0));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const updateZoneStatus = useCallback((id: string, status: ZoneStatus) => {
    setZones(prev => prev.map(z => z.id === id ? { ...z, status, collision: false } : z));
    const zone = zones.find(z => z.id === id);
    setLastLog(`${zone?.name}: Status kód změněn na [${status.toUpperCase()}]`);
    
    if (status === 'blocked') {
       setEfficiency(prev => Math.max(70, prev - 2.5));
    } else if (status === 'ready') {
       setEfficiency(prev => Math.min(100, prev + 1.2));
    }
  }, [zones]);

  const triggerSimulation = useCallback(() => {
    const random = Math.random();
    if (random > 0.5) {
      setZones(prev => prev.map((z, i) => i === 0 ? { ...z, status: 'blocked', collision: true } : z));
      setLastLog("ALERT: Zachycena kolize v Sektoru A. Elektroinstalace vs Betonáž.");
      setEfficiency(prev => prev - 5.4);
    } else {
      setZones(INITIAL_ZONES);
      setLastLog("FIX: Koordinace optimalizována. Cesty uvolněny.");
      setEfficiency(98.2);
    }
  }, []);

  return {
    zones,
    lastLog,
    efficiency,
    onlineUsers,
    updateZoneStatus,
    triggerSimulation
  };
}
