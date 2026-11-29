export type ZoneStatus = 'ready' | 'waiting' | 'blocked' | 'in_progress' | 'done';
export type TaskStatus = 'pending' | 'in_progress' | 'done' | 'blocked';
export type TeamStatus = 'available' | 'busy' | 'away' | 'offline';
export type ProjectStatus = 'normal' | 'warning' | 'critical';

// ─────────────────────────────────────────────────
//  CORE TYPES
// ─────────────────────────────────────────────────

export interface Company {
  id: string;
  name: string;
  pin: string; // 6-digit coordinator PIN
  color: string; // accent color for this company in UI
  specialization: string;
  activeTeamIds: string[];
}

export interface Project {
  id: string;
  name: string;
  location: string;
  status: ProjectStatus;
  progress: number;
  activeTeamsCount: number;
  imageUrl: string;
}

export interface Team {
  id: string;
  name: string;
  specialization: string;
  status: TeamStatus;
  currentProject?: string;
  assignedZoneId?: string;
  members: number;
  companyId?: string; // links team to a Company
}

export interface CheckItem {
  id: string;
  label: string;
  isDone: boolean;
}

export interface Zone {
  id: string;
  projectId?: string;
  name: string;
  status: ZoneStatus;
  company?: string;
  companyId?: string;
  deadline?: number; // timestamp
  x: number;
  y: number;
}

export interface Task {
  id: string;
  title: string;
  company?: string;
  companyId?: string;
  zoneId: string;
  description?: string;
  status: TaskStatus;
  checkItems: CheckItem[];
  photoUrls: string[];
}

// ─────────────────────────────────────────────────
//  MOCK DATA
// ─────────────────────────────────────────────────

export const mockCompanies: Company[] = [
  {
    id: 'c1',
    name: 'Elektro Novák',
    pin: '123456',
    color: '#22d3ee', // cyan
    specialization: 'Elektroinstalace',
    activeTeamIds: ['t1'],
  },
  {
    id: 'c2',
    name: 'Stavbař s.r.o.',
    pin: '885522',
    color: '#4ade80', // green
    specialization: 'Betonáž & Základy',
    activeTeamIds: ['t2'],
  },
  {
    id: 'c3',
    name: 'Vodáci a.s.',
    pin: '776611',
    color: '#f97316', // orange
    specialization: 'Vodoinstalace',
    activeTeamIds: ['t3'],
  },
  {
    id: 'c4',
    name: 'Jeřáby CZ',
    pin: '334499',
    color: '#a78bfa', // violet
    specialization: 'Těžká technika',
    activeTeamIds: ['t4'],
  },
  {
    id: 'c5',
    name: 'Tým Delta',
    pin: '558877',
    color: '#fb923c', // amber
    specialization: 'Sádrokartony',
    activeTeamIds: ['t5'],
  },
];

export const mockProjects: Project[] = [
  {
    id: 'p1',
    name: 'Logistický Park D1',
    location: 'Praha - Východ',
    status: 'warning',
    progress: 74,
    activeTeamsCount: 5,
    imageUrl: 'https://images.unsplash.com/photo-1541888082470-de569f4ea477?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'p2',
    name: 'Rezidence Labe',
    location: 'Pardubice',
    status: 'normal',
    progress: 32,
    activeTeamsCount: 3,
    imageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'p3',
    name: 'Obchodní Centrum',
    location: 'Brno - Střed',
    status: 'critical',
    progress: 89,
    activeTeamsCount: 8,
    imageUrl: 'https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'p4',
    name: 'Datové Centrum Alpha',
    location: 'Ostrava',
    status: 'normal',
    progress: 15,
    activeTeamsCount: 2,
    imageUrl: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=800&auto=format&fit=crop',
  }
];

export const mockTeams: Team[] = [
  { id: 't1', name: 'Tým Alfa', specialization: 'Elektroinstalace', status: 'busy', currentProject: 'p1', assignedZoneId: 'z2', members: 4, companyId: 'c1' },
  { id: 't2', name: 'Stavř s.r.o. (Základkové)', specialization: 'Betonáž', status: 'busy', currentProject: 'p1', assignedZoneId: 'z1', members: 12, companyId: 'c2' },
  { id: 't7', name: 'Elektro Beta', specialization: 'Elektroinstalace', status: 'busy', currentProject: 'p1', assignedZoneId: 'z1', members: 3, companyId: 'c1' },
  { id: 't3', name: 'Vodáci a.s.', specialization: 'Vodoinstalace', status: 'away', currentProject: 'p3', members: 3, companyId: 'c3' },
  { id: 't4', name: 'Jeřáby CZ', specialization: 'Těžká technika', status: 'available', members: 2, companyId: 'c4' },
  { id: 't5', name: 'Tým Delta', specialization: 'Sádrokartony', status: 'busy', currentProject: 'p2', members: 6, companyId: 'c5' },
  { id: 't6', name: 'Fasády Novák', specialization: 'Exteriéry', status: 'available', members: 5 },
];

export const mockTasks: Task[] = [
  {
    id: 'tk1',
    title: 'Vylévání stěn - první patro',
    companyId: 'c2',
    zoneId: 'z1',
    description: 'Vylévání stěn - první patro',
    status: 'pending',
    photoUrls: [],
    checkItems: [
      { id: 'ci1', label: 'Příprava bednění', isDone: true },
      { id: 'ci2', label: 'Kontrola výztuže', isDone: true },
      { id: 'ci3', label: 'Vylití betonu', isDone: false },
      { id: 'ci4', label: 'Zhutnění a dokončení', isDone: false },
    ],
  },
  {
    id: 'tk2',
    title: 'Tažení drátů v suterénu',
    companyId: 'c1',
    zoneId: 'z2',
    description: 'Tažení drátů v suterénu',
    status: 'in_progress',
    photoUrls: [],
    checkItems: [
      { id: 'ci5', label: 'Průraz do hlavní šachty B12', isDone: false },
      { id: 'ci6', label: 'Osazení kabelových roštů', isDone: false },
      { id: 'ci7', label: 'Odvoz sutě po instalaci', isDone: true },
      { id: 'ci8', label: 'Tažení silových kabelů 3x16mm', isDone: false },
      { id: 'ci9', label: 'Tažení komunikačních kabelů CAT6', isDone: false },
    ],
  },
  {
    id: 'tk3',
    title: 'Instalace potrubí podlahového topení',
    companyId: 'c3',
    zoneId: 'z3',
    description: 'Instalace potrubí podlahového topení',
    status: 'blocked',
    photoUrls: [],
    checkItems: [
      { id: 'ci10', label: 'Příprava lůžka pro potrubí', isDone: false },
      { id: 'ci11', label: 'Rozvody PE-X potrubí', isDone: false },
      { id: 'ci12', label: 'Tlaková zkouška', isDone: false },
    ],
  },
  {
    id: 'tk4',
    title: 'Příprava armatury',
    companyId: 'c4',
    zoneId: 'z4',
    description: 'Příprava armatury',
    status: 'pending',
    photoUrls: [],
    checkItems: [
      { id: 'ci13', label: 'Přesun armatury na místo', isDone: true },
      { id: 'ci14', label: 'Kontrola dle projektové dokumentace', isDone: false },
    ],
  },
];

export const mockZones: Zone[] = [
  { id: 'z1', projectId: 'p1', name: 'Sektor A (Základovka)', status: 'ready', company: 'Stavbař s.r.o.', companyId: 'c2', deadline: Date.now() + 1000 * 60 * 45, x: 0, y: 0 },
  { id: 'z2', projectId: 'p1', name: 'Sektor B (Suterén)', status: 'waiting', company: 'Elektro Novák', companyId: 'c1', deadline: Date.now() + 1000 * 60 * 120, x: 0, y: 0 },
  { id: 'z3', projectId: 'p1', name: 'Sektor C (Přízemí)', status: 'blocked', company: 'Vodáci a.s.', companyId: 'c3', deadline: Date.now() + 1000 * 60 * 10, x: 0, y: 0 },
  { id: 'z4', projectId: 'p1', name: 'Sektor D (Střecha)', status: 'ready', company: 'Jeřáby CZ', companyId: 'c4', deadline: Date.now() + 1000 * 60 * 200, x: 0, y: 0 },
  { id: 'z5', projectId: 'p2', name: 'Blok A (Přízemí)', status: 'ready', company: 'Tým Delta', companyId: 'c5', deadline: Date.now() + 1000 * 60 * 300, x: 0, y: 0 },
  { id: 'z6', projectId: 'p3', name: 'Hala 1 (Vstup)', status: 'waiting', company: 'Vodáci a.s.', companyId: 'c3', deadline: Date.now() + 1000 * 60 * 60, x: 0, y: 0 },
];