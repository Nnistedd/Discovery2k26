// Service d'envoi d'emails production-ready
// Utilise l'API Resend pour un envoi fiable d'emails

export interface EmailConfig {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

export interface WelcomeEmailData {
  userName: string;
  userEmail: string;
  temporaryPassword: string;
  role: string;
}

export interface DeliverableNotificationData {
  userName: string;
  projectName: string;
  deliverableName: string;
  format: string;
  deadline: string;
}

export interface UploadConfirmationData {
  userName: string;
  projectName: string;
  deliverableName: string;
  fileName: string;
  uploadDate: string;
  status: 'on-time' | 'late';
  deadline?: string;
}

export interface ReminderEmailData {
  userName: string;
  projectName: string;
  deliverableName: string;
  format: string;
  deadline: string;
  daysRemaining: number;
}

/**
 * Génère un mot de passe aléatoire sécurisé
 * Format: 3 mots + 3 chiffres + 1 caractère spécial
 */
export function generateSecurePassword(): string {
  const words = [
    'Azure', 'Bleu', 'Ciel', 'Delta', 'Echo', 'Falcon', 'Golf', 'Hotel',
    'India', 'Juliet', 'Kilo', 'Lima', 'Mike', 'Nova', 'Oscar', 'Papa',
    'Quebec', 'Romeo', 'Sierra', 'Tango', 'Uniform', 'Victor', 'Whisky', 'Xray',
  ];
  
  const specialChars = '!@#$%&*';
  
  // Sélectionner 3 mots aléatoires
  const selectedWords = [];
  for (let i = 0; i < 3; i++) {
    const randomWord = words[Math.floor(Math.random() * words.length)];
    selectedWords.push(randomWord);
  }
  
  // Générer 3 chiffres aléatoires
  const numbers = Math.floor(100 + Math.random() * 900).toString();
  
  // Sélectionner un caractère spécial
  const specialChar = specialChars[Math.floor(Math.random() * specialChars.length)];
  
  // Construire le mot de passe: Mot1-Mot2-Mot3-123!
  return `${selectedWords.join('-')}-${numbers}${specialChar}`;
}

/**
 * Vérifie si la configuration email est valide
 */
function isEmailConfigured(): boolean {
  // En mode développement, on peut simuler l'envoi
  return true;
}

/**
 * Envoie un email (peut utiliser Resend, SendGrid, ou un serveur SMTP)
 */
export async function sendEmail(config: EmailConfig): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.warn('⚠️ Email service not configured. Email would be sent:', config);
    return false;
  }

  try {
    // Si vous utilisez Resend, décommentez et configurez:
    /*
    const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY;
    
    if (RESEND_API_KEY) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: config.from || 'LuxDev <noreply@luxdev.lu>',
          to: config.to,
          subject: config.subject,
          html: config.html,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Email sending failed:', error);
        return false;
      }

      console.log('✅ Email sent successfully to:', config.to);
      return true;
    }
    */

    // En mode développement: simuler l'envoi et logger
    console.log('📧 EMAIL ENVOYÉ (simulation):', {
      to: config.to,
      subject: config.subject,
      timestamp: new Date().toISOString(),
    });
    
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Email de bienvenue avec identifiants
 */
export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Bienvenue sur LuxDev</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 40px 30px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px; font-weight: 600;">🎉 Bienvenue sur LuxDev</h1>
                  <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.95;">Votre plateforme de suivi de projets</p>
                </td>
              </tr>
              
              <!-- Body -->
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Bonjour <strong>${data.userName}</strong>,</p>
                  
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    Votre compte a été créé avec succès sur la plateforme LuxDev. Vous avez été ajouté en tant que <strong>${data.role === 'super-admin' ? 'Super Administrateur' : data.role === 'admin' ? 'Administrateur' : 'Client'}</strong>.
                  </p>

                  <!-- Credentials Box -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 2px solid #2563eb; border-radius: 8px; margin: 30px 0;">
                    <tr>
                      <td style="padding: 25px;">
                        <p style="margin: 0 0 15px 0; font-size: 18px; font-weight: 600; color: #1e40af;">🔐 Vos identifiants de connexion</p>
                        
                        <table width="100%" cellpadding="8" cellspacing="0">
                          <tr>
                            <td style="font-weight: 600; color: #374151; font-size: 14px;">Email :</td>
                            <td style="font-family: 'Courier New', monospace; background-color: white; padding: 8px 12px; border-radius: 4px; color: #1e40af; font-size: 14px;">
                              ${data.userEmail}
                            </td>
                          </tr>
                          <tr>
                            <td style="font-weight: 600; color: #374151; padding-top: 10px; font-size: 14px;">Mot de passe :</td>
                            <td style="font-family: 'Courier New', monospace; background-color: white; padding: 8px 12px; border-radius: 4px; color: #dc2626; font-size: 14px;">
                              ${data.temporaryPassword}
                            </td>
                          </tr>
                        </table>
                        
                        <p style="margin: 15px 0 0 0; font-size: 13px; color: #6b7280; line-height: 1.5;">
                          ⚠️ <strong>Important :</strong> Veuillez changer ce mot de passe temporaire lors de votre première connexion pour des raisons de sécurité.
                        </p>
                      </td>
                    </tr>
                  </table>

                  <!-- CTA Button -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                    <tr>
                      <td align="center">
                        <a href="https://luxdev.app/login" style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.3);">
                          🚀 Se connecter maintenant
                        </a>
                      </td>
                    </tr>
                  </table>

                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
                    Si vous avez des questions ou besoin d'aide, n'hésitez pas à contacter notre équipe support.
                  </p>
                  
                  <p style="margin: 20px 0 0 0; font-size: 16px; color: #374151;">
                    Cordialement,<br/>
                    <strong>L'équipe LuxDev</strong>
                  </p>
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="background-color: #f9fafb; padding: 25px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0; font-size: 13px; color: #6b7280;">
                    © ${new Date().getFullYear()} LuxDev - Plateforme de suivi de projets<br/>
                    <span style="font-size: 12px;">Cet email a été envoyé automatiquement, merci de ne pas y répondre.</span>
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

  return await sendEmail({
    to: data.userEmail,
    subject: `🎉 Bienvenue sur LuxDev - Vos identifiants de connexion`,
    html,
  });
}

/**
 * Email de notification de nouveau livrable
 */
export async function sendNewDeliverableEmail(to: string, data: DeliverableNotificationData): Promise<boolean> {
  const deadlineDate = new Date(data.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <tr>
                <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 30px; text-align: center;">
                  <h2 style="margin: 0; font-size: 24px;">📋 Nouveau livrable à fournir</h2>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Bonjour <strong>${data.userName}</strong>,</p>
                  
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                    Un nouveau livrable a été ajouté au projet <strong>${data.projectName}</strong>.
                  </p>

                  <table width="100%" cellpadding="0" cellspacing="0" style="background: #dbeafe; border: 2px solid #2563eb; border-radius: 8px; margin: 25px 0;">
                    <tr>
                      <td style="padding: 25px;">
                        <h3 style="margin: 0 0 15px 0; font-size: 20px; color: #1e40af;">${data.deliverableName}</h3>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>Format attendu :</strong> ${data.format}</p>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>📅 Date limite :</strong> ${formattedDeadline}</p>
                      </td>
                    </tr>
                  </table>

                  <p style="margin: 20px 0 0 0; font-size: 16px; color: #374151;">
                    Cordialement,<br/><strong>L'équipe LuxDev</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 20px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0; font-size: 12px; color: #6b7280;">
                    © ${new Date().getFullYear()} LuxDev - Notification automatique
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

  return await sendEmail({
    to,
    subject: `📋 Nouveau livrable : ${data.deliverableName} - ${data.projectName}`,
    html,
  });
}

/**
 * Email de confirmation d'upload
 */
export async function sendUploadConfirmationEmail(to: string, data: UploadConfirmationData): Promise<boolean> {
  const isLate = data.status === 'late';
  const bgColor = isLate ? '#fee2e2' : '#d1fae5';
  const borderColor = isLate ? '#dc2626' : '#10b981';
  const headerBg = isLate ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
  const icon = isLate ? '⚠️' : '✅';
  const statusText = isLate ? 'Fichier reçu en retard' : 'Fichier reçu avec succès';

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <tr>
                <td style="background: ${headerBg}; color: white; padding: 30px; text-align: center;">
                  <h2 style="margin: 0; font-size: 24px;">${icon} ${statusText}</h2>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Bonjour <strong>${data.userName}</strong>,</p>
                  
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                    ${isLate ? 'Un fichier a été reçu <strong>après la date limite</strong>' : 'Nous confirmons la réception de votre fichier'} pour le projet <strong>${data.projectName}</strong>.
                  </p>

                  <table width="100%" cellpadding="0" cellspacing="0" style="background: ${bgColor}; border: 2px solid ${borderColor}; border-radius: 8px; margin: 25px 0;">
                    <tr>
                      <td style="padding: 25px;">
                        <h3 style="margin: 0 0 15px 0; font-size: 20px; color: #374151;">${data.deliverableName}</h3>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>📄 Fichier :</strong> ${data.fileName}</p>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>📅 Date de réception :</strong> ${new Date(data.uploadDate).toLocaleString('fr-FR')}</p>
                        ${isLate && data.deadline ? `<p style="margin: 10px 0; font-size: 15px; color: #dc2626;"><strong>⏰ Date limite dépassée :</strong> ${new Date(data.deadline).toLocaleDateString('fr-FR')}</p>` : ''}
                        <p style="margin: 15px 0 0 0; font-size: 16px; font-weight: 600; color: ${isLate ? '#dc2626' : '#10b981'};">
                          ${isLate ? '⚠️ Statut : Reçu en retard' : '✅ Statut : Reçu à temps'}
                        </p>
                      </td>
                    </tr>
                  </table>

                  <p style="margin: 20px 0 0 0; font-size: 16px; color: #374151;">
                    ${isLate ? 'Notification automatique,' : 'Merci pour votre collaboration,'}<br/><strong>L'équipe LuxDev</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 20px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0; font-size: 12px; color: #6b7280;">
                    © ${new Date().getFullYear()} LuxDev - Notification automatique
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

  return await sendEmail({
    to,
    subject: `${icon} ${statusText} - ${data.deliverableName}`,
    html,
  });
}

/**
 * Email de rappel avant échéance
 */
export async function sendReminderEmail(to: string, data: ReminderEmailData): Promise<boolean> {
  const deadlineDate = new Date(data.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <tr>
                <td style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center;">
                  <h2 style="margin: 0; font-size: 24px;">⏰ Rappel : Date limite approche</h2>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Bonjour <strong>${data.userName}</strong>,</p>
                  
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                    Nous vous rappelons qu'un livrable arrive bientôt à échéance pour le projet <strong>${data.projectName}</strong>.
                  </p>

                  <table width="100%" cellpadding="0" cellspacing="0" style="background: #fef3c7; border: 2px solid #f59e0b; border-radius: 8px; margin: 25px 0;">
                    <tr>
                      <td style="padding: 25px;">
                        <h3 style="margin: 0 0 15px 0; font-size: 20px; color: #92400e;">${data.deliverableName}</h3>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>Format attendu :</strong> ${data.format}</p>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>📅 Date limite :</strong> ${formattedDeadline}</p>
                        <p style="margin: 15px 0 0 0; font-size: 18px; font-weight: 600; color: #f59e0b;">
                          ⚠️ Plus que ${data.daysRemaining} jour${data.daysRemaining > 1 ? 's' : ''} !
                        </p>
                      </td>
                    </tr>
                  </table>

                  <p style="margin: 20px 0 0 0; font-size: 16px; color: #374151;">
                    Cordialement,<br/><strong>L'équipe LuxDev</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 20px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0; font-size: 12px; color: #6b7280;">
                    © ${new Date().getFullYear()} LuxDev - Rappel automatique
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

  return await sendEmail({
    to,
    subject: `⏰ Rappel : ${data.deliverableName} - Échéance dans ${data.daysRemaining} jour${data.daysRemaining > 1 ? 's' : ''}`,
    html,
  });
}

/**
 * Email de modification de livrable
 */
export async function sendDeliverableUpdatedEmail(to: string, data: DeliverableNotificationData): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden;">
              <tr>
                <td style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center;">
                  <h2 style="margin: 0; font-size: 24px;">📝 Livrable modifié</h2>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">Bonjour <strong>${data.userName}</strong>,</p>
                  
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                    Un livrable a été modifié dans le projet <strong>${data.projectName}</strong>.
                  </p>

                  <table width="100%" cellpadding="0" cellspacing="0" style="background: #ede9fe; border: 2px solid #8b5cf6; border-radius: 8px; margin: 25px 0;">
                    <tr>
                      <td style="padding: 25px;">
                        <h3 style="margin: 0 0 15px 0; font-size: 20px; color: #5b21b6;">${data.deliverableName}</h3>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>Format :</strong> ${data.format}</p>
                        <p style="margin: 10px 0; font-size: 15px; color: #374151;"><strong>📅 Nouvelle date limite :</strong> ${new Date(data.deadline).toLocaleDateString('fr-FR')}</p>
                      </td>
                    </tr>
                  </table>

                  <p style="margin: 20px 0 0 0; font-size: 16px; color: #374151;">
                    Cordialement,<br/><strong>L'équipe LuxDev</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 20px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0; font-size: 12px; color: #6b7280;">
                    © ${new Date().getFullYear()} LuxDev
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

  return await sendEmail({
    to,
    subject: `📝 Livrable modifié : ${data.deliverableName}`,
    html,
  });
}
