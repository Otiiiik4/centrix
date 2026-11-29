import { Zone, Team } from './mockData';

// ─────────────────────────────────────────────────
//  CONFLICT TYPES
// ─────────────────────────────────────────────────

export type ConflictSeverity = 'warning' | 'critical';

export interface ZoneConflict {
  zoneId: string;
  zoneName: string;
  severity: ConflictSeverity;
  reason: string;
  teamsInvolved: string[]; // team ids
  companiesInvolved: string[]; // company names
}

// ─────────────────────────────────────────────────
//  INCOMPATIBLE WORK PAIRS
// Groups of specializations that CANNOT safely coexist in the same zone
// ─────────────────────────────────────────────────

const INCOMPATIBLE_PAIRS: [string[], string[]][] = [
  // Wet work vs electrical
  [['Betonáž', 'Vodoinstalace', 'Základy'], ['Elektroinstalace', 'Sádrokartony']],
  // Heavy machinery vs any ground work
  [['Těžká technika'], ['Betonáž', 'Vodoinstalace', 'Základy', 'Elektroinstalace']],
  // Exterior vs interior finishing
  [['Exteriéry', 'Exteriéry & Fasády'], ['Sádrokartony', 'Elektroinstalace']],
];

function isIncompatible(specA: string, specB: string): boolean {
  for (const [groupA, groupB] of INCOMPATIBLE_PAIRS) {
    const aInA = groupA.some(s => specA.includes(s));
    const bInB = groupB.some(s => specB.includes(s));
    const aInB = groupB.some(s => specA.includes(s));
    const bInA = groupA.some(s => specB.includes(s));
    if ((aInA && bInB) || (aInB && bInA)) return true;
  }
  return false;
}

// ─────────────────────────────────────────────────
//  MAIN DETECTION FUNCTION
// ─────────────────────────────────────────────────

export function detectConflicts(zones: Zone[], teams: Team[]): ZoneConflict[] {
  const conflicts: ZoneConflict[] = [];

  for (const zone of zones) {
    // All teams assigned to this zone
    const teamsInZone = teams.filter(
      t => t.assignedZoneId === zone.id && t.status === 'busy'
    );

    if (teamsInZone.length < 2) continue;

    // Check each pair of teams for incompatibility
    const conflictingPairs: Array<[Team, Team]> = [];
    for (let i = 0; i < teamsInZone.length; i++) {
      for (let j = i + 1; j < teamsInZone.length; j++) {
        const a = teamsInZone[i];
        const b = teamsInZone[j];
        if (isIncompatible(a.specialization, b.specialization)) {
          conflictingPairs.push([a, b]);
        }
      }
    }

    // Multiple companies in same zone → at least a warning
    const companiesInZone = [...new Set(teamsInZone.map(t => t.companyId).filter(Boolean))];
    const companyNames = [...new Set(teamsInZone.map(t => t.name.split('(')[0].trim()))];

    if (conflictingPairs.length > 0) {
      // Incompatible work → CRITICAL
      const involvedNames = conflictingPairs.flatMap(([a, b]) => [a.name, b.name]);
      conflicts.push({
        zoneId: zone.id,
        zoneName: zone.name,
        severity: 'critical',
        reason: `Neslučitelné práce: ${conflictingPairs
          .map(([a, b]) => `${a.specialization} + ${b.specialization}`)
          .join(', ')}`,
        teamsInvolved: [...new Set(conflictingPairs.flatMap(([a, b]) => [a.id, b.id]))],
        companiesInvolved: [...new Set(involvedNames)],
      });
    } else if (companiesInZone.length > 1) {
      // Multiple companies but compatible → WARNING
      conflicts.push({
        zoneId: zone.id,
        zoneName: zone.name,
        severity: 'warning',
        reason: `Více firem ve stejné zóně (${teamsInZone.length} týmů) — nutná koordinace`,
        teamsInvolved: teamsInZone.map(t => t.id),
        companiesInvolved: companyNames,
      });
    }
  }

  return conflicts;
}

// ─────────────────────────────────────────────────
//  WOULD-BE CONFLICT CHECKER (for DnD preview)
//  Returns a conflict if dropping teamId into zoneId would cause one
// ─────────────────────────────────────────────────

export function checkDropConflict(
  draggedTeamId: string,
  targetZoneId: string,
  zones: Zone[],
  teams: Team[]
): ZoneConflict | null {
  const draggedTeam = teams.find(t => t.id === draggedTeamId);
  if (!draggedTeam) return null;

  const existingTeamsInZone = teams.filter(
    t => t.assignedZoneId === targetZoneId && t.id !== draggedTeamId && t.status === 'busy'
  );

  for (const existing of existingTeamsInZone) {
    if (isIncompatible(draggedTeam.specialization, existing.specialization)) {
      const zone = zones.find(z => z.id === targetZoneId);
      return {
        zoneId: targetZoneId,
        zoneName: zone?.name ?? targetZoneId,
        severity: 'critical',
        reason: `${draggedTeam.specialization} není slučitelné s ${existing.specialization} (${existing.name})`,
        teamsInvolved: [draggedTeamId, existing.id],
        companiesInvolved: [draggedTeam.name, existing.name],
      };
    }
  }

  // Compatible but multiple companies = warning
  if (existingTeamsInZone.length > 0) {
    const zone = zones.find(z => z.id === targetZoneId);
    const diffCompany = existingTeamsInZone.some(t => t.companyId !== draggedTeam.companyId);
    if (diffCompany) {
      return {
        zoneId: targetZoneId,
        zoneName: zone?.name ?? targetZoneId,
        severity: 'warning',
        reason: `Zóna je již obsazena jiným týmem — ověřte koordinaci`,
        teamsInvolved: [draggedTeamId, ...existingTeamsInZone.map(t => t.id)],
        companiesInvolved: [draggedTeam.name, ...existingTeamsInZone.map(t => t.name)],
      };
    }
  }

  return null;
}
