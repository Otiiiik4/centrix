'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { 
  Project, Team, Zone, Task, Company, CheckItem,
  mockProjects, mockTeams, mockZones, mockTasks, mockCompanies
} from './mockData';
import { detectConflicts, checkDropConflict, ZoneConflict } from './collisionEngine';
import { 
  getProjects, 
  getActivities, 
  updateZoneStatus as dbUpdateZoneStatus,
  createProject as dbCreateProject,
  verifyCompanyAccess,
  addTeamToCompany as dbAddTeam,
  getTeamsByCompany,
  getTasksByZone,
  createTask as dbCreateTask,
  updateTaskStatus as dbUpdateTaskStatus,
  toggleCheckItem as dbToggleCheckItem
} from './actions';
export type { ZoneConflict } from './collisionEngine';

// ─────────────────────────────────────────────────
//  EXTENDED TYPES
// ─────────────────────────────────────────────────

export type Floor = {
  id: string;
  name: string;
  level: number;
  imageUrl?: string; 
};

export type ExtendedProject = Project & {
  floors?: Floor[];
  assignedCompanies?: string[];
  ownerId?: string;
};

// Activity Feed Types
export type ActivityType = 
  | 'team_created' | 'team_deleted' | 'team_assigned' 
  | 'project_created' | 'project_deleted' 
  | 'zone_status' | 'incident' | 'task_completed' 
  | 'system' | 'photo_uploaded' | 'checklist_update';

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  timestamp: number;
  actor?: string;
  severity?: 'normal' | 'warning' | 'critical';
}

export type ThemeAccent = 'cyan' | 'amber' | 'emerald' | 'rose' | 'indigo' | 'orange';

export interface ThemePreference {
  accent: ThemeAccent;
  glowIntensity: number; // 0-100
  fontSize: 'sm' | 'md' | 'lg';
}

// ─────────────────────────────────────────────────
//  CONTEXT TYPE
// ─────────────────────────────────────────────────

interface CentrixContextType {
  projects: ExtendedProject[];
  teams: Team[];
  zones: Zone[];
  conflicts: ZoneConflict[];
  checkDropConflict: (draggedTeamId: string, targetZoneId: string) => ZoneConflict | null;
  tasks: Task[];
  activities: ActivityEvent[];
  companies: Company[];
  
  // Project actions
  addProject: (p: ExtendedProject) => Promise<void>;
  deleteProject: (projectId: string) => void;

  // Team actions
  addTeam: (team: Team) => void;
  updateTeam: (teamId: string, updates: Partial<Team>) => void;
  deleteTeam: (teamId: string) => void;

  // Zone actions
  addZone: (z: Zone) => void;
  updateZone: (zoneId: string, updates: Partial<Zone>) => Promise<void>;

  // Task actions
  addTask: (t: Task) => void;
  updateTaskStatus: (taskId: string, status: Task['status']) => void;
  toggleCheckItem: (taskId: string, itemId: string) => void;
  addPhotoToTask: (taskId: string, photoUrl: string) => void;

  // Company actions
  addCompany: (company: Company) => void;
  deleteCompany: (companyId: string) => void;

  // Auth utility
  verifyCompanyPin: (pin: string) => Promise<Company | null>;

  // Activity log
  logActivity: (type: ActivityType, title: string, description?: string, severity?: ActivityEvent['severity'], actor?: string) => void;

  // Theme
  theme: ThemePreference;
  updateTheme: (updates: Partial<ThemePreference>) => void;
}

const CentrixContext = createContext<CentrixContextType | undefined>(undefined);

// ─────────────────────────────────────────────────
//  PROVIDER
// ─────────────────────────────────────────────────

export function CentrixProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<ExtendedProject[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [theme, setTheme] = useState<ThemePreference>({
    accent: 'cyan',
    glowIntensity: 60,
    fontSize: 'md',
  });

  // ── Initial Hydration ───────────────────────────
  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const dbProjects = await getProjects();
      const dbActivities = await getActivities();
      
      // Map DB projects to ExtendedProject if needed
      setProjects(dbProjects as ExtendedProject[]);
      
      // Sync zones
      const allZones = dbProjects.flatMap((p: any) => p.zones);
      setZones(allZones as Zone[]);
      
      // Fetch teams if we are in a company session (simplified for now: fetch all or specific)
      // For now, let's fetch all as a global sync - in production we'd filter by user
      // But we can also hydrate specifically in verifyCompanyPin
      
      setActivities(dbActivities as ActivityEvent[]);
    } catch (err) {
      console.error('Failed to sync with Supabase:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Computed conflicts
  const conflicts = useMemo(() => detectConflicts(zones, teams), [zones, teams]);

  const checkDrop = useCallback(
    (draggedTeamId: string, targetZoneId: string) =>
      checkDropConflict(draggedTeamId, targetZoneId, zones, teams),
    [zones, teams]
  );

  const logActivity = useCallback((
    type: ActivityType, 
    title: string, 
    description?: string, 
    severity: ActivityEvent['severity'] = 'normal',
    actor?: string
  ) => {
    // We can also persist this to DB if needed
    const event: ActivityEvent = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type,
      title,
      description,
      timestamp: Date.now(),
      severity,
      actor,
    };
    setActivities(prev => [event, ...prev].slice(0, 50));
  }, []);

  // ── Project actions ──────────────────────────────
  const addProject = async (p: ExtendedProject) => {
    await dbCreateProject({ 
      name: p.name, 
      location: p.location, 
      ownerId: p.ownerId || 'owner_admin' 
    });
    refreshData();
  };

  const deleteProject = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
    // TODO: DB Delete
  };

  // ── Team actions ─────────────────────────────────
  const addTeam = useCallback(async (team: Team) => {
    if (!team.companyId) return;
    await dbAddTeam(team.companyId, team.name, team.specialization);
    const updatedTeams = await getTeamsByCompany(team.companyId);
    setTeams(updatedTeams as unknown as Team[]);
  }, []);

  const updateTeam = (teamId: string, updates: Partial<Team>) => {
    setTeams(prev => prev.map(t => t.id === teamId ? { ...t, ...updates } : t));
  };

  const deleteTeam = (teamId: string) => {
    setTeams(prev => prev.filter(t => t.id !== teamId));
  };

  // ── Zone actions ─────────────────────────────────
  const addZone = (z: Zone) => {
    setZones(prev => [...prev, z]);
  };

  const updateZone = async (zoneId: string, updates: Partial<Zone>) => {
    if (updates.status) {
      await dbUpdateZoneStatus(zoneId, updates.status);
      refreshData();
    }
  };

  // ── Task actions ─────────────────────────────────
  const addTask = useCallback(async (t: Task) => {
    await dbCreateTask({ title: t.title || 'Nový úkol', zoneId: t.zoneId, companyId: t.companyId });
    const updatedTasks = await getTasksByZone(t.zoneId);
    setTasks(prev => {
       const others = prev.filter(p => p.zoneId !== t.zoneId);
       return [...others, ...(updatedTasks as unknown as Task[])];
    });
  }, []);

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    await dbUpdateTaskStatus(taskId, status as any);
    refreshData();
  };

  const toggleCheckItem = async (taskId: string, itemId: string) => {
    // Find identifying info first
    const task = tasks.find(t => t.id === taskId);
    const item = task?.checkItems?.find((ci: CheckItem) => ci.id === itemId);
    if (item) {
      await dbToggleCheckItem(itemId, !item.isDone);
      refreshData();
    }
  };

  const addPhotoToTask = (taskId: string, photoUrl: string) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, photoUrls: [...t.photoUrls, photoUrl] } : t
    ));
  };

  // ── Company actions ──────────────────────────────
  const addCompany = (company: Company) => {
    setCompanies(prev => [...prev, company]);
  };

  const deleteCompany = (companyId: string) => {
    setCompanies(prev => prev.filter(c => c.id !== companyId));
  };

  // ── Auth utility ─────────────────────────────────
  const verifyCompanyPin = async (pin: string): Promise<Company | null> => {
    const companyData = await verifyCompanyAccess(pin);
    if (companyData) {
       const company: Company = companyData as unknown as Company;
       // Hydrate the company data (teams & zones) into local state for session
       const [tms, tsk] = await Promise.all([
         getTeamsByCompany(company.id),
         // For tasks, we might want to fetch per zone, but for session startup let's fetch for company if needed
         // We'll fetch them as they enter zones, but let's pre-load teams
       ]);
       
       setTeams(tms as unknown as Team[]);
       setCompanies(prev => {
          if (prev.find(c => c.id === company.id)) return prev;
          return [...prev, company];
       });
       return company;
    }
    return null;
  };

  // ── Theme actions ────────────────────────────────
  const updateTheme = (updates: Partial<ThemePreference>) => {
    setTheme(prev => ({ ...prev, ...updates }));
  };

  return (
    <CentrixContext.Provider value={{
      projects, teams, zones, tasks, activities, companies,
      conflicts,
      checkDropConflict: checkDrop,
      addProject, deleteProject,
      addTeam, updateTeam, deleteTeam,
      addZone, updateZone,
      addTask, updateTaskStatus, toggleCheckItem, addPhotoToTask,
      addCompany, deleteCompany,
      verifyCompanyPin,
      logActivity,
      theme,
      updateTheme,
    }}>
      <ThemeManager theme={theme} />
      {children}
    </CentrixContext.Provider>
  );
}

// ─────────────────────────────────────────────────
//  THEME MANAGER
// ─────────────────────────────────────────────────

const themeColors: Record<ThemeAccent, string> = {
  cyan: '#22d3ee',
  amber: '#fbbf24',
  emerald: '#10b981',
  rose: '#f43f5e',
  indigo: '#6366f1',
  orange: '#f97316',
};

function ThemeManager({ theme }: { theme: ThemePreference }) {
  React.useEffect(() => {
    const root = document.documentElement;
    const accentHex = themeColors[theme.accent];
    
    root.style.setProperty('--accent', accentHex);
    root.style.setProperty('--accent-glow', `${accentHex}33`); // 20% opacity
    root.style.setProperty('--glow-opacity', (theme.glowIntensity / 100).toString());
    
    // Smooth transition for color changes
    root.style.transition = 'all 0.3s ease-in-out';
  }, [theme]);

  return null;
}

export function useCentrix() {
  const context = useContext(CentrixContext);
  if (!context) {
    throw new Error('useCentrix must be used within a CentrixProvider');
  }
  return context;
}
