// Système de base de données locale avec localStorage
// Permet de tester l'application sans Supabase configuré

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'super-admin' | 'admin' | 'client';
  phone?: string;
  organization?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Sector {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  participants: string[]; // IDs des utilisateurs (plus générique que "client" et "admins")
  sectorId?: string;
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
  startDate: string;
  deadline: string;
  responsibleId: string; // ID de l'utilisateur responsable
  status: 'pending' | 'on-time' | 'late';
  uploadDate: string | null;
  uploadedAt?: string; // Date d'upload pour le tri
  fileName: string | null;
  fileUrl: string | null;
  // Analyse IA du fichier uploadé
  analysis?: {
    summary: string;
    documentType: 'financial' | 'technical' | 'administrative' | 'other';
    confidence: number;
    keyPoints: string[];
    pageCount?: number;
    wordCount?: number;
  };
  aiAnalysis?: {
    summary: string;
    documentType: 'financial' | 'technical' | 'administrative' | 'other';
    confidence: number;
    keyPoints: string[];
    pageCount?: number;
    wordCount?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'deadline' | 'upload' | 'project' | 'email';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface TrashItem {
  id: string;
  type: 'project' | 'deliverable' | 'user';
  itemId: string;
  itemData: any;
  deletedBy: string;
  deletedAt: string;
  expiresAt: string;
}

// Clés localStorage
const STORAGE_KEYS = {
  USERS: 'luxdev_users',
  PROJECTS: 'luxdev_projects',
  DELIVERABLES: 'luxdev_deliverables',
  SECTORS: 'luxdev_sectors',
  NOTIFICATIONS: 'luxdev_notifications',
  TRASH: 'luxdev_trash',
};

// Utilitaires
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
    throw new Error('Erreur lors de la sauvegarde des données');
  }
}

// Initialisation avec données de démo
function initializeDemoData() {
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  
  if (users.length === 0) {
    const demoUsers: User[] = [
      {
        id: 'user-1',
        name: 'Marie Dubois',
        email: 'superadmin@luxdev.lu',
        role: 'super-admin',
        phone: '+352 123 456 789',
        organization: 'LuxDev',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'user-2',
        name: 'Sophie Martin',
        email: 'admin@luxdev.lu',
        role: 'admin',
        phone: '+352 123 456 790',
        organization: 'LuxDev',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'user-3',
        name: 'Jean Dupont',
        email: 'client@acme-corp.com',
        role: 'client',
        phone: '+352 123 456 791',
        organization: 'Acme Corp',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    
    saveToStorage(STORAGE_KEYS.USERS, demoUsers);
  }

  const sectors = getFromStorage<Sector[]>(STORAGE_KEYS.SECTORS, []);
  if (sectors.length === 0) {
    const demoSectors: Sector[] = [
      {
        id: 'sector-1',
        name: 'Éducation',
        description: 'Projets liés à l\'éducation et la formation',
        color: '#3b82f6',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sector-2',
        name: 'Santé',
        description: 'Projets dans le domaine de la santé',
        color: '#10b981',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sector-3',
        name: 'Infrastructure',
        description: 'Projets d\'infrastructure et développement',
        color: '#f59e0b',
        createdAt: new Date().toISOString(),
      },
    ];
    
    saveToStorage(STORAGE_KEYS.SECTORS, demoSectors);
  }

  const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
  if (projects.length === 0) {
    const demoProjects: Project[] = [
      {
        id: 'proj-1',
        name: 'Programme de formation professionnelle',
        description: 'Développement de programmes de formation pour jeunes professionnels',
        startDate: '2024-01-15',
        endDate: '2026-12-31',
        participants: ['user-2', 'user-3'], // Sophie Martin (admin) et Jean Dupont (client)
        sectorId: 'sector-1',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'proj-2',
        name: 'Amélioration des centres de santé',
        description: 'Rénovation et équipement de centres de santé ruraux',
        startDate: '2024-03-01',
        endDate: '2025-12-31',
        participants: ['user-2', 'user-3'],
        sectorId: 'sector-2',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'proj-3',
        name: 'Construction de routes rurales',
        description: 'Amélioration de l\'accès aux zones rurales par la construction de routes',
        startDate: '2025-01-01',
        endDate: '2027-06-30',
        participants: ['user-2', 'user-3'],
        sectorId: 'sector-3',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    
    saveToStorage(STORAGE_KEYS.PROJECTS, demoProjects);
  }

  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  if (deliverables.length === 0) {
    const demoDeliverables: Deliverable[] = [
      {
        id: 'deliv-1',
        projectId: 'proj-1',
        name: 'Rapport de diagnostic initial',
        description: 'Analyse des besoins en formation',
        format: 'PDF',
        startDate: '2024-01-15',
        deadline: '2024-03-31',
        responsibleId: 'user-2',
        status: 'on-time',
        uploadDate: '2024-03-20',
        fileName: 'rapport_diagnostic_formation.pdf',
        fileUrl: '/mock/file1.pdf',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'deliv-2',
        projectId: 'proj-1',
        name: 'Plan de formation détaillé',
        description: 'Programme complet de formation avec calendrier',
        format: 'PDF',
        startDate: '2024-04-01',
        deadline: '2026-01-25',
        responsibleId: 'user-2',
        status: 'pending',
        uploadDate: null,
        fileName: null,
        fileUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'deliv-3',
        projectId: 'proj-2',
        name: 'Évaluation des infrastructures',
        description: 'État des lieux des centres de santé',
        format: 'Excel',
        startDate: '2024-03-01',
        deadline: '2024-05-15',
        responsibleId: 'user-2',
        status: 'on-time',
        uploadDate: '2024-05-10',
        fileName: 'evaluation_centres_sante.xlsx',
        fileUrl: '/mock/file2.xlsx',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'deliv-4',
        projectId: 'proj-2',
        name: 'Budget prévisionnel équipements',
        description: 'Estimation des coûts pour équipements médicaux',
        format: 'Excel',
        startDate: '2024-05-16',
        deadline: '2026-01-20',
        responsibleId: 'user-3',
        status: 'pending',
        uploadDate: null,
        fileName: null,
        fileUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'deliv-5',
        projectId: 'proj-3',
        name: 'Étude de faisabilité technique',
        description: 'Analyse technique du tracé des routes',
        format: 'PDF',
        startDate: '2025-01-01',
        deadline: '2025-04-30',
        responsibleId: 'user-2',
        status: 'late',
        uploadDate: '2025-05-10',
        fileName: 'etude_faisabilite_routes.pdf',
        fileUrl: '/mock/file3.pdf',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    
    saveToStorage(STORAGE_KEYS.DELIVERABLES, demoDeliverables);
  }
}

// Initialiser au chargement
initializeDemoData();

// ===== API USERS =====

export async function getUsers(): Promise<User[]> {
  await new Promise(resolve => setTimeout(resolve, 300)); // Simuler latence réseau
  return getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
}

export async function getUser(id: string): Promise<User | null> {
  await new Promise(resolve => setTimeout(resolve, 200));
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  return users.find(u => u.id === id) || null;
}

export async function createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  
  // Vérifier si l'email existe déjà
  if (users.some(u => u.email === user.email)) {
    throw new Error('Un utilisateur avec cet email existe déjà');
  }
  
  const newUser: User = {
    ...user,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  saveToStorage(STORAGE_KEYS.USERS, users);
  
  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  const index = users.findIndex(u => u.id === id);
  
  if (index === -1) {
    throw new Error('Utilisateur non trouvé');
  }
  
  // Vérifier si le nouvel email est déjà utilisé
  if (updates.email && updates.email !== users[index].email) {
    if (users.some(u => u.email === updates.email && u.id !== id)) {
      throw new Error('Un utilisateur avec cet email existe déjà');
    }
  }
  
  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  saveToStorage(STORAGE_KEYS.USERS, users);
  
  return users[index];
}

export async function deleteUser(id: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  const filtered = users.filter(u => u.id !== id);
  
  if (filtered.length === users.length) {
    throw new Error('Utilisateur non trouvé');
  }
  
  saveToStorage(STORAGE_KEYS.USERS, filtered);
}

// ===== API SECTORS =====

export async function getSectors(): Promise<Sector[]> {
  await new Promise(resolve => setTimeout(resolve, 200));
  return getFromStorage<Sector[]>(STORAGE_KEYS.SECTORS, []);
}

export async function createSector(sector: Omit<Sector, 'id' | 'createdAt'>): Promise<Sector> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const sectors = getFromStorage<Sector[]>(STORAGE_KEYS.SECTORS, []);
  
  const newSector: Sector = {
    ...sector,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  
  sectors.push(newSector);
  saveToStorage(STORAGE_KEYS.SECTORS, sectors);
  
  return newSector;
}

export async function updateSector(id: string, updates: Partial<Sector>): Promise<Sector> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const sectors = getFromStorage<Sector[]>(STORAGE_KEYS.SECTORS, []);
  const index = sectors.findIndex(s => s.id === id);
  
  if (index === -1) {
    throw new Error('Secteur non trouvé');
  }
  
  sectors[index] = {
    ...sectors[index],
    ...updates,
  };
  
  saveToStorage(STORAGE_KEYS.SECTORS, sectors);
  
  return sectors[index];
}

export async function deleteSector(id: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const sectors = getFromStorage<Sector[]>(STORAGE_KEYS.SECTORS, []);
  const filtered = sectors.filter(s => s.id !== id);
  
  if (filtered.length === sectors.length) {
    throw new Error('Secteur non trouvé');
  }
  
  saveToStorage(STORAGE_KEYS.SECTORS, filtered);
}

// ===== API PROJECTS =====

export async function getProjects(): Promise<Project[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  return getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
}

export async function getProject(id: string): Promise<Project | null> {
  await new Promise(resolve => setTimeout(resolve, 200));
  const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
  return projects.find(p => p.id === id) || null;
}

export async function createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
  await new Promise(resolve => setTimeout(resolve, 400));
  
  const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
  
  const newProject: Project = {
    ...project,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  projects.push(newProject);
  saveToStorage(STORAGE_KEYS.PROJECTS, projects);
  
  // Créer une notification
  await createNotification({
    userId: 'all',
    type: 'project',
    title: 'Nouveau projet créé',
    message: `Le projet "${project.name}" a été créé`,
    priority: 'medium',
  });
  
  return newProject;
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
  const index = projects.findIndex(p => p.id === id);
  
  if (index === -1) {
    throw new Error('Projet non trouvé');
  }
  
  projects[index] = {
    ...projects[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  saveToStorage(STORAGE_KEYS.PROJECTS, projects);
  
  return projects[index];
}

export async function deleteProject(id: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
  const filtered = projects.filter(p => p.id !== id);
  
  if (filtered.length === projects.length) {
    throw new Error('Projet non trouvé');
  }
  
  saveToStorage(STORAGE_KEYS.PROJECTS, filtered);
  
  // Supprimer aussi les livrables associés
  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  const filteredDeliverables = deliverables.filter(d => d.projectId !== id);
  saveToStorage(STORAGE_KEYS.DELIVERABLES, filteredDeliverables);
}

// ===== API DELIVERABLES =====

export async function getDeliverables(projectId?: string): Promise<Deliverable[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  
  if (projectId) {
    return deliverables.filter(d => d.projectId === projectId);
  }
  
  return deliverables;
}

export async function getAllDeliverables(): Promise<Deliverable[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  return getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
}

export async function createDeliverable(
  deliverable: Omit<Deliverable, 'id' | 'createdAt' | 'updatedAt' | 'uploadDate' | 'fileName' | 'fileUrl' | 'status'>
): Promise<Deliverable> {
  await new Promise(resolve => setTimeout(resolve, 400));
  
  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  
  const newDeliverable: Deliverable = {
    ...deliverable,
    id: generateId(),
    status: 'pending',
    uploadDate: null,
    fileName: null,
    fileUrl: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  deliverables.push(newDeliverable);
  saveToStorage(STORAGE_KEYS.DELIVERABLES, deliverables);
  
  // Créer une notification
  await createNotification({
    userId: deliverable.responsibleId,
    type: 'project',
    title: 'Nouveau livrable assigné',
    message: `Le livrable "${deliverable.name}" vous a été assigné`,
    priority: 'medium',
  });
  
  return newDeliverable;
}

export async function updateDeliverable(id: string, updates: Partial<Deliverable>): Promise<Deliverable> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  const index = deliverables.findIndex(d => d.id === id);
  
  if (index === -1) {
    throw new Error('Livrable non trouvé');
  }
  
  deliverables[index] = {
    ...deliverables[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  saveToStorage(STORAGE_KEYS.DELIVERABLES, deliverables);
  
  return deliverables[index];
}

export async function deleteDeliverable(id: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  const filtered = deliverables.filter(d => d.id !== id);
  
  if (filtered.length === deliverables.length) {
    throw new Error('Livrable non trouvé');
  }
  
  saveToStorage(STORAGE_KEYS.DELIVERABLES, filtered);
}

export async function uploadDeliverableFile(
  id: string,
  fileName: string,
  fileUrl: string,
  aiAnalysis?: {
    summary: string;
    documentType: 'financial' | 'technical' | 'administrative' | 'other';
    confidence: number;
    keyPoints: string[];
    pageCount?: number;
    wordCount?: number;
  }
): Promise<Deliverable> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
  const index = deliverables.findIndex(d => d.id === id);
  
  if (index === -1) {
    throw new Error('Livrable non trouvé');
  }
  
  const uploadDate = new Date().toISOString();
  const deadline = new Date(deliverables[index].deadline);
  const isLate = new Date(uploadDate) > deadline;
  
  deliverables[index] = {
    ...deliverables[index],
    fileName,
    fileUrl,
    uploadDate,
    uploadedAt: uploadDate, // Ajouter uploadedAt pour le tri
    status: isLate ? 'late' : 'on-time',
    aiAnalysis,  // Stocker l'analyse IA
    updatedAt: uploadDate,
  };
  
  saveToStorage(STORAGE_KEYS.DELIVERABLES, deliverables);
  
  // Créer une notification
  await createNotification({
    userId: deliverables[index].responsibleId,
    type: 'upload',
    title: isLate ? 'Fichier uploadé en retard' : 'Fichier uploadé à temps',
    message: `Le fichier "${fileName}" a été uploadé pour le livrable "${deliverables[index].name}"`,
    priority: isLate ? 'high' : 'medium',
  });
  
  return deliverables[index];
}

// ===== API NOTIFICATIONS =====

export async function getNotifications(userId?: string): Promise<Notification[]> {
  await new Promise(resolve => setTimeout(resolve, 200));
  const notifications = getFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  
  if (userId) {
    return notifications.filter(n => n.userId === userId || n.userId === 'all');
  }
  
  return notifications;
}

export async function createNotification(
  notification: Omit<Notification, 'id' | 'timestamp' | 'read'>
): Promise<Notification> {
  const notifications = getFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  
  const newNotification: Notification = {
    ...notification,
    id: generateId(),
    timestamp: new Date().toISOString(),
    read: false,
  };
  
  notifications.unshift(newNotification); // Ajouter au début
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  
  return newNotification;
}

export async function markNotificationAsRead(id: string): Promise<void> {
  const notifications = getFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  const index = notifications.findIndex(n => n.id === id);
  
  if (index !== -1) {
    notifications[index].read = true;
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }
}

export async function markAllNotificationsAsRead(userId?: string): Promise<void> {
  const notifications = getFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  
  notifications.forEach(n => {
    if (!userId || n.userId === userId || n.userId === 'all') {
      n.read = true;
    }
  });
  
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export async function deleteNotification(id: string): Promise<void> {
  const notifications = getFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  const filtered = notifications.filter(n => n.id !== id);
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, filtered);
}

export async function clearAllNotifications(userId?: string): Promise<void> {
  const notifications = getFromStorage<Notification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  
  const filtered = userId
    ? notifications.filter(n => n.userId !== userId && n.userId !== 'all')
    : [];
  
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, filtered);
}

// ===== API TRASH (CORBEILLE) =====

export async function getTrashItems(): Promise<TrashItem[]> {
  await new Promise(resolve => setTimeout(resolve, 200));
  const items = getFromStorage<TrashItem[]>(STORAGE_KEYS.TRASH, []);
  
  // Supprimer automatiquement les éléments expirés
  const now = new Date();
  const validItems = items.filter(item => new Date(item.expiresAt) > now);
  
  if (validItems.length !== items.length) {
    saveToStorage(STORAGE_KEYS.TRASH, validItems);
  }
  
  return validItems;
}

export async function moveToTrash(
  type: 'project' | 'deliverable' | 'user',
  itemId: string,
  deletedBy: string
): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  let itemData: any;
  
  // Récupérer les données de l'élément
  switch (type) {
    case 'project':
      const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
      itemData = projects.find(p => p.id === itemId);
      if (!itemData) throw new Error('Projet non trouvé');
      // Supprimer des projets actifs
      saveToStorage(STORAGE_KEYS.PROJECTS, projects.filter(p => p.id !== itemId));
      break;
      
    case 'deliverable':
      const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
      itemData = deliverables.find(d => d.id === itemId);
      if (!itemData) throw new Error('Livrable non trouvé');
      // Supprimer des livrables actifs
      saveToStorage(STORAGE_KEYS.DELIVERABLES, deliverables.filter(d => d.id !== itemId));
      break;
      
    case 'user':
      const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
      itemData = users.find(u => u.id === itemId);
      if (!itemData) throw new Error('Utilisateur non trouvé');
      // Supprimer des utilisateurs actifs
      saveToStorage(STORAGE_KEYS.USERS, users.filter(u => u.id !== itemId));
      break;
  }
  
  // Créer l'élément de corbeille (expire dans 30 jours)
  const trashItems = getFromStorage<TrashItem[]>(STORAGE_KEYS.TRASH, []);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  
  const trashItem: TrashItem = {
    id: generateId(),
    type,
    itemId,
    itemData,
    deletedBy,
    deletedAt: new Date().toISOString(),
    expiresAt: expiresAt.toISOString(),
  };
  
  trashItems.push(trashItem);
  saveToStorage(STORAGE_KEYS.TRASH, trashItems);
  
  // Créer une notification
  await createNotification({
    userId: deletedBy,
    type: 'project',
    title: 'Élément déplacé vers la corbeille',
    message: `L'élément a été déplacé vers la corbeille et sera supprimé définitivement dans 30 jours`,
    priority: 'low',
  });
}

export async function restoreFromTrash(trashItemId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const trashItems = getFromStorage<TrashItem[]>(STORAGE_KEYS.TRASH, []);
  const item = trashItems.find(t => t.id === trashItemId);
  
  if (!item) {
    throw new Error('Élément non trouvé dans la corbeille');
  }
  
  // Restaurer l'élément
  switch (item.type) {
    case 'project':
      const projects = getFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
      projects.push(item.itemData);
      saveToStorage(STORAGE_KEYS.PROJECTS, projects);
      break;
      
    case 'deliverable':
      const deliverables = getFromStorage<Deliverable[]>(STORAGE_KEYS.DELIVERABLES, []);
      deliverables.push(item.itemData);
      saveToStorage(STORAGE_KEYS.DELIVERABLES, deliverables);
      break;
      
    case 'user':
      const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
      users.push(item.itemData);
      saveToStorage(STORAGE_KEYS.USERS, users);
      break;
  }
  
  // Supprimer de la corbeille
  const filtered = trashItems.filter(t => t.id !== trashItemId);
  saveToStorage(STORAGE_KEYS.TRASH, filtered);
  
  // Créer une notification
  await createNotification({
    userId: item.deletedBy,
    type: 'project',
    title: 'Élément restauré',
    message: `L'élément a été restauré avec succès`,
    priority: 'medium',
  });
}

export async function permanentlyDeleteFromTrash(trashItemId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const trashItems = getFromStorage<TrashItem[]>(STORAGE_KEYS.TRASH, []);
  const filtered = trashItems.filter(t => t.id !== trashItemId);
  
  if (filtered.length === trashItems.length) {
    throw new Error('Élément non trouvé dans la corbeille');
  }
  
  saveToStorage(STORAGE_KEYS.TRASH, filtered);
}

export async function emptyTrash(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 300));
  saveToStorage(STORAGE_KEYS.TRASH, []);
}