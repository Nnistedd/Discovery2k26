import { useState } from 'react';
import { Globe, Bot, Bell, Mail, Save, Check, Volume2, VolumeX, Shield, Lock, Users, Zap, Type } from 'lucide-react';
import { toast } from 'sonner';
import { useSettings } from '@/app/contexts/SettingsContext';
import { playNotificationSound } from '@/lib/notification-sound';
import { ChangePasswordDialog } from '@/app/components/ChangePasswordDialog';
import { TwoFactorAuthDialog } from '@/app/components/TwoFactorAuthDialog';
import { SessionsDialog } from '@/app/components/SessionsDialog';

interface SettingsProps {
  onNavigate: (page: string) => void;
}

export function Settings({ onNavigate }: SettingsProps) {
  const { settings, updateSettings, resetSettings } = useSettings();
  const [saved, setSaved] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [isTwoFactorDialogOpen, setIsTwoFactorDialogOpen] = useState(false);
  const [isSessionsDialogOpen, setIsSessionsDialogOpen] = useState(false);
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(false);

  const handleSave = () => {
    toast.success('✅ Paramètres sauvegardés avec succès');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLanguageChange = (language: 'fr' | 'en' | 'de' | 'es') => {
    updateSettings({ language });
    toast.success('Langue mise à jour');
  };

  const toggleNotification = (key: keyof typeof settings) => {
    updateSettings({ [key]: !settings[key] });
    toast.success('Paramètre mis à jour');
  };

  const handleVolumeChange = (volume: number) => {
    updateSettings({ notificationVolume: volume });
  };

  const testNotificationSound = () => {
    playNotificationSound();
    toast.info('🔊 Test du son de notification');
  };

  const handleFontSizeChange = (fontSize: 'small' | 'medium' | 'large') => {
    updateSettings({ fontSize });
    toast.success('Taille de police mise à jour');
  };

  const languages = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
  ];

  // Mock user role - En production, cela viendrait d'un contexte utilisateur
  const userRole: 'super-admin' | 'admin' | 'client' = 'admin';
  
  const rolePermissions = {
    'super-admin': [
      'Création et suppression de projets',
      'Gestion complète des utilisateurs',
      'Définition et modification des livrables',
      'Upload et téléchargement de fichiers',
      'Accès à tous les projets et données',
      'Configuration des templates d\'emails',
      'Visualisation des statistiques globales',
    ],
    'admin': [
      'Modification des projets assignés',
      'Suppression des livrables (pas des projets)',
      'Définition et modification des livrables',
      'Upload et téléchargement de fichiers',
      'Invitation d\'autres admins en lecture seule',
      'Accès aux projets assignés uniquement',
    ],
    'client': [
      'Upload de fichiers pour les livrables assignés',
      'Consultation des livrables assignés',
      'Téléchargement des fichiers autorisés',
      'Visualisation des projets assignés',
      'Réception de notifications',
    ],
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Paramètres</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Configuration de votre compte LuxTrack</p>
      </div>

      <div className="space-y-6">
        {/* Rôles et Permissions */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Rôle et Permissions</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="mb-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="font-semibold text-blue-900 dark:text-blue-100">
                {userRole === 'super-admin' ? 'Super Administrateur' : userRole === 'admin' ? 'Administrateur' : 'Utilisateur'}
              </span>
            </div>
            
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Vos autorisations :</h3>
              <ul className="space-y-2">
                {rolePermissions[userRole].map((permission, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Check className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>{permission}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sécurité et Accès */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Sécurité et Accès</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Changer le mot de passe</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Dernière modification : il y a 30 jours
                </div>
              </div>
              <button 
                onClick={() => setIsPasswordDialogOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Modifier
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Authentification à deux facteurs</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Sécurisez votre compte avec une double vérification
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isTwoFactorEnabled}
                  onChange={() => setIsTwoFactorDialogOpen(true)}
                  className="sr-only" 
                />
                <div 
                  onClick={() => setIsTwoFactorDialogOpen(true)}
                  className={`w-14 h-7 rounded-full transition-colors ${
                    isTwoFactorEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <div 
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      isTwoFactorEnabled ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`} 
                  />
                </div>
              </label>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Sessions actives</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  2 appareils connectés
                </div>
              </div>
              <button 
                onClick={() => setIsSessionsDialogOpen(true)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm"
              >
                Gérer
              </button>
            </div>
          </div>
        </div>

        {/* Langue */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Langue</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code as any)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    settings.language === lang.code
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <div className="text-3xl mb-2">{lang.flag}</div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{lang.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Assistant IA */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Bot className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Assistant IA</h2>
            </div>
          </div>
          <div className="p-6">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Activer l'assistant IA</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Recevez de l'aide contextuelle et l'analyse automatique des documents
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.aiAssistant}
                  onChange={(e) => toggleNotification('aiAssistant')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.aiAssistant ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('aiAssistant')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.aiAssistant ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Notifications Push */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Notifications Push</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Notifications push</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Recevez des notifications dans votre navigateur
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.pushNotifications}
                  onChange={(e) => toggleNotification('pushNotifications')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.pushNotifications ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('pushNotifications')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.pushNotifications ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Rappels de deadlines</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Soyez alerté 3 jours avant chaque échéance
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.deadlineReminders}
                  onChange={(e) => toggleNotification('deadlineReminders')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.deadlineReminders ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('deadlineReminders')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.deadlineReminders ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Mises à jour de projets</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Notifications lors de changements sur vos projets
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.projectUpdates}
                  onChange={(e) => toggleNotification('projectUpdates')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.projectUpdates ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('projectUpdates')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.projectUpdates ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Notifications Email */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Notifications Email</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Notifications par email</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Recevez des emails pour les événements importants
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => toggleNotification('emailNotifications')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.emailNotifications ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('emailNotifications')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.emailNotifications ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Confirmations d'upload</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Email de confirmation lors de chaque upload réussi
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.uploadConfirmations}
                  onChange={(e) => toggleNotification('uploadConfirmations')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.uploadConfirmations ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('uploadConfirmations')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.uploadConfirmations ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Son des notifications */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Son des notifications</h2>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">Activer le son</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  Jouer un son lors des notifications
                </div>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.soundNotifications}
                  onChange={(e) => toggleNotification('soundNotifications')}
                  className="sr-only"
                />
                <div
                  className={`w-14 h-7 rounded-full transition-colors ${
                    settings.soundNotifications ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  onClick={() => toggleNotification('soundNotifications')}
                >
                  <div
                    className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                      settings.soundNotifications ? 'translate-x-7' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </label>
            
            {settings.soundNotifications && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Volume : {Math.round(settings.notificationVolume * 100)}%
                  </label>
                  <div className="flex items-center gap-3">
                    <VolumeX className="w-5 h-5 text-slate-400" />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.notificationVolume}
                      onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${settings.notificationVolume * 100}%, #e2e8f0 ${settings.notificationVolume * 100}%, #e2e8f0 100%)`
                      }}
                    />
                    <Volume2 className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                  </div>
                </div>
                
                <button
                  onClick={testNotificationSound}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Tester le son
                </button>
              </>
            )}
          </div>
        </div>

        {/* Taille de police */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <Type className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Taille de police</h2>
            </div>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => handleFontSizeChange('small')}
                className={`px-6 py-3 rounded-lg transition-colors text-sm ${
                  settings.fontSize === 'small'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                Petite
              </button>
              <button
                onClick={() => handleFontSizeChange('medium')}
                className={`px-6 py-3 rounded-lg transition-colors ${
                  settings.fontSize === 'medium'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                Moyenne
              </button>
              <button
                onClick={() => handleFontSizeChange('large')}
                className={`px-6 py-3 rounded-lg transition-colors text-lg ${
                  settings.fontSize === 'large'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                Grande
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
              saved
                ? 'bg-green-600 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {saved ? (
              <>
                <Check className="w-5 h-5" />
                Sauvegardé !
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Sauvegarder les paramètres
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dialogues */}
      <ChangePasswordDialog 
        isOpen={isPasswordDialogOpen}
        onClose={() => setIsPasswordDialogOpen(false)}
      />
      <TwoFactorAuthDialog
        isOpen={isTwoFactorDialogOpen}
        onClose={() => setIsTwoFactorDialogOpen(false)}
        isEnabled={isTwoFactorEnabled}
        onToggle={setIsTwoFactorEnabled}
      />
      <SessionsDialog
        isOpen={isSessionsDialogOpen}
        onClose={() => setIsSessionsDialogOpen(false)}
      />
    </div>
  );
}