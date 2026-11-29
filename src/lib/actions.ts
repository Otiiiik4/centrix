'use server';

import { prisma } from './db';
import { revalidatePath } from 'next/cache';
import { 
  UserRole, 
  ProjectStatus, 
  ZoneStatus, 
  TeamStatus, 
  TaskStatus 
} from '@prisma/client';

// ─────────────────────────────────────────────────
//  AUTHENTICATION ACTIONS
// ─────────────────────────────────────────────────

export async function loginOwner(email: string, pass: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.password !== pass) {
      return { success: false, error: 'Invalid credentials' };
    }

    return { success: true, user: { id: user.id, email: user.email, role: user.role } };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'Database connection failed' };
  }
}

export async function registerOwner(data: { email: string, pass: string }) {
  try {
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: data.pass,
        role: UserRole.OWNER,
      }
    });
    revalidatePath('/admin');
    return { success: true, user };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: 'User already exists or DB failed' };
  }
}

export async function getOwners() {
  return await prisma.user.findMany({
    where: { role: UserRole.OWNER },
    orderBy: { createdAt: 'desc' }
  });
}

export async function verifyCompanyAccess(pin: string) {
  return await prisma.company.findUnique({
    where: { pin },
    include: {
      teams: true,
      zones: true,
    }
  });
}

// ─────────────────────────────────────────────────
//  PROJECT ACTIONS
// ─────────────────────────────────────────────────

export async function getProjects() {
  return await prisma.project.findMany({
    include: {
      zones: true,
      owner: true,
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function createProject(data: { name: string, location: string, ownerId: string }) {
  const project = await prisma.project.create({
    data: {
      name: data.name,
      location: data.location,
      ownerId: data.ownerId,
      status: ProjectStatus.NORMAL,
      progress: 0,
    }
  });
  revalidatePath('/owner');
  return project;
}

export async function deleteProject(projectId: string) {
  await prisma.project.delete({
    where: { id: projectId }
  });
  revalidatePath('/owner');
}

// ─────────────────────────────────────────────────
//  ZONE ACTIONS
// ─────────────────────────────────────────────────

export async function updateZoneStatus(zoneId: string, status: ZoneStatus) {
  const zone = await prisma.zone.update({
    where: { id: zoneId },
    data: { status }
  });
  revalidatePath('/owner');
  return zone;
}

export async function createZone(data: { name: string, projectId: string, x: number, y: number, companyId?: string }) {
  const zone = await prisma.zone.create({
    data: {
      name: data.name,
      projectId: data.projectId,
      x: data.x,
      y: data.y,
      companyId: data.companyId,
      status: ZoneStatus.READY,
    }
  });
  revalidatePath('/owner');
  return zone;
}

// ─────────────────────────────────────────────────
//  COMPANY / COORDINATOR ACTIONS
// ─────────────────────────────────────────────────

export async function createCompany(data: { name: string, specialization: string, projectId?: string }) {
  // Generate unique 6-digit PIN
  let pin = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Basic collision check for PIN (ensure unique)
  const existing = await prisma.company.findUnique({ where: { pin } });
  if (existing) pin = Math.floor(100000 + Math.random() * 900000).toString();

  const company = await prisma.company.create({
    data: {
      name: data.name,
      specialization: data.specialization,
      pin: pin,
    }
  });
  
  revalidatePath('/admin');
  revalidatePath('/owner');
  return { success: true, company };
}

// ─────────────────────────────────────────────────
//  TEAM ACTIONS
// ─────────────────────────────────────────────────

export async function addTeamToCompany(companyId: string, name: string, specialization: string) {
  const team = await prisma.team.create({
    data: {
      name,
      specialization,
      status: TeamStatus.AVAILABLE,
      companyId,
      members: 0
    }
  });
  revalidatePath('/owner');
  revalidatePath('/coordinator');
  return team;
}

export async function getTeamsByCompany(companyId: string) {
  return await prisma.team.findMany({
    where: { companyId }
  });
}

export async function getTasksByZone(zoneId: string) {
  return await prisma.task.findMany({
    where: { zoneId },
    include: { checkItems: true }
  });
}

export async function createTask(data: { title: string, zoneId: string, companyId?: string }) {
  const task = await prisma.task.create({
    data: {
      title: data.title,
      status: TaskStatus.PENDING,
      zoneId: data.zoneId,
      companyId: data.companyId,
      description: '',
      photoUrls: [],
    }
  });
  revalidatePath('/owner');
  revalidatePath('/coordinator');
  return task;
}

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status }
  });
  revalidatePath('/owner');
  revalidatePath('/coordinator');
  revalidatePath('/worker');
  return task;
}

export async function toggleCheckItem(itemId: string, isDone: boolean) {
  const item = await prisma.checkItem.update({
    where: { id: itemId },
    data: { isDone }
  });
  revalidatePath('/worker');
  revalidatePath('/coordinator');
  return item;
}

export async function getZoneDetails(zoneId: string) {
  return await prisma.zone.findUnique({
    where: { id: zoneId },
    include: { project: true }
  });
}

// ─────────────────────────────────────────────────
//  ACTIVITY LOG ACTIONS
// ─────────────────────────────────────────────────

export async function getActivities(projectId?: string) {
  return await prisma.activity.findMany({
    where: projectId ? { projectId } : {},
    orderBy: { timestamp: 'desc' },
    take: 50
  });
}

export async function logActivityToDB(projectId: string, title: string, description?: string, severity: string = 'normal') {
  return await prisma.activity.create({
    data: {
      projectId,
      title,
      description,
      severity,
      type: 'manual'
    }
  });
}
