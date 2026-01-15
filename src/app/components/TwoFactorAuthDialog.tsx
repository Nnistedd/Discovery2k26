import { useState } from 'react';
import { X, Shield, Smartphone, Key, Copy, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Dialog component for managing two-factor authentication setup
 */
interface TwoFactorAuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  isEnabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export function TwoFactorAuthDialog({ isOpen, onClose, isEnabled, onToggle }: TwoFactorAuthDialogProps) {
  const [step, setStep] = useState<'confirm' | 'setup' | 'verify'>('confirm');
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [qrCodeGenerated, setQrCodeGenerated] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Générer un code secret pour la démo
  const generateSecretKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(Math.floor(Math.random() * chars.length));
      if ((i + 1) % 4 === 0 && i < 31) secret += ' ';
    }
    return secret;
  };

  // Générer des codes de secours
  const generateBackupCodes = () => {
    const codes: string[] = [];
    for (let i = 0; i < 8; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    return codes;
  };

  const handleStartSetup = () => {
    if (isEnabled) {
      // Désactiver 2FA
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onToggle(false);
        toast.success('✅ Authentification à deux facteurs désactivée');
        onClose();
        setStep('confirm');
      }, 1000);
    } else {
      // Démarrer la configuration
      const secret = generateSecretKey();
      setSecretKey(secret);
      setQrCodeGenerated(true);
      setStep('setup');
    }
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secretKey.replace(/ /g, ''));
    setCopiedSecret(true);
    toast.success('Code secret copié dans le presse-papiers');
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleVerify = () => {
    if (verificationCode.length !== 6) {
      toast.error('Veuillez entrer un code à 6 chiffres');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const codes = generateBackupCodes();
      setBackupCodes(codes);
      setStep('verify');
    }, 1500);
  };

  const handleComplete = () => {
    onToggle(true);
    toast.success('✅ Authentification à deux facteurs activée avec succès');
    onClose();
    // Reset state
    setTimeout(() => {
      setStep('confirm');
      setVerificationCode('');
      setBackupCodes([]);
      setQrCodeGenerated(false);
      setSecretKey('');
    }, 300);
  };

  const handleDownloadBackupCodes = () => {
    const text = `Codes de secours LuxTrack - À conserver en lieu sûr\n\n${backupCodes.join('\n')}\n\nChaque code ne peut être utilisé qu'une seule fois.`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'luxtrack-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Codes de secours téléchargés');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Authentification à deux facteurs
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-900 dark:text-blue-100">
                    {isEnabled ? (
                      <>
                        <p className="font-medium mb-1">L'authentification à deux facteurs est actuellement activée</p>
                        <p>En la désactivant, votre compte sera moins sécurisé.</p>
                      </>
                    ) : (
                      <>
                        <p className="font-medium mb-1">Renforcez la sécurité de votre compte</p>
                        <p>L'authentification à deux facteurs ajoute une couche de sécurité supplémentaire en exigeant un code généré par votre téléphone lors de la connexion.</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {!isEnabled && (
                <>
                  <div className="space-y-3">
                    <h3 className="font-medium text-slate-900 dark:text-white">Ce dont vous aurez besoin :</h3>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <Smartphone className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">Une application d'authentification</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Google Authenticator, Microsoft Authenticator, Authy, etc.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Key className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">Accès à votre téléphone</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Pour scanner le code QR ou entrer le code secret</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleStartSetup}
                  disabled={isLoading}
                  className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                    isEnabled
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {isLoading ? 'Traitement...' : isEnabled ? 'Désactiver 2FA' : 'Configurer 2FA'}
                </button>
              </div>
            </div>
          )}

          {step === 'setup' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-slate-900 dark:text-white mb-3">
                  Étape 1 : Scannez le code QR
                </h3>
                <div className="bg-white border-2 border-slate-200 dark:border-slate-600 rounded-lg p-8 flex items-center justify-center">
                  {/* QR Code simulé */}
                  <div className="w-48 h-48 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                    <div className="text-center text-slate-500 dark:text-slate-400">
                      <div className="w-32 h-32 bg-slate-200 dark:bg-slate-600 rounded-lg mx-auto mb-2" />
                      <p className="text-xs">Code QR</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-slate-800 text-slate-500">Ou entrez le code manuellement</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Code secret
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={secretKey}
                    readOnly
                    className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-sm"
                  />
                  <button
                    onClick={handleCopySecret}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    {copiedSecret ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-slate-900 dark:text-white mb-3">
                  Étape 2 : Entrez le code à 6 chiffres
                </h3>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-center text-2xl font-mono tracking-widest"
                  maxLength={6}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setStep('confirm')}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Retour
                </button>
                <button
                  onClick={handleVerify}
                  disabled={isLoading || verificationCode.length !== 6}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Vérification...' : 'Vérifier'}
                </button>
              </div>
            </div>
          )}

          {step === 'verify' && (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex gap-3">
                  <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-900 dark:text-green-100">
                    <p className="font-medium mb-1">Configuration réussie !</p>
                    <p>Votre authentification à deux facteurs est maintenant active.</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-slate-900 dark:text-white mb-3">
                  Codes de secours
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  Conservez ces codes en lieu sûr. Vous pourrez les utiliser pour accéder à votre compte si vous perdez l'accès à votre application d'authentification.
                </p>
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                    {backupCodes.map((code, index) => (
                      <div key={index} className="text-slate-700 dark:text-slate-300">
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-900 dark:text-amber-100">
                    <p className="font-medium mb-1">Important</p>
                    <p>Chaque code ne peut être utilisé qu'une seule fois. Téléchargez-les et conservez-les en lieu sûr.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleDownloadBackupCodes}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Télécharger les codes
                </button>
                <button
                  onClick={handleComplete}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Terminer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}