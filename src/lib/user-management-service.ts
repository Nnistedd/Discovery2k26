// Service de gestion avancée des utilisateurs
// Création avec mot de passe temporaire, obligation de changement à la première connexion

import { createUser, type User } from './local-db';
import { notifyUserCreation } from './notification-service';

export interface TemporaryPassword {
  userId: string;
  password: string;
  mustChange: boolean;
  createdAt: string;
  expiresAt: string;
  used: boolean;
}

export interface UserCreationResult {
  user: User;
  temporaryPassword: string;
  emailSent: boolean;
}

// Clé de stockage
const TEMP_PASSWORDS_KEY = 'luxdev_temp_passwords';
const PASSWORD_CHANGE_REQUIRED_KEY = 'luxdev_password_change_required';

/**
 * Génère un mot de passe temporaire sécurisé
 */
function generateTemporaryPassword(): string {
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowercase = 'abcdefghjkmnpqrstuvwxyz';
  const numbers = '23456789';
  const special = '@#$%&*!';
  
  let password = '';
  
  // Au moins 1 majuscule
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  
  // Au moins 1 minuscule
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  
  // Au moins 1 chiffre
  password += numbers[Math.floor(Math.random() * numbers.length)];
  
  // Au moins 1 caractère spécial
  password += special[Math.floor(Math.random() * special.length)];
  
  // Compléter avec des caractères aléatoires pour atteindre 12 caractères
  const allChars = uppercase + lowercase + numbers + special;
  for (let i = 0; i < 8; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Mélanger les caractères
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Récupère les mots de passe temporaires
 */
function getTemporaryPasswords(): TemporaryPassword[] {
  try {
    const data = localStorage.getItem(TEMP_PASSWORDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erreur lecture mots de passe temporaires:', error);
    return [];
  }
}

/**
 * Sauvegarde les mots de passe temporaires
 */
function saveTemporaryPasswords(passwords: TemporaryPassword[]): void {
  try {
    localStorage.setItem(TEMP_PASSWORDS_KEY, JSON.stringify(passwords));
  } catch (error) {
    console.error('Erreur sauvegarde mots de passe temporaires:', error);
  }
}

/**
 * Récupère les utilisateurs nécessitant un changement de mot de passe
 */
function getUsersRequiringPasswordChange(): string[] {
  try {
    const data = localStorage.getItem(PASSWORD_CHANGE_REQUIRED_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erreur lecture users requiring password change:', error);
    return [];
  }
}

/**
 * Sauvegarde les utilisateurs nécessitant un changement de mot de passe
 */
function saveUsersRequiringPasswordChange(userIds: string[]): void {
  try {
    localStorage.setItem(PASSWORD_CHANGE_REQUIRED_KEY, JSON.stringify(userIds));
  } catch (error) {
    console.error('Erreur sauvegarde users requiring password change:', error);
  }
}

/**
 * Crée un nouvel utilisateur avec mot de passe temporaire
 */
export async function createUserWithTemporaryPassword(params: {
  name: string;
  email: string;
  role: 'super-admin' | 'admin' | 'client';
  phone?: string;
  organization?: string;
}): Promise<UserCreationResult> {
  try {
    // Générer le mot de passe temporaire
    const temporaryPassword = generateTemporaryPassword();
    
    // Créer l'utilisateur
    const user = await createUser({
      name: params.name,
      email: params.email,
      role: params.role,
      phone: params.phone,
      organization: params.organization,
    });

    // Enregistrer le mot de passe temporaire
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // Expire dans 7 jours

    const tempPassword: TemporaryPassword = {
      userId: user.id,
      password: temporaryPassword, // En production, hacher ce mot de passe !
      mustChange: true,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      used: false,
    };

    const tempPasswords = getTemporaryPasswords();
    tempPasswords.push(tempPassword);
    saveTemporaryPasswords(tempPasswords);

    // Marquer cet utilisateur comme nécessitant un changement de mot de passe
    const usersRequiringChange = getUsersRequiringPasswordChange();
    usersRequiringChange.push(user.id);
    saveUsersRequiringPasswordChange(usersRequiringChange);

    // Envoyer la notification par email
    await notifyUserCreation(
      user.id,
      user.email,
      user.name,
      temporaryPassword,
      user.role
    );

    console.log('✅ Utilisateur créé avec mot de passe temporaire:', {
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return {
      user,
      temporaryPassword,
      emailSent: true
    };
  } catch (error) {
    console.error('Erreur création utilisateur:', error);
    throw error;
  }
}

/**
 * Vérifie si un utilisateur doit changer son mot de passe
 */
export function mustChangePassword(userId: string): boolean {
  const usersRequiringChange = getUsersRequiringPasswordChange();
  return usersRequiringChange.includes(userId);
}

/**
 * Valide un mot de passe temporaire
 */
export function validateTemporaryPassword(userId: string, password: string): boolean {
  const tempPasswords = getTemporaryPasswords();
  const tempPassword = tempPasswords.find(tp => tp.userId === userId && !tp.used);

  if (!tempPassword) {
    return false;
  }

  // Vérifier l'expiration
  if (new Date(tempPassword.expiresAt) < new Date()) {
    console.error('Mot de passe temporaire expiré');
    return false;
  }

  // Vérifier le mot de passe (en production, comparer les hashs !)
  return tempPassword.password === password;
}

/**
 * Change le mot de passe d'un utilisateur
 */
export async function changeUserPassword(
  userId: string,
  oldPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  // Validation du nouveau mot de passe
  const validation = validatePasswordStrength(newPassword);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  // Vérifier si c'est la première connexion
  const tempPasswords = getTemporaryPasswords();
  const tempPasswordIndex = tempPasswords.findIndex(tp => tp.userId === userId && !tp.used);

  if (tempPasswordIndex !== -1) {
    // Première connexion - valider le mot de passe temporaire
    if (!validateTemporaryPassword(userId, oldPassword)) {
      return { success: false, error: 'Mot de passe temporaire invalide' };
    }

    // Marquer le mot de passe temporaire comme utilisé
    tempPasswords[tempPasswordIndex].used = true;
    saveTemporaryPasswords(tempPasswords);
  } else {
    // Connexion ultérieure - valider l'ancien mot de passe (simulé ici)
    // En production, vérifier contre le hash stocké en DB
    console.log('Validation de l\'ancien mot de passe pour:', userId);
  }

  // Sauvegarder le nouveau mot de passe (en production, hasher et stocker en DB !)
  console.log('💾 Nouveau mot de passe défini pour:', userId);
  
  // Retirer l'utilisateur de la liste nécessitant un changement
  const usersRequiringChange = getUsersRequiringPasswordChange();
  const filtered = usersRequiringChange.filter(id => id !== userId);
  saveUsersRequiringPasswordChange(filtered);

  return { success: true };
}

/**
 * Valide la force d'un mot de passe
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  error?: string;
  strength: 'weak' | 'medium' | 'strong';
} {
  // Règles minimales
  if (password.length < 8) {
    return {
      valid: false,
      error: 'Le mot de passe doit contenir au moins 8 caractères',
      strength: 'weak'
    };
  }

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!hasUppercase || !hasLowercase || !hasNumber) {
    return {
      valid: false,
      error: 'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre',
      strength: 'weak'
    };
  }

  // Calculer la force
  let strengthScore = 0;
  if (password.length >= 12) strengthScore++;
  if (hasSpecial) strengthScore++;
  if (/[0-9]{2,}/.test(password)) strengthScore++;

  const strength = strengthScore >= 2 ? 'strong' : strengthScore === 1 ? 'medium' : 'weak';

  return {
    valid: true,
    strength
  };
}

/**
 * Réinitialise le mot de passe d'un utilisateur (admin uniquement)
 */
export async function resetUserPassword(
  userId: string,
  adminUserId: string
): Promise<{ success: boolean; temporaryPassword?: string; error?: string }> {
  try {
    // Générer un nouveau mot de passe temporaire
    const temporaryPassword = generateTemporaryPassword();
    
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const tempPassword: TemporaryPassword = {
      userId,
      password: temporaryPassword,
      mustChange: true,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      used: false,
    };

    // Invalider les anciens mots de passe temporaires
    let tempPasswords = getTemporaryPasswords();
    tempPasswords = tempPasswords.filter(tp => tp.userId !== userId);
    tempPasswords.push(tempPassword);
    saveTemporaryPasswords(tempPasswords);

    // Marquer l'utilisateur comme nécessitant un changement
    const usersRequiringChange = getUsersRequiringPasswordChange();
    if (!usersRequiringChange.includes(userId)) {
      usersRequiringChange.push(userId);
      saveUsersRequiringPasswordChange(usersRequiringChange);
    }

    console.log('🔄 Mot de passe réinitialisé par admin:', adminUserId, 'pour user:', userId);

    return {
      success: true,
      temporaryPassword
    };
  } catch (error) {
    console.error('Erreur réinitialisation mot de passe:', error);
    return {
      success: false,
      error: 'Erreur lors de la réinitialisation du mot de passe'
    };
  }
}

/**
 * Nettoie les mots de passe temporaires expirés
 */
export function cleanExpiredTemporaryPasswords(): number {
  const tempPasswords = getTemporaryPasswords();
  const now = new Date();
  
  const validPasswords = tempPasswords.filter(tp => 
    new Date(tp.expiresAt) >= now || tp.used
  );
  
  const cleaned = tempPasswords.length - validPasswords.length;
  
  if (cleaned > 0) {
    saveTemporaryPasswords(validPasswords);
    console.log(`🧹 ${cleaned} mot(s) de passe temporaire(s) expiré(s) nettoyé(s)`);
  }
  
  return cleaned;
}

/**
 * Obtient les statistiques des mots de passe temporaires
 */
export function getPasswordStats(): {
  total: number;
  active: number;
  expired: number;
  used: number;
  usersRequiringChange: number;
} {
  const tempPasswords = getTemporaryPasswords();
  const now = new Date();
  
  const active = tempPasswords.filter(tp => 
    !tp.used && new Date(tp.expiresAt) >= now
  ).length;
  
  const expired = tempPasswords.filter(tp =>
    !tp.used && new Date(tp.expiresAt) < now
  ).length;
  
  const used = tempPasswords.filter(tp => tp.used).length;
  
  const usersRequiringChange = getUsersRequiringPasswordChange().length;
  
  return {
    total: tempPasswords.length,
    active,
    expired,
    used,
    usersRequiringChange
  };
}
