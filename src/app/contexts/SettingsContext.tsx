// Contexte global pour les paramètres utilisateur
// Gère la langue, le thème (dark/light), et les préférences de notifications

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface UserSettings {
  language: 'fr' | 'en' | 'de' | 'es';
  theme: 'light' | 'dark' | 'auto';
  backgroundColor: string; // Couleur du background uniquement
  
  // Personnalisation des couleurs thématiques
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  
  // Préférences visuelles
  fontSize: 'small' | 'medium' | 'large';
  reducedMotion: boolean;
  compactMode: boolean;
  
  // Assistant IA et notifications
  aiAssistant: boolean;
  soundNotifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  deadlineReminders: boolean;
  projectUpdates: boolean;
  uploadConfirmations: boolean;
  
  // Volume du son
  notificationVolume: number; // 0 à 1
}

interface SettingsContextType {
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  resetSettings: () => void;
}

const defaultSettings: UserSettings = {
  language: 'fr',
  theme: 'light',
  backgroundColor: '#F8F9FA', // LuxTrack institutional background
  primaryColor: '#007bff',
  secondaryColor: '#6c757d',
  accentColor: '#28a745',
  fontSize: 'medium',
  reducedMotion: false,
  compactMode: false,
  aiAssistant: true,
  soundNotifications: true,
  emailNotifications: true,
  pushNotifications: true,
  deadlineReminders: true,
  projectUpdates: true,
  uploadConfirmations: true,
  notificationVolume: 0.5,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isInitialized, setIsInitialized] = useState(false);

  // Charger les paramètres depuis localStorage au montage
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('luxtrack_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        const merged = { ...defaultSettings, ...parsed };
        setSettings(merged);
        // Appliquer immédiatement les paramètres chargés
        applyTheme(merged.theme);
        applyLanguage(merged.language);
        applyBackgroundColor(merged.backgroundColor);
      } else {
        // Appliquer les paramètres par défaut au premier chargement
        applyTheme(defaultSettings.theme);
        applyLanguage(defaultSettings.language);
        applyBackgroundColor(defaultSettings.backgroundColor);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des paramètres:', error);
      // Appliquer les paramètres par défaut en cas d'erreur
      applyTheme(defaultSettings.theme);
      applyLanguage(defaultSettings.language);
      applyBackgroundColor(defaultSettings.backgroundColor);
    }
    setIsInitialized(true);
  }, []);

  // Appliquer le thème au changement (seulement après initialisation)
  useEffect(() => {
    if (isInitialized) {
      applyTheme(settings.theme);
    }
  }, [settings.theme, isInitialized]);

  // Appliquer la langue au changement (seulement après initialisation)
  useEffect(() => {
    if (isInitialized) {
      applyLanguage(settings.language);
    }
  }, [settings.language, isInitialized]);

  // Appliquer la couleur de fond au changement (seulement après initialisation)
  useEffect(() => {
    if (isInitialized) {
      applyBackgroundColor(settings.backgroundColor);
    }
  }, [settings.backgroundColor, isInitialized]);

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => {
      // Ne mettre à jour que si les valeurs ont vraiment changé
      const updated = { ...prev, ...newSettings };
      
      // Vérifier si quelque chose a changé
      const hasChanges = Object.keys(newSettings).some(
        key => newSettings[key as keyof UserSettings] !== prev[key as keyof UserSettings]
      );
      
      if (!hasChanges) {
        return prev; // Pas de changement, pas de re-render
      }
      
      // Sauvegarder dans localStorage
      try {
        localStorage.setItem('luxtrack_settings', JSON.stringify(updated));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde des paramètres:', error);
      }
      
      return updated;
    });
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    try {
      localStorage.setItem('luxtrack_settings', JSON.stringify(defaultSettings));
    } catch (error) {
      console.error('Erreur lors de la réinitialisation:', error);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

/**
 * Applique le thème (clair/sombre) à l'application
 */
function applyTheme(theme: 'light' | 'dark' | 'auto') {
  const root = document.documentElement;
  
  if (theme === 'auto') {
    // Détecter la préférence système
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = prefersDark ? 'dark' : 'light';
  }
  
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  
  // Sauvegarder dans un attribut data pour CSS
  root.setAttribute('data-theme', theme);
}

/**
 * Applique la langue à l'application
 */
function applyLanguage(language: string) {
  // Mettre à jour l'attribut lang du document
  document.documentElement.lang = language;
  
  // Sauvegarder dans un attribut data pour accès CSS/JS
  document.documentElement.setAttribute('data-language', language);
}

/**
 * Applique la couleur de fond
 */
function applyBackgroundColor(color: string) {
  const root = document.documentElement;
  
  // Définir la couleur de fond CSS personnalisée
  root.style.setProperty('--background-color', color);
  
  root.setAttribute('data-background-color', color);
}

/**
 * Hook pour obtenir les traductions selon la langue active
 */
export function useTranslations() {
  const { settings } = useSettings();
  
  const translations = {
    fr: {
      // Navigation
      dashboard: 'Tableau de bord',
      projects: 'Projets',
      deliverables: 'Livrables',
      users: 'Utilisateurs',
      settings: 'Paramètres',
      notifications: 'Notifications',
      help: 'Aide',
      logout: 'Déconnexion',
      
      // Actions communes
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      edit: 'Modifier',
      create: 'Créer',
      search: 'Rechercher',
      filter: 'Filtrer',
      export: 'Exporter',
      import: 'Importer',
      
      // Statuts
      pending: 'En attente',
      onTime: 'À temps',
      late: 'En retard',
      active: 'Actif',
      completed: 'Terminé',
      onHold: 'En pause',
      
      // Messages
      success: 'Opération réussie',
      error: 'Une erreur est survenue',
      loading: 'Chargement...',
      noData: 'Aucune donnée disponible',
      confirmDelete: 'Êtes-vous sûr de vouloir supprimer ?',
    },
    en: {
      // Navigation
      dashboard: 'Dashboard',
      projects: 'Projects',
      deliverables: 'Deliverables',
      users: 'Users',
      settings: 'Settings',
      notifications: 'Notifications',
      help: 'Help',
      logout: 'Logout',
      
      // Common actions
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      create: 'Create',
      search: 'Search',
      filter: 'Filter',
      export: 'Export',
      import: 'Import',
      
      // Status
      pending: 'Pending',
      onTime: 'On Time',
      late: 'Late',
      active: 'Active',
      completed: 'Completed',
      onHold: 'On Hold',
      
      // Messages
      success: 'Operation successful',
      error: 'An error occurred',
      loading: 'Loading...',
      noData: 'No data available',
      confirmDelete: 'Are you sure you want to delete?',
    },
    de: {
      // Navigation
      dashboard: 'Dashboard',
      projects: 'Projekte',
      deliverables: 'Lieferungen',
      users: 'Benutzer',
      settings: 'Einstellungen',
      notifications: 'Benachrichtigungen',
      help: 'Hilfe',
      logout: 'Abmelden',
      
      // Aktionen
      save: 'Speichern',
      cancel: 'Abbrechen',
      delete: 'Löschen',
      edit: 'Bearbeiten',
      create: 'Erstellen',
      search: 'Suchen',
      filter: 'Filtern',
      export: 'Exportieren',
      import: 'Importieren',
      
      // Status
      pending: 'Ausstehend',
      onTime: 'Pünktlich',
      late: 'Verspätet',
      active: 'Aktiv',
      completed: 'Abgeschlossen',
      onHold: 'Pausiert',
      
      // Nachrichten
      success: 'Vorgang erfolgreich',
      error: 'Ein Fehler ist aufgetreten',
      loading: 'Wird geladen...',
      noData: 'Keine Daten verfügbar',
      confirmDelete: 'Möchten Sie wirklich löschen?',
    },
    es: {
      // Navegación
      dashboard: 'Panel',
      projects: 'Proyectos',
      deliverables: 'Entregables',
      users: 'Usuarios',
      settings: 'Configuración',
      notifications: 'Notificaciones',
      help: 'Ayuda',
      logout: 'Cerrar sesión',
      
      // Acciones
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      edit: 'Editar',
      create: 'Crear',
      search: 'Buscar',
      filter: 'Filtrar',
      export: 'Exportar',
      import: 'Importar',
      
      // Estados
      pending: 'Pendiente',
      onTime: 'A tiempo',
      late: 'Retrasado',
      active: 'Activo',
      completed: 'Completado',
      onHold: 'En pausa',
      
      // Mensajes
      success: 'Operación exitosa',
      error: 'Ocurrió un error',
      loading: 'Cargando...',
      noData: 'No hay datos disponibles',
      confirmDelete: '¿Está seguro de que desea eliminar?',
    },
  };
  
  return translations[settings.language] || translations.fr;
}