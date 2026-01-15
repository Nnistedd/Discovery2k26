// Service avancé de notifications personnalisées par rôle et type de document
// Gère les notifications IA enrichies et la notification par email

import { createNotification, type Notification } from './local-db';
import { generateSmartNotification, type DocumentAnalysis } from './ai-service';
import { sendEmail } from './email-service';

export interface NotificationOptions {
  targetUserIds: string[];
  targetRoles?: ('super-admin' | 'admin' | 'client')[];
  projectName: string;
  deliverableName: string;
  fileName: string;
  analysis?: DocumentAnalysis;
  includeEmail?: boolean;
}

/**
 * Crée des notifications personnalisées pour chaque rôle d'utilisateur
 * après un upload de fichier
 */
export async function notifyFileUpload(options: NotificationOptions): Promise<void> {
  const {
    targetUserIds,
    targetRoles = ['super-admin', 'admin'],
    projectName,
    deliverableName,
    fileName,
    analysis,
    includeEmail = true
  } = options;

  try {
    // Simuler la récupération des utilisateurs (en production, utiliser la DB)
    const mockUsers = [
      { id: 'user-1', role: 'super-admin' as const, email: 'admin@luxdev.lu', name: 'Super Admin' },
      { id: 'user-2', role: 'admin' as const, email: 'project-admin@luxdev.lu', name: 'Admin Projet' },
      { id: 'user-3', role: 'client' as const, email: 'client@example.com', name: 'Client' }
    ];

    // Filtrer les utilisateurs ciblés
    const targetUsers = mockUsers.filter(user => 
      targetUserIds.includes(user.id) && 
      (!targetRoles || targetRoles.includes(user.role))
    );

    // Créer une notification pour chaque utilisateur ciblé
    for (const user of targetUsers) {
      let notification: { title: string; message: string; priority: 'low' | 'medium' | 'high' };

      if (analysis) {
        // Notification enrichie avec analyse IA
        notification = generateSmartNotification(
          fileName,
          analysis,
          user.role,
          projectName
        );
      } else {
        // Notification standard
        notification = {
          title: '📄 Nouveau fichier reçu',
          message: `Fichier "${fileName}" uploadé pour le livrable "${deliverableName}" du projet "${projectName}".`,
          priority: 'medium'
        };
      }

      // Créer la notification dans le système
      await createNotification({
        userId: user.id,
        type: 'upload',
        title: notification.title,
        message: notification.message,
        priority: notification.priority
      });

      // Envoyer un email si demandé
      if (includeEmail) {
        await sendUploadNotificationEmail(user, notification, projectName, deliverableName, fileName, analysis);
      }
    }

    console.log(`✅ Notifications envoyées à ${targetUsers.length} utilisateur(s)`);
  } catch (error) {
    console.error('Erreur lors de l\'envoi des notifications:', error);
  }
}

/**
 * Envoie une notification par email avec le résumé IA
 */
async function sendUploadNotificationEmail(
  user: { id: string; role: string; email: string; name: string },
  notification: { title: string; message: string; priority: string },
  projectName: string,
  deliverableName: string,
  fileName: string,
  analysis?: DocumentAnalysis
): Promise<void> {
  let emailBody = `
    <h2>Bonjour ${user.name},</h2>
    
    <p>Un nouveau fichier a été uploadé sur la plateforme LuxDev.</p>
    
    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0;">📁 Informations du fichier</h3>
      <p><strong>Projet:</strong> ${projectName}</p>
      <p><strong>Livrable:</strong> ${deliverableName}</p>
      <p><strong>Fichier:</strong> ${fileName}</p>
    </div>
  `;

  if (analysis && user.role !== 'client') {
    const typeLabels = {
      financial: '💰 Document Financier',
      technical: '🔧 Document Technique',
      administrative: '📋 Document Administratif',
      other: '📄 Autre document'
    };

    emailBody += `
      <div style="background: #ede9fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #7c3aed;">🤖 Analyse IA du document</h3>
        <p><strong>Type détecté:</strong> ${typeLabels[analysis.documentType]}</p>
        <p><strong>Confiance:</strong> ${Math.round(analysis.confidence * 100)}%</p>
        
        <h4>📝 Résumé automatique:</h4>
        <p style="background: white; padding: 15px; border-radius: 6px; line-height: 1.6;">
          ${analysis.summary}
        </p>
        
        ${analysis.keyPoints && analysis.keyPoints.length > 0 ? `
          <h4>🔍 Points clés identifiés:</h4>
          <ul>
            ${analysis.keyPoints.map(point => `<li>${point}</li>`).join('')}
          </ul>
        ` : ''}
        
        ${analysis.pageCount ? `<p><strong>Pages estimées:</strong> ${analysis.pageCount}</p>` : ''}
      </div>
    `;
  }

  emailBody += `
    <p>Vous pouvez consulter ce fichier en vous connectant à la plateforme LuxDev.</p>
    
    <div style="margin: 30px 0;">
      <a href="https://luxdev.app/login" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
        Accéder à la plateforme
      </a>
    </div>
    
    <p style="color: #6b7280; font-size: 14px;">
      Cet email est envoyé automatiquement par la plateforme LuxDev.
    </p>
  `;

  await sendEmail({
    to: user.email,
    subject: `${notification.title} - ${projectName}`,
    body: emailBody,
    priority: notification.priority as 'low' | 'medium' | 'high'
  });
}

/**
 * Notifie les utilisateurs d'une échéance approchante
 */
export async function notifyDeadlineReminder(
  deliverableId: string,
  deliverableName: string,
  projectName: string,
  deadline: string,
  responsibleUserId: string,
  daysRemaining: number
): Promise<void> {
  const priority: 'low' | 'medium' | 'high' = 
    daysRemaining <= 1 ? 'high' : 
    daysRemaining <= 3 ? 'medium' : 
    'low';

  const urgencyText = 
    daysRemaining === 0 ? "Aujourd'hui" :
    daysRemaining === 1 ? "Demain" :
    `Dans ${daysRemaining} jours`;

  await createNotification({
    userId: responsibleUserId,
    type: 'deadline',
    title: `⏰ Échéance approchante - ${urgencyText}`,
    message: `Le livrable "${deliverableName}" du projet "${projectName}" doit être soumis le ${new Date(deadline).toLocaleDateString('fr-FR')}. ${urgencyText} !`,
    priority
  });

  // Email de rappel
  await sendEmail({
    to: 'user@example.com', // Remplacer par l'email réel de l'utilisateur
    subject: `Rappel d'échéance - ${deliverableName}`,
    body: `
      <h2>Rappel d'échéance</h2>
      <p>Le livrable "<strong>${deliverableName}</strong>" du projet "<strong>${projectName}</strong>" doit être soumis <strong>${urgencyText.toLowerCase()}</strong>.</p>
      <p><strong>Date limite:</strong> ${new Date(deadline).toLocaleDateString('fr-FR')}</p>
      <p>Veuillez uploader votre fichier au plus vite pour respecter l'échéance.</p>
      <a href="https://luxdev.app/projects/${projectName}" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 20px;">
        Uploader le fichier
      </a>
    `,
    priority
  });
}

/**
 * Notifie les utilisateurs d'une création/modification de projet
 */
export async function notifyProjectUpdate(
  projectId: string,
  projectName: string,
  action: 'created' | 'updated' | 'completed' | 'deleted',
  participantIds: string[]
): Promise<void> {
  const actionText = {
    created: 'créé',
    updated: 'mis à jour',
    completed: 'terminé',
    deleted: 'supprimé'
  }[action];

  const emoji = {
    created: '✨',
    updated: '🔄',
    completed: '✅',
    deleted: '🗑️'
  }[action];

  for (const userId of participantIds) {
    await createNotification({
      userId,
      type: 'project',
      title: `${emoji} Projet ${actionText}`,
      message: `Le projet "${projectName}" a été ${actionText}.`,
      priority: action === 'deleted' || action === 'completed' ? 'high' : 'medium'
    });
  }
}

/**
 * Notifie d'une invitation à un projet (Admin invité en lecture seule)
 */
export async function notifyProjectInvitation(
  invitedUserId: string,
  invitedByUserName: string,
  projectName: string,
  invitationId: string
): Promise<void> {
  await createNotification({
    userId: invitedUserId,
    type: 'project',
    title: '📨 Nouvelle invitation projet',
    message: `${invitedByUserName} vous a invité à consulter le projet "${projectName}" en lecture seule.`,
    priority: 'medium'
  });

  await sendEmail({
    to: 'invited@example.com', // Email de l'utilisateur invité
    subject: `Invitation au projet ${projectName}`,
    body: `
      <h2>Vous avez été invité à un projet</h2>
      <p><strong>${invitedByUserName}</strong> vous a invité à consulter le projet "<strong>${projectName}</strong>" en mode lecture seule.</p>
      <p>Vous pourrez:</p>
      <ul>
        <li>Consulter les informations du projet</li>
        <li>Voir la liste des livrables</li>
        <li>Télécharger les fichiers uploadés</li>
      </ul>
      <p>Vous ne pourrez pas modifier les livrables de ce projet.</p>
      <div style="margin: 30px 0;">
        <a href="https://luxdev.app/invitations/${invitationId}" style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 10px;">
          Accepter l'invitation
        </a>
        <a href="https://luxdev.app/invitations/${invitationId}/decline" style="background: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Refuser
        </a>
      </div>
    `,
    priority: 'medium'
  });
}

/**
 * Notifie la création d'un nouvel utilisateur avec mot de passe temporaire
 */
export async function notifyUserCreation(
  userId: string,
  userEmail: string,
  userName: string,
  temporaryPassword: string,
  role: 'super-admin' | 'admin' | 'client'
): Promise<void> {
  const roleLabels = {
    'super-admin': 'Super Administrateur',
    'admin': 'Administrateur',
    'client': 'Utilisateur'
  };

  await createNotification({
    userId,
    type: 'email',
    title: '🎉 Bienvenue sur LuxDev',
    message: `Votre compte ${roleLabels[role]} a été créé. Veuillez consulter votre email pour vos identifiants.`,
    priority: 'high'
  });

  await sendEmail({
    to: userEmail,
    subject: 'Bienvenue sur LuxDev - Vos identifiants de connexion',
    body: `
      <h2>Bienvenue sur la plateforme LuxDev !</h2>
      
      <p>Bonjour ${userName},</p>
      
      <p>Votre compte a été créé avec le rôle de <strong>${roleLabels[role]}</strong>.</p>
      
      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #92400e;">🔐 Vos identifiants de connexion</h3>
        <p style="margin: 10px 0;"><strong>Email:</strong> ${userEmail}</p>
        <p style="margin: 10px 0;"><strong>Mot de passe temporaire:</strong> <code style="background: white; padding: 5px 10px; border-radius: 4px; font-family: monospace;">${temporaryPassword}</code></p>
      </div>
      
      <div style="background: #fee2e2; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0;">
        <p style="margin: 0; color: #991b1b;">
          ⚠️ <strong>Important:</strong> Vous devez changer ce mot de passe lors de votre première connexion. 
          Votre compte sera bloqué tant que vous n'aurez pas défini un nouveau mot de passe.
        </p>
      </div>
      
      <div style="margin: 30px 0;">
        <a href="https://luxdev.app/login" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Se connecter maintenant
        </a>
      </div>
      
      <p>Si vous avez des questions, n'hésitez pas à contacter le support.</p>
      
      <p style="color: #6b7280; font-size: 14px;">
        Cet email contient des informations confidentielles. Ne le transférez pas.
      </p>
    `,
    priority: 'high'
  });
}

/**
 * Récupère les statistiques de notifications pour un utilisateur
 */
export function getNotificationStats(notifications: Notification[]): {
  total: number;
  unread: number;
  byType: Record<string, number>;
  byPriority: Record<string, number>;
} {
  return {
    total: notifications.length,
    unread: notifications.filter(n => !n.read).length,
    byType: {
      deadline: notifications.filter(n => n.type === 'deadline').length,
      upload: notifications.filter(n => n.type === 'upload').length,
      project: notifications.filter(n => n.type === 'project').length,
      email: notifications.filter(n => n.type === 'email').length
    },
    byPriority: {
      high: notifications.filter(n => n.priority === 'high').length,
      medium: notifications.filter(n => n.priority === 'medium').length,
      low: notifications.filter(n => n.priority === 'low').length
    }
  };
}
