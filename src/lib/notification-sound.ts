// Service de notification sonore discret
// Joue un son uniquement pour les nouvelles notifications non lues

let audioContext: AudioContext | null = null;
let hasPlayedSound = false;

/**
 * Initialise le contexte audio (nécessaire pour les navigateurs modernes)
 */
function initAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

/**
 * Génère un son de notification agréable et discret
 * Utilise la Web Audio API pour créer un son synthétisé
 * @param volume - Volume entre 0 et 1 (défaut: 0.15)
 */
export function playNotificationSound(volume: number = 0.15): void {
  try {
    // Lire le volume depuis les paramètres si disponible
    const savedSettings = localStorage.getItem('luxdev_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (typeof parsed.notificationVolume === 'number') {
          volume = parsed.notificationVolume;
        }
      } catch (e) {
        // Utiliser le volume par défaut en cas d'erreur
      }
    }
    
    const context = initAudioContext();
    
    // Créer un oscillateur pour le son
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    // Connecter oscillateur -> gain -> destination
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    
    // Configuration du son : tonalité douce et agréable
    oscillator.type = 'sine'; // Onde sinusoïdale pour un son doux
    oscillator.frequency.setValueAtTime(800, context.currentTime); // Note haute
    oscillator.frequency.setValueAtTime(600, context.currentTime + 0.1); // Note basse
    
    // Volume avec fade out
    gainNode.gain.setValueAtTime(volume, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
    
    // Jouer le son
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.3);
    
    hasPlayedSound = true;
  } catch (error) {
    console.warn('Impossible de jouer le son de notification:', error);
  }
}

/**
 * Joue le son uniquement si ce n'est pas déjà fait récemment
 */
export function playNotificationSoundOnce(): void {
  if (!hasPlayedSound) {
    playNotificationSound();
    
    // Réinitialiser après 2 secondes pour permettre de nouveaux sons
    setTimeout(() => {
      hasPlayedSound = false;
    }, 2000);
  }
}

/**
 * Vérifie si l'utilisateur a activé les notifications sonores
 */
export function isSoundEnabled(): boolean {
  try {
    const settings = localStorage.getItem('luxdev_settings');
    if (settings) {
      const parsed = JSON.parse(settings);
      return parsed.soundNotifications !== false; // Par défaut activé
    }
    return true;
  } catch {
    return true;
  }
}

/**
 * Joue le son si activé dans les paramètres
 */
export function playNotificationSoundIfEnabled(): void {
  if (isSoundEnabled()) {
    playNotificationSoundOnce();
  }
}

/**
 * Réinitialise l'état du son (utile pour les tests)
 */
export function resetSoundState(): void {
  hasPlayedSound = false;
}