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
 * Envoie une notification par email avec le résumé IA complet et détaillé
 */
async function sendUploadNotificationEmail(
  user: { id: string; role: string; email: string; name: string },
  notification: { title: string; message: string; priority: string },
  projectName: string,
  deliverableName: string,
  fileName: string,
  analysis?: DocumentAnalysis
): Promise<void> {
  const typeLabels = {
    financial: '💰 Document Financier',
    technical: '🔧 Document Technique',
    administrative: '📋 Document Administratif',
    other: '📄 Autre document'
  };

  let emailBody = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Nouveau fichier uploadé - ${projectName}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="650" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 35px 30px; text-align: center;">
                  <h1 style="margin: 0; font-size: 26px; font-weight: 600;">📤 Nouveau fichier uploadé</h1>
                  <p style="margin: 10px 0 0 0; font-size: 15px; opacity: 0.95;">Notification avec analyse IA détaillée</p>
                </td>
              </tr>
              
              <!-- Body -->
              <tr>
                <td style="padding: 40px 35px;">
                  <p style="margin: 0 0 25px 0; font-size: 17px; color: #374151;">Bonjour <strong>${user.name}</strong>,</p>
                  
                  <p style="margin: 0 0 25px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    Un nouveau fichier a été uploadé sur la plateforme DeliverTrack et a été analysé automatiquement par notre système d'intelligence artificielle.
                  </p>

                  <!-- Informations du fichier -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border: 2px solid #3b82f6; border-radius: 10px; margin: 25px 0;">
                    <tr>
                      <td style="padding: 25px;">
                        <h3 style="margin: 0 0 18px 0; font-size: 20px; color: #1e40af; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">
                          📁 Informations du fichier
                        </h3>
                        <table width="100%" cellpadding="8" cellspacing="0">
                          <tr>
                            <td style="font-weight: 600; color: #1e3a8a; font-size: 15px; width: 35%;">Projet :</td>
                            <td style="color: #374151; font-size: 15px;"><strong>${projectName}</strong></td>
                          </tr>
                          <tr>
                            <td style="font-weight: 600; color: #1e3a8a; font-size: 15px;">Livrable :</td>
                            <td style="color: #374151; font-size: 15px;"><strong>${deliverableName}</strong></td>
                          </tr>
                          <tr>
                            <td style="font-weight: 600; color: #1e3a8a; font-size: 15px;">Fichier uploadé :</td>
                            <td style="color: #374151; font-size: 15px; font-family: 'Courier New', monospace; background: white; padding: 8px; border-radius: 4px;">
                              ${fileName}
                            </td>
                          </tr>
                          <tr>
                            <td style="font-weight: 600; color: #1e3a8a; font-size: 15px;">Date de réception :</td>
                            <td style="color: #374151; font-size: 15px;">${new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
  `;

  // Ajouter l'analyse IA détaillée pour les admins et super-admins
  if (analysis && user.role !== 'client') {
    emailBody += `
                  <!-- Analyse IA complète -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%); border: 2px solid #a855f7; border-radius: 10px; margin: 25px 0;">
                    <tr>
                      <td style="padding: 30px;">
                        <h3 style="margin: 0 0 20px 0; font-size: 22px; color: #6b21a8; border-bottom: 2px solid #a855f7; padding-bottom: 12px;">
                          🤖 Analyse IA Complète du Document
                        </h3>
                        
                        <!-- Type et confiance -->
                        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #a855f7;">
                          <table width="100%" cellpadding="8" cellspacing="0">
                            <tr>
                              <td style="font-weight: 600; color: #6b21a8; font-size: 15px; width: 35%;">Type de document :</td>
                              <td style="color: #374151; font-size: 16px; font-weight: 600;">
                                ${typeLabels[analysis.documentType]}
                              </td>
                            </tr>
                            <tr>
                              <td style="font-weight: 600; color: #6b21a8; font-size: 15px;">Niveau de confiance :</td>
                              <td style="color: #374151; font-size: 15px;">
                                <span style="background: #10b981; color: white; padding: 4px 12px; border-radius: 12px; font-weight: 600;">
                                  ${Math.round(analysis.confidence * 100)}%
                                </span>
                              </td>
                            </tr>
                            ${analysis.qualityScore ? `
                            <tr>
                              <td style="font-weight: 600; color: #6b21a8; font-size: 15px;">Score de qualité :</td>
                              <td style="color: #374151; font-size: 15px;">
                                <span style="background: ${analysis.qualityScore >= 80 ? '#10b981' : analysis.qualityScore >= 60 ? '#f59e0b' : '#ef4444'}; color: white; padding: 4px 12px; border-radius: 12px; font-weight: 600;">
                                  ${analysis.qualityScore}/100
                                </span>
                              </td>
                            </tr>
                            ` : ''}
                            ${analysis.pageCount ? `
                            <tr>
                              <td style="font-weight: 600; color: #6b21a8; font-size: 15px;">Pages estimées :</td>
                              <td style="color: #374151; font-size: 15px;">${analysis.pageCount} page(s)</td>
                            </tr>
                            ` : ''}
                            ${analysis.wordCount ? `
                            <tr>
                              <td style="font-weight: 600; color: #6b21a8; font-size: 15px;">Mots estimés :</td>
                              <td style="color: #374151; font-size: 15px;">${analysis.wordCount.toLocaleString()} mots</td>
                            </tr>
                            ` : ''}
                          </table>
                        </div>
                        
                        <!-- Résumé automatique -->
                        <div style="margin-bottom: 25px;">
                          <h4 style="margin: 0 0 12px 0; font-size: 18px; color: #6b21a8; display: flex; align-items: center;">
                            📝 Résumé automatique généré par l'IA
                          </h4>
                          <p style="margin: 0; background: white; padding: 18px; border-radius: 8px; line-height: 1.7; color: #374151; font-size: 15px; text-align: justify; border-left: 4px solid #a855f7;">
                            ${analysis.summary}
                          </p>
                        </div>
                        
                        ${analysis.detailedAnalysis ? `
                        <!-- Analyse détaillée -->
                        <div style="margin-bottom: 25px;">
                          <h4 style="margin: 0 0 12px 0; font-size: 18px; color: #6b21a8;">
                            🔬 Analyse approfondie
                          </h4>
                          <div style="background: white; padding: 18px; border-radius: 8px; line-height: 1.7; color: #374151; font-size: 14px; border-left: 4px solid #a855f7; white-space: pre-line;">
                            ${analysis.detailedAnalysis}
                          </div>
                        </div>
                        ` : ''}
                        
                        <!-- Points clés identifiés -->
                        ${analysis.keyPoints && analysis.keyPoints.length > 0 ? `
                        <div style="margin-bottom: 25px;">
                          <h4 style="margin: 0 0 15px 0; font-size: 18px; color: #6b21a8;">
                            🔍 Points clés identifiés (${analysis.keyPoints.length})
                          </h4>
                          <div style="background: white; padding: 18px; border-radius: 8px; border-left: 4px solid #a855f7;">
                            ${analysis.keyPoints.map(point => `
                              <div style="margin-bottom: 12px; padding: 10px; background: #faf5ff; border-radius: 6px; border-left: 3px solid #a855f7;">
                                <span style="color: #374151; font-size: 14px; line-height: 1.6;">
                                  ${point}
                                </span>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                        ` : ''}
                        
                        <!-- Actions recommandées -->
                        ${analysis.recommendedActions && analysis.recommendedActions.length > 0 ? `
                        <div style="margin-bottom: 25px;">
                          <h4 style="margin: 0 0 15px 0; font-size: 18px; color: #6b21a8;">
                            ✅ Actions recommandées
                          </h4>
                          <div style="background: white; padding: 18px; border-radius: 8px; border-left: 4px solid #10b981;">
                            ${analysis.recommendedActions.map((action, index) => `
                              <div style="margin-bottom: 10px; padding: 12px; background: #f0fdf4; border-radius: 6px; display: flex; align-items: start;">
                                <span style="color: #10b981; font-weight: 700; font-size: 16px; margin-right: 10px; min-width: 25px;">
                                  ${index + 1}.
                                </span>
                                <span style="color: #374151; font-size: 14px; line-height: 1.6; flex: 1;">
                                  ${action}
                                </span>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                        ` : ''}
                        
                        <!-- Risques identifiés -->
                        ${analysis.risks && analysis.risks.length > 0 ? `
                        <div style="margin-bottom: 10px;">
                          <h4 style="margin: 0 0 15px 0; font-size: 18px; color: #dc2626;">
                            ⚠️ Risques et points d'attention
                          </h4>
                          <div style="background: #fef2f2; padding: 18px; border-radius: 8px; border-left: 4px solid #dc2626;">
                            ${analysis.risks.map(risk => `
                              <div style="margin-bottom: 10px; padding: 10px; background: white; border-radius: 6px; border-left: 3px solid #ef4444;">
                                <span style="color: #7f1d1d; font-size: 14px; line-height: 1.6;">
                                  ${risk}
                                </span>
                              </div>
                            `).join('')}
                          </div>
                        </div>
                        ` : ''}
                        
                      </td>
                    </tr>
                  </table>
                  
                  <!-- Note importante -->
                  <div style="background: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 25px 0;">
                    <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                      <strong style="font-size: 16px;">💡 Note importante :</strong><br/>
                      Cette analyse est générée automatiquement par intelligence artificielle et constitue une première évaluation du document. 
                      Elle vise à vous aider à comprendre rapidement le contenu et à identifier les actions prioritaires. 
                      Pour une validation définitive, veuillez examiner le document complet et consulter les parties prenantes appropriées.
                    </p>
                  </div>
    `;
  }

  emailBody += `
                  <!-- Accès à la plateforme -->
                  <div style="margin: 30px 0; text-align: center;">
                    <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                      Vous pouvez consulter ce fichier et accéder à toutes ses informations en vous connectant à la plateforme.
                    </p>
                    <a href="https://delivertrack.app/login" 
                       style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; text-decoration: none; padding: 14px 35px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.3);">
                      🚀 Accéder à la plateforme
                    </a>
                  </div>
                  
                  <p style="margin: 30px 0 0 0; font-size: 16px; color: #374151;">
                    Cordialement,<br/>
                    <strong>L'équipe DeliverTrack</strong>
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="background-color: #f9fafb; padding: 25px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0 0 10px 0; font-size: 13px; color: #6b7280;">
                    © ${new Date().getFullYear()} DeliverTrack - Plateforme de suivi de projets avec IA
                  </p>
                  <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                    Cet email a été envoyé automatiquement. Merci de ne pas y répondre directement.<br/>
                    Pour toute question, contactez votre administrateur projet.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  await sendEmail({
    to: user.email,
    subject: `${notification.title} - ${projectName} - ${deliverableName}`,
    html: emailBody,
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
    html: `
      <h2>Rappel d'échéance</h2>
      <p>Le livrable "<strong>${deliverableName}</strong>" du projet "<strong>${projectName}</strong>" doit être soumis <strong>${urgencyText.toLowerCase()}</strong>.</p>
      <p><strong>Date limite:</strong> ${new Date(deadline).toLocaleDateString('fr-FR')}</p>
      <p>Veuillez uploader votre fichier au plus vite pour respecter l'échéance.</p>
      <a href="https://luxdev.app/projects/${projectName}" style="background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 20px;">
        Uploader le fichier
      </a>
    `,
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
 * Notifie d'une invitation à un projet (Admin invité en lecture seule ou accès complet)
 */
export async function notifyProjectInvitation(
  invitedUserId: string,
  invitedByUserName: string,
  projectName: string,
  invitationId: string,
  accessLevel: 'read-only' | 'full-access' = 'read-only'
): Promise<void> {
  const isFullAccess = accessLevel === 'full-access';
  
  await createNotification({
    userId: invitedUserId,
    type: 'project',
    title: `📨 Nouvelle invitation projet ${isFullAccess ? '(Accès complet)' : ''}`,
    message: `${invitedByUserName} vous a invité à ${isFullAccess ? 'collaborer activement sur' : 'consulter'} le projet "${projectName}" ${isFullAccess ? 'avec accès complet' : 'en lecture seule'}.`,
    priority: isFullAccess ? 'high' : 'medium'
  });

  const permissionsHtml = isFullAccess ? `
    <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border: 2px solid #10b981; border-radius: 8px; padding: 25px; margin: 25px 0;">
      <h3 style="margin: 0 0 15px 0; color: #065f46; font-size: 18px; display: flex; align-items: center;">
        <span style="font-size: 24px; margin-right: 10px;">🛡️</span>
        Accès complet - Admin collaborateur
      </h3>
      <p style="margin: 0 0 15px 0; color: #047857; font-size: 15px; line-height: 1.6;">
        <strong>En acceptant cette invitation, vous deviendrez participant au projet avec les mêmes droits que l'admin principal.</strong>
      </p>
      
      <div style="background: white; padding: 20px; border-radius: 6px; margin-top: 15px;">
        <p style="margin: 0 0 12px 0; color: #065f46; font-weight: 600; font-size: 15px;">
          ✅ Vous pourrez :
        </p>
        <ul style="margin: 0; padding-left: 20px; color: #047857;">
          <li style="margin: 8px 0;">✏️ <strong>Créer et modifier</strong> tous les livrables du projet</li>
          <li style="margin: 8px 0;">📅 <strong>Définir les dates limites</strong> et formats de livrables</li>
          <li style="margin: 8px 0;">👥 <strong>Assigner des livrables</strong> aux clients</li>
          <li style="margin: 8px 0;">📊 <strong>Modifier les informations</strong> du projet (nom, description, budget, etc.)</li>
          <li style="margin: 8px 0;">🤝 <strong>Inviter d'autres administrateurs</strong> au projet</li>
          <li style="margin: 8px 0;">📥 <strong>Upload et téléchargement</strong> de tous les fichiers</li>
          <li style="margin: 8px 0;">🔍 <strong>Consulter et gérer</strong> tous les aspects du projet</li>
        </ul>
        
        <p style="margin: 20px 0 0 0; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; color: #92400e; font-size: 13px; border-radius: 4px;">
          ⚠️ <strong>Note importante :</strong> Vous aurez exactement les mêmes droits que ${invitedByUserName} sur ce projet. 
          Seuls les Super Admins peuvent supprimer le projet.
        </p>
      </div>
    </div>
  ` : `
    <div style="background: #eff6ff; border: 2px solid #3b82f6; border-radius: 8px; padding: 20px; margin: 25px 0;">
      <h3 style="margin: 0 0 15px 0; color: #1e3a8a;">
        👁️ Accès en lecture seule
      </h3>
      <p style="margin: 0; color: #1e40af; font-size: 14px;">
        Vous pourrez consulter les informations du projet et télécharger les fichiers, 
        mais vous ne pourrez pas modifier ou créer de livrables.
      </p>
    </div>
  `;

  await sendEmail({
    to: 'invited@example.com', // Email de l'utilisateur invité
    subject: `${isFullAccess ? '🛡️' : '👁️'} Invitation au projet ${projectName} - ${isFullAccess ? 'Accès complet' : 'Lecture seule'}`,
    html: `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invitation au projet ${projectName}</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="650" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, ${isFullAccess ? '#10b981' : '#3b82f6'} 0%, ${isFullAccess ? '#059669' : '#1e40af'} 100%); color: white; padding: 35px 30px; text-align: center;">
                    <h1 style="margin: 0; font-size: 26px; font-weight: 600;">
                      ${isFullAccess ? '🛡️' : '👁️'} Invitation à un projet
                    </h1>
                    <p style="margin: 10px 0 0 0; font-size: 15px; opacity: 0.95;">
                      ${isFullAccess ? 'Collaboration avec accès complet' : 'Accès en lecture seule'}
                    </p>
                  </td>
                </tr>
                
                <!-- Body -->
                <tr>
                  <td style="padding: 40px 35px;">
                    <p style="margin: 0 0 25px 0; font-size: 17px; color: #374151;">
                      Bonjour,
                    </p>
                    
                    <p style="margin: 0 0 25px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                      <strong>${invitedByUserName}</strong> vous a invité à ${isFullAccess ? 'collaborer activement sur' : 'consulter'} le projet 
                      "<strong>${projectName}</strong>" sur la plateforme DeliverTrack.
                    </p>

                    ${permissionsHtml}

                    <!-- Informations sur l'invitation -->
                    <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 25px 0;">
                      <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                        <strong>Invité par :</strong> ${invitedByUserName}
                      </p>
                      <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                        <strong>Projet :</strong> ${projectName}
                      </p>
                      <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                        <strong>Type d'accès :</strong> ${isFullAccess ? '🛡️ Accès complet (Admin collaborateur)' : '👁️ Lecture seule'}
                      </p>
                      <p style="margin: 0; color: #ef4444; font-size: 14px;">
                        <strong>⏰ Cette invitation expire dans 7 jours</strong>
                      </p>
                    </div>

                    <!-- Actions -->
                    <div style="margin: 35px 0; text-align: center;">
                      <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                        Que souhaitez-vous faire ?
                      </p>
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center">
                            <a href="https://delivertrack.app/invitations/${invitationId}/accept" 
                               style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; text-decoration: none; padding: 14px 35px; border-radius: 8px; font-weight: 600; font-size: 16px; margin: 0 10px; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);">
                              ✅ Accepter l'invitation
                            </a>
                          </td>
                        </tr>
                        <tr>
                          <td align="center" style="padding-top: 15px;">
                            <a href="https://delivertrack.app/invitations/${invitationId}/decline" 
                               style="display: inline-block; background: #ef4444; color: white; text-decoration: none; padding: 12px 30px; border-radius: 8px; font-weight: 600; font-size: 14px; margin: 0 10px;">
                              ❌ Refuser
                            </a>
                          </td>
                        </tr>
                      </table>
                    </div>

                    ${isFullAccess ? `
                    <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 20px; margin: 25px 0;">
                      <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                        💡 <strong>Conseil :</strong> Avec l'accès complet, vous devenez co-responsable du projet. 
                        Assurez-vous de bien coordonner vos actions avec ${invitedByUserName} pour éviter les conflits 
                        ou doublons dans la gestion des livrables.
                      </p>
                    </div>
                    ` : ''}
                    
                    <p style="margin: 30px 0 0 0; font-size: 16px; color: #374151;">
                      Cordialement,<br/>
                      <strong>L'équipe DeliverTrack</strong>
                    </p>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f9fafb; padding: 25px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                    <p style="margin: 0 0 10px 0; font-size: 13px; color: #6b7280;">
                      © ${new Date().getFullYear()} DeliverTrack - Plateforme de suivi de projets
                    </p>
                    <p style="margin: 0; font-size: 12px; color: #9ca3af;">
                      Cet email a été envoyé automatiquement. Merci de ne pas y répondre directement.<br/>
                      Si vous n'avez pas demandé cette invitation, vous pouvez l'ignorer ou la refuser.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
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
    html: `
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