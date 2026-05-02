export interface Project {
  id: string;
  name: string;
  createdAt: string;
  items: GenerationItem[];
}

export interface GenerationItem {
  id: string;
  url: string;
  prompt: string;
  preset: string;
  type: 'image' | 'video';
  createdAt: string;
  seed: number;
}

const STORAGE_KEY = 'ai-studio-projects';

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveProject(project: Project) {
  const projects = getProjects();
  const existing = projects.findIndex(p => p.id === project.id);
  if (existing >= 0) {
    projects[existing] = project;
  } else {
    projects.push(project);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export function createProject(name: string): Project {
  const project: Project = {
    id: Date.now().toString(),
    name,
    createdAt: new Date().toISOString(),
    items: [],
  };
  saveProject(project);
  return project;
}

export function addToProject(projectId: string, item: GenerationItem) {
  const projects = getProjects();
  const project = projects.find(p => p.id === projectId);
  if (project) {
    project.items.unshift(item);
    saveProject(project);
  }
}
