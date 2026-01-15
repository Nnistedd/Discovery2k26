import { useState } from 'react';
import { Sun, Moon, Monitor, Check, RotateCcw, Palette } from 'lucide-react';
import { toast } from 'sonner';
import { useSettings } from '@/app/contexts/SettingsContext';

interface AppearanceSettingsProps {
  onNavigate: (page: string) => void;
  onBack?: () => void;
}

export function AppearanceSettings({ onNavigate, onBack }: AppearanceSettingsProps) {
  const { settings, updateSettings, resetSettings } = useSettings();
  const [isResetting, setIsResetting] = useState(false);

  const themes = [
    { 
      id: 'light', 
      name: 'Clair', 
      icon: <Sun className="w-5 h-5" />,
      description: 'Interface claire et épurée'
    },
    { 
      id: 'dark', 
      name: 'Sombre', 
      icon: <Moon className="w-5 h-5" />,
      description: 'Réduit la fatigue oculaire'
    },
    { 
      id: 'auto', 
      name: 'Automatique', 
      icon: <Monitor className="w-5 h-5" />,
      description: 'Selon vos préférences système'
    },
  ];

  // Palette de couleurs de fond LuxTrack
  const backgroundColors = [
    { id: 'luxtrack-default', name: 'LuxTrack Défaut', color: '#F8F9FA', description: 'Style institutionnel' },
    { id: 'blue-light', name: 'Bleu Clair', color: '#EBF4FF', description: 'Calme et confiance' },
    { id: 'blue-soft', name: 'Bleu Doux', color: '#E6F2FF', description: 'Apaisant' },
    { id: 'orange-light', name: 'Orange Clair', color: '#FFF4EF', description: 'Chaleureux' },
    { id: 'neutral-warm', name: 'Neutre Chaud', color: '#F5F5F0', description: 'Équilibré' },
    { id: 'gray-light', name: 'Gris Clair', color: '#F0F2F5', description: 'Sobre' },
    { id: 'white', name: 'Blanc Pur', color: '#FFFFFF', description: 'Classique' },
    { id: 'cream', name: 'Crème', color: '#FAFAF8', description: 'Élégant' },
  ];

  const handleThemeChange = (theme: 'light' | 'dark' | 'auto') => {
    updateSettings({ theme });
    toast.success(`🎨 Thème "${themes.find(t => t.id === theme)?.name}" appliqué`);
  };

  const handleBackgroundColorChange = (color: string) => {
    updateSettings({ backgroundColor: color });
    toast.success('✨ Couleur de fond appliquée');
  };

  const handleReset = () => {
    setIsResetting(true);
    resetSettings();
    toast.success('🔄 Apparence réinitialisée aux valeurs par défaut');
    setTimeout(() => setIsResetting(false), 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Apparence</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Personnalisez l'apparence de l'application
          </p>
        </div>
        <button
          onClick={handleReset}
          disabled={isResetting}
          className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <RotateCcw className={`w-4 h-4 ${isResetting ? 'animate-spin' : ''}`} />
          Réinitialiser
        </button>
      </div>

      {/* Sélection du thème (clair/sombre) */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <Monitor className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Mode d'affichage</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Choisissez entre clair, sombre ou automatique</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleThemeChange(theme.id as any)}
              className={`
                relative p-4 rounded-lg border-2 transition-all text-left
                ${settings.theme === theme.id
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  settings.theme === theme.id 
                    ? 'bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-400' 
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                }`}>
                  {theme.icon}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-slate-900 dark:text-slate-100">{theme.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{theme.description}</div>
                </div>
                {settings.theme === theme.id && (
                  <Check className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sélection de la couleur de fond */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
            <Palette className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Couleur de fond</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Choisissez la couleur de fond de l'application
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {backgroundColors.map((bgColor) => (
            <button
              key={bgColor.id}
              onClick={() => handleBackgroundColorChange(bgColor.color)}
              className={`
                relative p-4 rounded-lg border-2 transition-all text-left group
                ${settings.backgroundColor === bgColor.color
                  ? 'border-blue-500 shadow-lg'
                  : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:shadow-md'
                }
              `}
            >
              <div className="flex flex-col gap-2">
                <div 
                  className="h-12 rounded-lg border-2 border-slate-300 dark:border-slate-600 shadow-sm"
                  style={{ backgroundColor: bgColor.color }}
                />
                <div>
                  <div className="font-medium text-sm text-slate-900 dark:text-slate-100">{bgColor.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{bgColor.description}</div>
                </div>
                {settings.backgroundColor === bgColor.color && (
                  <div className="absolute top-2 right-2">
                    <Check className="w-5 h-5 text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 rounded-full p-0.5" />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Color Picker pour couleur personnalisée */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Ou choisissez une couleur personnalisée :
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={settings.backgroundColor}
              onChange={(e) => handleBackgroundColorChange(e.target.value)}
              className="h-10 w-20 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
            />
            <div className="flex-1">
              <input
                type="text"
                value={settings.backgroundColor}
                onChange={(e) => handleBackgroundColorChange(e.target.value)}
                placeholder="#ffffff"
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Aperçu en temps réel */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Aperçu</h3>
        <div 
          className="relative rounded-lg border-2 border-slate-300 dark:border-slate-600 p-8 min-h-[200px]"
          style={{ backgroundColor: settings.backgroundColor }}
        >
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 max-w-md">
            <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Exemple de carte
            </h4>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Ceci est un aperçu de l'apparence de vos composants avec la couleur de fond sélectionnée.
            </p>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Primaire
              </button>
              <button className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                Secondaire
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Note importante */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-blue-800 dark:text-blue-300">
          <strong>Note :</strong> La couleur de fond s'applique uniquement au fond principal de l'application. 
          Les composants individuels (boutons, cartes, etc.) conservent leurs couleurs d'origine pour maintenir 
          une cohérence visuelle et une bonne lisibilité.
        </p>
      </div>
    </div>
  );
}