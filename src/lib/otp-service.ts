// Service unifié pour SMS et Email OTP
// Gère la génération, l'envoi et la vérification d'OTP (One-Time Password)

import { sendEmail } from './email-service';

export interface OTPRequest {
  type: 'email' | 'sms';
  recipient: string; // email ou numéro de téléphone
  purpose: 'login' | 'password-reset' | 'account-verification' | 'sensitive-action';
}

export interface OTPVerification {
  recipient: string;
  code: string;
}

// Stockage temporaire des OTP (en production, utiliser Redis ou base de données)
const otpStore = new Map<string, { code: string; expiresAt: Date; attempts: number }>();

/**
 * Génère un code OTP à 6 chiffres
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Envoie un OTP par email
 */
async function sendOTPByEmail(email: string, otp: string, purpose: string): Promise<boolean> {
  const purposeTexts = {
    login: {
      subject: '🔐 Code de connexion LuxDev',
      title: 'Votre code de connexion',
      description: 'Utilisez ce code pour vous connecter à votre compte LuxDev',
    },
    'password-reset': {
      subject: '🔑 Réinitialisation de mot de passe',
      title: 'Réinitialiser votre mot de passe',
      description: 'Utilisez ce code pour réinitialiser votre mot de passe',
    },
    'account-verification': {
      subject: '✅ Vérification de compte',
      title: 'Vérifiez votre compte',
      description: 'Utilisez ce code pour vérifier votre compte LuxDev',
    },
    'sensitive-action': {
      subject: '⚠️ Confirmation requise',
      title: 'Confirmer votre action',
      description: 'Cette action nécessite une confirmation par code de sécurité',
    },
  };

  const content = purposeTexts[purpose as keyof typeof purposeTexts] || purposeTexts.login;

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 40px 30px; text-align: center;">
                  <h1 style="margin: 0; font-size: 28px; font-weight: 600;">${content.title}</h1>
                </td>
              </tr>
              
              <!-- Body -->
              <tr>
                <td style="padding: 40px 30px; text-align: center;">
                  <p style="margin: 0 0 30px 0; font-size: 16px; color: #374151; line-height: 1.6;">
                    ${content.description}
                  </p>

                  <!-- OTP Code Box -->
                  <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border: 3px solid #2563eb; border-radius: 12px; padding: 30px; margin: 30px auto; max-width: 300px;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; font-weight: 600; color: #1e40af; text-transform: uppercase; letter-spacing: 1px;">
                      Votre code de sécurité
                    </p>
                    <div style="font-family: 'Courier New', monospace; font-size: 42px; font-weight: bold; color: #1e40af; letter-spacing: 8px; text-align: center;">
                      ${otp}
                    </div>
                    <p style="margin: 15px 0 0 0; font-size: 13px; color: #6b7280;">
                      ⏱️ Valide pendant 10 minutes
                    </p>
                  </div>

                  <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin: 30px 0; text-align: left;">
                    <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.5;">
                      <strong>⚠️ Sécurité :</strong> Ne partagez jamais ce code avec quiconque. Les équipes LuxDev ne vous demanderont jamais votre code de sécurité.
                    </p>
                  </div>

                  <p style="margin: 30px 0 0 0; font-size: 14px; color: #6b7280; line-height: 1.5;">
                    Si vous n'avez pas demandé ce code, ignorez cet email et assurez-vous que votre compte est sécurisé.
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
    to: email,
    subject: content.subject,
    html,
  });
}

/**
 * Envoie un OTP par SMS (simulation - nécessite intégration Twilio, Vonage, etc.)
 */
async function sendOTPBySMS(phoneNumber: string, otp: string, purpose: string): Promise<boolean> {
  // SIMULATION - En production, intégrer avec Twilio, Vonage, AWS SNS, etc.
  
  /*
  // Exemple avec Twilio:
  const accountSid = import.meta.env.VITE_TWILIO_ACCOUNT_SID;
  const authToken = import.meta.env.VITE_TWILIO_AUTH_TOKEN;
  const twilioNumber = import.meta.env.VITE_TWILIO_PHONE_NUMBER;
  
  if (!accountSid || !authToken || !twilioNumber) {
    console.warn('Twilio not configured');
    return false;
  }
  
  const message = `LuxDev - Votre code de sécurité : ${otp}. Valide 10 minutes. Ne le partagez pas.`;
  
  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: phoneNumber,
        From: twilioNumber,
        Body: message,
      }),
    }
  );
  
  return response.ok;
  */

  console.log(`📱 SMS OTP ENVOYÉ (simulation):`, {
    to: phoneNumber,
    code: otp,
    purpose,
    message: `LuxDev - Votre code de sécurité : ${otp}. Valide 10 minutes.`,
  });
  
  return true;
}

/**
 * Génère et envoie un OTP
 */
export async function sendOTP(request: OTPRequest): Promise<{ success: boolean; message: string }> {
  try {
    // Générer le code OTP
    const otp = generateOTP();
    
    // Définir l'expiration (10 minutes)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);
    
    // Stocker l'OTP
    otpStore.set(request.recipient, {
      code: otp,
      expiresAt,
      attempts: 0,
    });
    
    // Envoyer selon le type
    let sent = false;
    if (request.type === 'email') {
      sent = await sendOTPByEmail(request.recipient, otp, request.purpose);
    } else if (request.type === 'sms') {
      sent = await sendOTPBySMS(request.recipient, otp, request.purpose);
    }
    
    if (sent) {
      return {
        success: true,
        message: request.type === 'email' 
          ? 'Code envoyé par email' 
          : 'Code envoyé par SMS',
      };
    } else {
      return {
        success: false,
        message: 'Erreur lors de l\'envoi du code',
      };
    }
  } catch (error) {
    console.error('Erreur sendOTP:', error);
    return {
      success: false,
      message: 'Une erreur est survenue',
    };
  }
}

/**
 * Vérifie un code OTP
 */
export function verifyOTP(verification: OTPVerification): { success: boolean; message: string } {
  const stored = otpStore.get(verification.recipient);
  
  if (!stored) {
    return {
      success: false,
      message: 'Code invalide ou expiré',
    };
  }
  
  // Vérifier l'expiration
  if (new Date() > stored.expiresAt) {
    otpStore.delete(verification.recipient);
    return {
      success: false,
      message: 'Code expiré',
    };
  }
  
  // Vérifier le nombre de tentatives (max 3)
  if (stored.attempts >= 3) {
    otpStore.delete(verification.recipient);
    return {
      success: false,
      message: 'Trop de tentatives. Demandez un nouveau code.',
    };
  }
  
  // Vérifier le code
  if (stored.code !== verification.code) {
    stored.attempts += 1;
    otpStore.set(verification.recipient, stored);
    
    return {
      success: false,
      message: `Code incorrect. ${3 - stored.attempts} tentative(s) restante(s).`,
    };
  }
  
  // Code valide - supprimer du store
  otpStore.delete(verification.recipient);
  
  return {
    success: true,
    message: 'Code vérifié avec succès',
  };
}

/**
 * Nettoie les OTP expirés (à appeler périodiquement)
 */
export function cleanupExpiredOTPs(): void {
  const now = new Date();
  const toDelete: string[] = [];
  
  otpStore.forEach((value, key) => {
    if (now > value.expiresAt) {
      toDelete.push(key);
    }
  });
  
  toDelete.forEach(key => otpStore.delete(key));
}

// Nettoyer automatiquement toutes les 5 minutes
if (typeof window !== 'undefined') {
  setInterval(cleanupExpiredOTPs, 5 * 60 * 1000);
}

/**
 * Envoie une alerte de sécurité par email
 */
export async function sendSecurityAlert(
  email: string,
  alertType: 'login-new-device' | 'password-changed' | 'account-access' | 'suspicious-activity',
  details: {
    timestamp?: string;
    location?: string;
    device?: string;
    ipAddress?: string;
  }
): Promise<boolean> {
  const alertTypes = {
    'login-new-device': {
      subject: '🔔 Nouvelle connexion détectée',
      title: 'Nouvelle connexion à votre compte',
      icon: '🔔',
      color: '#2563eb',
    },
    'password-changed': {
      subject: '🔑 Mot de passe modifié',
      title: 'Votre mot de passe a été modifié',
      icon: '🔑',
      color: '#10b981',
    },
    'account-access': {
      subject: '👤 Accès au compte',
      title: 'Activité sur votre compte',
      icon: '👤',
      color: '#f59e0b',
    },
    'suspicious-activity': {
      subject: '⚠️ Activité suspecte détectée',
      title: 'Activité suspecte sur votre compte',
      icon: '⚠️',
      color: '#dc2626',
    },
  };

  const alert = alertTypes[alertType];

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <tr>
                <td style="background: ${alert.color}; color: white; padding: 30px; text-align: center;">
                  <div style="font-size: 48px; margin-bottom: 10px;">${alert.icon}</div>
                  <h2 style="margin: 0; font-size: 24px;">${alert.title}</h2>
                </td>
              </tr>
              <tr>
                <td style="padding: 40px 30px;">
                  <p style="margin: 0 0 20px 0; font-size: 16px; color: #374151;">
                    Nous avons détecté une activité sur votre compte LuxDev.
                  </p>

                  <table width="100%" cellpadding="10" cellspacing="0" style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; margin: 25px 0;">
                    ${details.timestamp ? `
                    <tr>
                      <td style="font-weight: 600; color: #374151;">📅 Date et heure :</td>
                      <td style="color: #6b7280;">${new Date(details.timestamp).toLocaleString('fr-FR')}</td>
                    </tr>
                    ` : ''}
                    ${details.location ? `
                    <tr>
                      <td style="font-weight: 600; color: #374151;">📍 Localisation :</td>
                      <td style="color: #6b7280;">${details.location}</td>
                    </tr>
                    ` : ''}
                    ${details.device ? `
                    <tr>
                      <td style="font-weight: 600; color: #374151;">💻 Appareil :</td>
                      <td style="color: #6b7280;">${details.device}</td>
                    </tr>
                    ` : ''}
                    ${details.ipAddress ? `
                    <tr>
                      <td style="font-weight: 600; color: #374151;">🌐 Adresse IP :</td>
                      <td style="color: #6b7280; font-family: monospace;">${details.ipAddress}</td>
                    </tr>
                    ` : ''}
                  </table>

                  ${alertType === 'suspicious-activity' ? `
                  <div style="background: #fee2e2; border-left: 4px solid #dc2626; padding: 15px; border-radius: 4px; margin: 25px 0;">
                    <p style="margin: 0 0 10px 0; font-weight: 600; color: #991b1b;">
                      🚨 Action requise
                    </p>
                    <p style="margin: 0; font-size: 14px; color: #7f1d1d; line-height: 1.5;">
                      Si vous ne reconnaissez pas cette activité, changez immédiatement votre mot de passe et contactez notre équipe support.
                    </p>
                  </div>
                  ` : `
                  <div style="background: #d1fae5; border-left: 4px solid #10b981; padding: 15px; border-radius: 4px; margin: 25px 0;">
                    <p style="margin: 0; font-size: 14px; color: #065f46; line-height: 1.5;">
                      ✅ Si c'était vous, aucune action n'est nécessaire. Sinon, sécurisez immédiatement votre compte.
                    </p>
                  </div>
                  `}

                  <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                    <tr>
                      <td align="center">
                        <a href="https://luxdev.app/security" style="display: inline-block; background: ${alert.color}; color: white; text-decoration: none; padding: 14px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                          Vérifier la sécurité de mon compte
                        </a>
                      </td>
                    </tr>
                  </table>

                  <p style="margin: 20px 0 0 0; font-size: 14px; color: #6b7280;">
                    Cordialement,<br/><strong>L'équipe sécurité LuxDev</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="background-color: #f9fafb; padding: 20px 30px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <p style="margin: 0; font-size: 12px; color: #6b7280;">
                    © ${new Date().getFullYear()} LuxDev - Alerte de sécurité automatique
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
    to: email,
    subject: alert.subject,
    html,
  });
}
