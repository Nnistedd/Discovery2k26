// Service de synchronisation en temps réel
// Gère la synchronisation des données entre les différentes parties de l'application

type SyncEvent = 
  | 'project-created' 
  | 'project-updated' 
  | 'project-deleted'
  | 'deliverable-created'
  | 'deliverable-updated'
  | 'deliverable-deleted'
  | 'deliverable-uploaded'
  | 'user-created'
  | 'user-updated'
  | 'user-deleted'
  | 'notification-created'
  | 'notification-read'
  | 'notification-deleted';

type SyncCallback = (data?: any) => void;

class SyncService {
  private listeners: Map<SyncEvent, Set<SyncCallback>> = new Map();
  private syncInterval: number | null = null;
  private lastSyncTimestamp: number = Date.now();

  /**
   * S'abonne à un événement de synchronisation
   */
  subscribe(event: SyncEvent, callback: SyncCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    this.listeners.get(event)!.add(callback);
    
    // Retourner une fonction de désabonnement
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  /**
   * Émet un événement de synchronisation
   */
  emit(event: SyncEvent, data?: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Erreur lors de l'exécution du callback pour ${event}:`, error);
        }
      });
    }
    
    this.lastSyncTimestamp = Date.now();
  }

  /**
   * Active la synchronisation automatique périodique
   */
  startAutoSync(intervalMs: number = 30000): void {
    if (this.syncInterval) {
      this.stopAutoSync();
    }
    
    this.syncInterval = window.setInterval(() => {
      this.emit('notification-created'); // Rafraîchir les notifications
    }, intervalMs);
    
    console.log(`🔄 Synchronisation automatique activée (${intervalMs}ms)`);
  }

  /**
   * Désactive la synchronisation automatique
   */
  stopAutoSync(): void {
    if (this.syncInterval) {
      window.clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log('🔄 Synchronisation automatique désactivée');
    }
  }

  /**
   * Force une synchronisation manuelle
   */
  forceSync(): void {
    console.log('🔄 Synchronisation forcée');
    this.emit('notification-created');
  }

  /**
   * Obtient le timestamp de la dernière synchronisation
   */
  getLastSyncTimestamp(): number {
    return this.lastSyncTimestamp;
  }

  /**
   * Obtient le temps écoulé depuis la dernière synchronisation
   */
  getTimeSinceLastSync(): number {
    return Date.now() - this.lastSyncTimestamp;
  }

  /**
   * Nettoie tous les abonnements
   */
  cleanup(): void {
    this.stopAutoSync();
    this.listeners.clear();
  }
}

// Instance singleton
export const syncService = new SyncService();

/**
 * Hook React personnalisé pour s'abonner aux événements de sync
 */
export function useSync(event: SyncEvent, callback: SyncCallback): void {
  if (typeof window === 'undefined') return;

  // S'abonner à l'événement au montage
  const unsubscribe = syncService.subscribe(event, callback);

  // Se désabonner au démontage
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', unsubscribe);
  }
}

/**
 * Émetteurs d'événements spécifiques
 */
export const syncEmitters = {
  // Projets
  projectCreated: (projectId: string) => 
    syncService.emit('project-created', { projectId }),
  
  projectUpdated: (projectId: string) => 
    syncService.emit('project-updated', { projectId }),
  
  projectDeleted: (projectId: string) => 
    syncService.emit('project-deleted', { projectId }),

  // Livrables
  deliverableCreated: (deliverableId: string, projectId: string) => 
    syncService.emit('deliverable-created', { deliverableId, projectId }),
  
  deliverableUpdated: (deliverableId: string, projectId: string) => 
    syncService.emit('deliverable-updated', { deliverableId, projectId }),
  
  deliverableDeleted: (deliverableId: string, projectId: string) => 
    syncService.emit('deliverable-deleted', { deliverableId, projectId }),
  
  deliverableUploaded: (deliverableId: string, projectId: string, fileName: string) => 
    syncService.emit('deliverable-uploaded', { deliverableId, projectId, fileName }),

  // Utilisateurs
  userCreated: (userId: string) => 
    syncService.emit('user-created', { userId }),
  
  userUpdated: (userId: string) => 
    syncService.emit('user-updated', { userId }),
  
  userDeleted: (userId: string) => 
    syncService.emit('user-deleted', { userId }),

  // Notifications
  notificationCreated: (notificationId: string) => 
    syncService.emit('notification-created', { notificationId }),
  
  notificationRead: (notificationId: string) => 
    syncService.emit('notification-read', { notificationId }),
  
  notificationDeleted: (notificationId: string) => 
    syncService.emit('notification-deleted', { notificationId }),
};

/**
 * Active la synchronisation automatique au démarrage de l'application
 */
export function initializeSync(): void {
  if (typeof window === 'undefined') return;

  // Démarrer la synchronisation automatique toutes les 30 secondes
  syncService.startAutoSync(30000);

  // Forcer une synchronisation lors du focus de la fenêtre
  window.addEventListener('focus', () => {
    // Si plus de 5 minutes sans sync, forcer une synchronisation
    if (syncService.getTimeSinceLastSync() > 5 * 60 * 1000) {
      syncService.forceSync();
    }
  });

  // Nettoyer lors du déchargement
  window.addEventListener('beforeunload', () => {
    syncService.cleanup();
  });

  console.log('✅ Service de synchronisation initialisé');
}

/**
 * Gestionnaire d'événements en temps réel avec debounce
 */
export function createDebouncedSync(
  callback: () => void,
  delay: number = 500
): () => void {
  let timeoutId: number | null = null;

  return () => {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }

    timeoutId = window.setTimeout(() => {
      callback();
      timeoutId = null;
    }, delay);
  };
}

/**
 * Créer un observable pour les changements de données
 */
export class DataObservable<T> {
  private data: T;
  private listeners: Set<(data: T) => void> = new Set();

  constructor(initialData: T) {
    this.data = initialData;
  }

  /**
   * Obtenir les données actuelles
   */
  get(): T {
    return this.data;
  }

  /**
   * Mettre à jour les données et notifier les observateurs
   */
  set(newData: T): void {
    this.data = newData;
    this.notify();
  }

  /**
   * S'abonner aux changements
   */
  subscribe(listener: (data: T) => void): () => void {
    this.listeners.add(listener);
    
    // Retourner la fonction de désabonnement
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notifier tous les observateurs
   */
  private notify(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.data);
      } catch (error) {
        console.error('Erreur lors de la notification:', error);
      }
    });
  }

  /**
   * Nettoyer tous les abonnements
   */
  cleanup(): void {
    this.listeners.clear();
  }
}

/**
 * Cache avec invalidation automatique
 */
export class CachedData<T> {
  private data: T | null = null;
  private timestamp: number = 0;
  private ttl: number; // Time to live en millisecondes

  constructor(ttl: number = 60000) {
    this.ttl = ttl;
  }

  /**
   * Définir les données dans le cache
   */
  set(data: T): void {
    this.data = data;
    this.timestamp = Date.now();
  }

  /**
   * Obtenir les données du cache si elles sont encore valides
   */
  get(): T | null {
    if (!this.data) return null;
    
    const age = Date.now() - this.timestamp;
    if (age > this.ttl) {
      this.clear();
      return null;
    }
    
    return this.data;
  }

  /**
   * Vérifier si le cache est valide
   */
  isValid(): boolean {
    return this.get() !== null;
  }

  /**
   * Vider le cache
   */
  clear(): void {
    this.data = null;
    this.timestamp = 0;
  }

  /**
   * Obtenir le temps restant avant expiration (en ms)
   */
  getRemainingTime(): number {
    if (!this.data) return 0;
    
    const age = Date.now() - this.timestamp;
    const remaining = this.ttl - age;
    
    return Math.max(0, remaining);
  }
}

/**
 * Gestionnaire de file d'attente pour les actions
 */
export class ActionQueue {
  private queue: Array<() => Promise<void>> = [];
  private isProcessing = false;

  /**
   * Ajouter une action à la file
   */
  enqueue(action: () => Promise<void>): void {
    this.queue.push(action);
    this.process();
  }

  /**
   * Traiter la file d'attente
   */
  private async process(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.queue.length > 0) {
      const action = this.queue.shift();
      if (action) {
        try {
          await action();
        } catch (error) {
          console.error('Erreur lors de l\'exécution de l\'action:', error);
        }
      }
    }

    this.isProcessing = false;
  }

  /**
   * Vider la file d'attente
   */
  clear(): void {
    this.queue = [];
  }

  /**
   * Obtenir la taille de la file
   */
  size(): number {
    return this.queue.length;
  }
}

// Initialiser automatiquement si dans un environnement navigateur
if (typeof window !== 'undefined') {
  initializeSync();
}
