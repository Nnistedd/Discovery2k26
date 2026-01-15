import { useState, useEffect } from 'react';
import { Trash2, RotateCcw, XCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { toast } from 'sonner';
import {
  getTrashItems,
  restoreFromTrash,
  permanentlyDeleteFromTrash,
  emptyTrash,
  TrashItem,
} from '@/lib/local-db';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/app/components/ui/alert-dialog';

interface TrashProps {
  onNavigate: (page: string) => void;
}

export function Trash({ onNavigate }: TrashProps) {
  const [trashItems, setTrashItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    loadTrash();
  }, []);

  const loadTrash = async () => {
    setLoading(true);
    try {
      const items = await getTrashItems();
      setTrashItems(items);
    } catch (error) {
      console.error('Erreur chargement corbeille:', error);
      toast.error('Erreur lors du chargement de la corbeille');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (trashItemId: string, itemName: string) => {
    setRestoring(trashItemId);
    try {
      await restoreFromTrash(trashItemId);
      toast.success(`"${itemName}" a été restauré avec succès`);
      await loadTrash();
    } catch (error) {
      console.error('Erreur restauration:', error);
      toast.error('Erreur lors de la restauration');
    } finally {
      setRestoring(null);
    }
  };

  const handlePermanentDelete = async (trashItemId: string, itemName: string) => {
    setDeleting(trashItemId);
    try {
      await permanentlyDeleteFromTrash(trashItemId);
      toast.success(`"${itemName}" a été supprimé définitivement`);
      await loadTrash();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Erreur lors de la suppression');
    } finally {
      setDeleting(null);
    }
  };

  const handleEmptyTrash = async () => {
    try {
      await emptyTrash();
      toast.success('La corbeille a été vidée');
      await loadTrash();
    } catch (error) {
      console.error('Erreur vidage corbeille:', error);
      toast.error('Erreur lors du vidage de la corbeille');
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'project':
        return 'Projet';
      case 'deliverable':
        return 'Livrable';
      case 'user':
        return 'Utilisateur';
      default:
        return type;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors = {
      project: 'bg-blue-100 text-blue-700',
      deliverable: 'bg-green-100 text-green-700',
      user: 'bg-purple-100 text-purple-700',
    };
    return (
      <Badge className={colors[type] || 'bg-slate-100 text-slate-700'}>
        {getTypeLabel(type)}
      </Badge>
    );
  };

  const getItemName = (item: TrashItem) => {
    if (item.itemData?.name) {
      return item.itemData.name;
    } else if (item.itemData?.fileName) {
      return item.itemData.fileName;
    } else if (item.itemData?.title) {
      return item.itemData.title;
    }
    return 'Élément sans nom';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Corbeille</h1>
          <p className="text-slate-500 mt-1">
            Gérez les éléments supprimés ({trashItems.length})
          </p>
        </div>
        {trashItems.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Vider la corbeille
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Vider la corbeille ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Cette action est irréversible. Tous les éléments de la corbeille seront
                  définitivement supprimés ({trashItems.length} élément{trashItems.length > 1 ? 's' : ''}).
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleEmptyTrash}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Vider définitivement
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Info Card */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-amber-900">
                <strong>Information:</strong> Les éléments de la corbeille peuvent être restaurés
                ou supprimés définitivement. Les éléments restent dans la corbeille jusqu'à ce que
                vous les supprimiez manuellement.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trash Items */}
      {trashItems.length === 0 ? (
        <Card>
          <CardContent className="p-12">
            <div className="text-center">
              <Trash2 className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                La corbeille est vide
              </h3>
              <p className="text-slate-500 mb-6">
                Aucun élément supprimé pour le moment.
              </p>
              <Button onClick={() => onNavigate('dashboard')}>
                Retour au dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {trashItems.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Trash2 className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-slate-900 truncate">
                          {getItemName(item)}
                        </h3>
                        {getTypeBadge(item.type)}
                      </div>
                      {item.itemData?.description && (
                        <p className="text-sm text-slate-600 mb-2 line-clamp-2">
                          {item.itemData.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>
                          Supprimé {formatDistanceToNow(new Date(item.deletedAt), {
                            addSuffix: true,
                            locale: fr,
                          })}
                        </span>
                        {item.deletedBy && (
                          <span className="text-slate-400">
                            par {item.deletedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRestore(item.id, getItemName(item))}
                      disabled={restoring === item.id}
                    >
                      {restoring === item.id ? (
                        <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mr-2" />
                      ) : (
                        <RotateCcw className="w-4 h-4 mr-2" />
                      )}
                      Restaurer
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={deleting === item.id}
                        >
                          {deleting === item.id ? (
                            <div className="w-4 h-4 border-2 border-white border-t-red-300 rounded-full animate-spin mr-2" />
                          ) : (
                            <XCircle className="w-4 h-4 mr-2" />
                          )}
                          Supprimer
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Supprimer définitivement ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer définitivement "{getItemName(item)}" ?
                            Cette action est irréversible.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handlePermanentDelete(item.id, getItemName(item))}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Supprimer définitivement
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
