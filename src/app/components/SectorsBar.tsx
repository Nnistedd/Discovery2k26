import { useState } from 'react';
import { Plus, X, Edit2, Trash2, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { createSector, updateSector, deleteSector, type Sector } from '@/lib/local-db';

interface SectorsBarProps {
  sectors: Sector[];
  selectedSector: string | null;
  onSelectSector: (sectorId: string | null) => void;
  onSectorsChange: () => void;
  canManage?: boolean; // Autoriser la gestion (création/suppression)
}

export function SectorsBar({ sectors, selectedSector, onSelectSector, onSectorsChange, canManage = true }: SectorsBarProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingSector, setEditingSector] = useState<Sector | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#3b82f6',
  });

  const handleAddSector = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Le nom du secteur est obligatoire');
      return;
    }

    try {
      if (editingSector) {
        await updateSector(editingSector.id, formData);
        toast.success(`✅ Secteur "${formData.name}" modifié`);
      } else {
        await createSector(formData);
        toast.success(`✅ Secteur "${formData.name}" créé`);
      }
      
      setShowAddDialog(false);
      setEditingSector(null);
      setFormData({ name: '', description: '', color: '#3b82f6' });
      onSectorsChange();
    } catch (error: any) {
      console.error('Erreur secteur:', error);
      toast.error(error.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEditSector = (sector: Sector) => {
    setEditingSector(sector);
    setFormData({
      name: sector.name,
      description: sector.description || '',
      color: sector.color,
    });
    setShowAddDialog(true);
  };

  const handleDeleteSector = async (sector: Sector) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le secteur "${sector.name}" ?`)) {
      return;
    }

    try {
      await deleteSector(sector.id);
      toast.success(`✅ Secteur "${sector.name}" supprimé`);
      if (selectedSector === sector.id) {
        onSelectSector(null);
      }
      onSectorsChange();
    } catch (error: any) {
      console.error('Erreur suppression:', error);
      toast.error(error.message || 'Erreur lors de la suppression');
    }
  };

  const openAddDialog = () => {
    setEditingSector(null);
    setFormData({ name: '', description: '', color: '#3b82f6' });
    setShowAddDialog(true);
  };

  return (
    <>
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Secteurs d'activité</h3>
          </div>
          {canManage && (
            <button
              onClick={openAddDialog}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Ajouter
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Bouton "Tous" */}
          <button
            onClick={() => onSelectSector(null)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2
              ${!selectedSector
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-md'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }
            `}
          >
            Tous les secteurs
          </button>

          {/* Tags de secteurs */}
          {sectors.map((sector) => (
            <div
              key={sector.id}
              className={`
                group relative px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2
                ${selectedSector === sector.id
                  ? 'shadow-md ring-2 ring-offset-2'
                  : 'hover:shadow-sm'
                }
              `}
              style={{
                backgroundColor: selectedSector === sector.id ? sector.color : `${sector.color}20`,
                color: selectedSector === sector.id ? '#ffffff' : sector.color,
                ringColor: sector.color,
              }}
            >
              <button
                onClick={() => onSelectSector(sector.id)}
                className="flex items-center gap-2"
              >
                <span>{sector.name}</span>
              </button>
              
              {canManage && (
                <div className="flex items-center gap-1 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditSector(sector);
                    }}
                    className="p-1 rounded hover:bg-black/10 transition-colors"
                    title="Modifier"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSector(sector);
                    }}
                    className="p-1 rounded hover:bg-black/10 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}

          {sectors.length === 0 && (
            <p className="text-sm text-slate-500 dark:text-slate-400 italic">
              Aucun secteur créé. {canManage && 'Cliquez sur "Ajouter" pour en créer un.'}
            </p>
          )}
        </div>
      </div>

      {/* Dialog d'ajout/modification */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {editingSector ? 'Modifier le secteur' : 'Nouveau secteur'}
              </h2>
              <button
                onClick={() => {
                  setShowAddDialog(false);
                  setEditingSector(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSector} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nom du secteur *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Santé, Éducation, Infrastructure..."
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Description optionnelle..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Couleur
                </label>
                <div className="flex gap-3 items-center">
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="h-10 w-20 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                  />
                  <div className="flex-1 flex gap-2">
                    {['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899'].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`w-8 h-8 rounded-lg border-2 transition-all ${
                          formData.color === color ? 'border-slate-900 dark:border-slate-100 scale-110' : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddDialog(false);
                    setEditingSector(null);
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingSector ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
