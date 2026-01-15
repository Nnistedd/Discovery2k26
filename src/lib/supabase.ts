import { createClient } from '@supabase/supabase-js';

// Configuration Supabase - À remplacer avec vos vraies valeurs
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'super-admin' | 'admin' | 'client';
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  admins: string[];
  client: string;
  status: 'active' | 'completed' | 'on-hold';
  createdAt: string;
  updatedAt: string;
}

export interface Deliverable {
  id: string;
  projectId: string;
  name: string;
  description: string;
  format: string;
  deadline: string;
  admin: string;
  status: 'pending' | 'on-time' | 'late';
  uploadDate: string | null;
  fileName: string | null;
  fileUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

// URL de l'Edge Function
const EDGE_FUNCTION_URL = `${supabaseUrl}/functions/v1/make-server-0c4d9d15`;

// Helper pour faire des appels à l'Edge Function
async function callEdgeFunction(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${EDGE_FUNCTION_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${supabaseAnonKey}`,
      ...options.headers,
    },
  });

  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'An error occurred');
  }
  
  return data.data;
}

// ===== API PROJETS =====

export async function getProjects(): Promise<Project[]> {
  return callEdgeFunction('/projects');
}

export async function getProject(id: string): Promise<Project> {
  return callEdgeFunction(`/projects/${id}`);
}

export async function createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
  return callEdgeFunction('/projects', {
    method: 'POST',
    body: JSON.stringify(project),
  });
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
  return callEdgeFunction(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteProject(id: string): Promise<void> {
  await callEdgeFunction(`/projects/${id}`, {
    method: 'DELETE',
  });
}

// ===== API DELIVERABLES =====

export async function getDeliverables(projectId: string): Promise<Deliverable[]> {
  return callEdgeFunction(`/projects/${projectId}/deliverables`);
}

export async function createDeliverable(
  projectId: string, 
  deliverable: Omit<Deliverable, 'id' | 'projectId' | 'createdAt' | 'updatedAt' | 'uploadDate' | 'fileName' | 'fileUrl'> & {
    clientEmail: string;
    projectName: string;
  }
): Promise<Deliverable> {
  return callEdgeFunction(`/projects/${projectId}/deliverables`, {
    method: 'POST',
    body: JSON.stringify(deliverable),
  });
}

export async function updateDeliverable(id: string, updates: Partial<Deliverable>): Promise<Deliverable> {
  return callEdgeFunction(`/deliverables/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteDeliverable(id: string): Promise<void> {
  await callEdgeFunction(`/deliverables/${id}`, {
    method: 'DELETE',
  });
}

export async function uploadDeliverableFile(
  id: string,
  fileName: string,
  fileUrl: string,
  userEmail: string,
  projectName: string
): Promise<Deliverable> {
  return callEdgeFunction(`/deliverables/${id}/upload`, {
    method: 'POST',
    body: JSON.stringify({ fileName, fileUrl, userEmail, projectName }),
  });
}

// ===== API USERS =====

export async function getUsers(): Promise<User[]> {
  return callEdgeFunction('/users');
}

export async function createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'> & { password: string }): Promise<User> {
  return callEdgeFunction('/users', {
    method: 'POST',
    body: JSON.stringify(user),
  });
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  return callEdgeFunction(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteUser(id: string): Promise<void> {
  await callEdgeFunction(`/users/${id}`, {
    method: 'DELETE',
  });
}

// ===== API AUTH =====

export async function login(email: string, password: string): Promise<User> {
  return callEdgeFunction('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// ===== API CHATBOT =====

export async function sendChatMessage(
  message: string,
  conversationHistory?: Array<{ role: string; content: string }>
): Promise<{ response: string; usingFallback: boolean }> {
  return callEdgeFunction('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, conversationHistory }),
  });
}
