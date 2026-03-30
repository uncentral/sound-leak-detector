import AsyncStorage from '@react-native-async-storage/async-storage';
import { Project } from '../types';

const PROJECTS_KEY = 'sound_leak_projects';

export async function getProjects(): Promise<Project[]> {
  const raw = await AsyncStorage.getItem(PROJECTS_KEY);
  if (!raw) return [];
  return JSON.parse(raw) as Project[];
}

export async function getProject(id: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((p) => p.id === id) ?? null;
}

export async function saveProject(project: Project): Promise<void> {
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.id === project.id);
  if (index >= 0) {
    projects[index] = { ...project, updatedAt: new Date().toISOString() };
  } else {
    projects.push(project);
  }
  await AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export async function deleteProject(id: string): Promise<void> {
  const projects = await getProjects();
  const filtered = projects.filter((p) => p.id !== id);
  await AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(filtered));
}

export function createProject(name: string): Project {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    photoUri: null,
    videoUri: null,
    calibrationPoints: [],
    readings: [],
    heatMap: null,
    status: 'photo',
  };
}
