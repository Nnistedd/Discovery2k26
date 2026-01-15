import { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Plus,
  Calendar,
  User,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Brain,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import { FileUploadAdvanced } from '@/app/components/FileUploadAdvanced';
import {
  getAllDeliverables,
  createDeliverable,
  updateDeliverable,
  deleteDeliverable,
  getProjects,
  type Deliverable,
  type Project
} from '@/lib/local-db';
import {
  canCreateDeliverable,
  canEditDeliverable,
  canDeleteDeliverable,
  canUploadFile,
  canDownloadFile,
  getPermissionErrorMessage
} from '@/lib/permissions';
import { downloadFile } from '@/lib/file-validation';
import { type DocumentAnalysis } from '@/lib/ai-service';

interface DeliverablesManagementAdvancedProps {
  projectId: string;
  currentUser: {
    id: string;
    role: 'super-admin' | 'admin' | 'client';
  };
}

export function DeliverablesManagementAdvanced({
  projectId,
  currentUser
}: DeliverablesManagementAdvancedProps) {
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState<Deliverable | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedAnalysis, setExpandedAnalysis] = useState<Record<string, boolean>>({});

  // Formulaire de création
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    format: 'PDF',
    startDate: '',
    deadline: '',
    responsibleId: currentUser.id
  });

  const toggleAnalysis = (deliverableId: string) => {
    setExpandedAnalysis(prev => ({
      ...prev,
      [deliverableId]: !prev[deliverableId]
    }));
  };

  const getDocumentTypeLabel = (type: string) => {
    const labels = {
      'financial': '💰 Document Financier',
      'technical': '🔧 Document Technique',
      'administrative': '📋 Document Administratif',
      'other': '📄 Autre Document'
    };
    return labels[type as keyof typeof labels] || '📄 Document';
  };

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const allDeliverables = await getAllDeliverables();
      const projectDeliverables = allDeliverables.filter(d => d.projectId === projectId);
      setDeliverables(projectDeliverables);

      const projects = await getProjects();
      const currentProject = projects.find(p => p.id === projectId);
      setProject(currentProject || null);
    } catch (error) {
      console.error('Erreur chargement:', error);
      toast.error('Erreur lors du chargement des livrables');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDeliverable = async () => {
    if (!project) {
      toast.error('Projet non trouvé');
      return;
    }

    if (!canCreateDeliverable(currentUser, project)) {
      toast.error(getPermissionErrorMessage('createDeliverable'));
      return;
    }

    if (!formData.name || !formData.deadline) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Validation : la date de début du livrable ne peut pas être antérieure à la date de début du projet
    const deliverableStartDate = new Date(formData.startDate || new Date().toISOString());
    const projectStartDate = new Date(project.startDate);
    
    if (deliverableStartDate < projectStartDate) {
      toast.error(`❌ La date de début du livrable ne peut pas être antérieure à la date de début du projet (${new Date(project.startDate).toLocaleDateString('fr-FR')})`);
      return;
    }

    // Validation : la date de fin ne peut pas être antérieure à la date de début
    const deliverableDeadline = new Date(formData.deadline);
    if (deliverableDeadline < deliverableStartDate) {
      toast.error('❌ La date limite ne peut pas être antérieure à la date de début du livrable');
      return;
    }

    // Validation : la date limite ne peut pas dépasser la date de fin du projet
    const projectEndDate = new Date(project.endDate);
    if (deliverableDeadline > projectEndDate) {
      toast.error(`❌ La date limite du livrable ne peut pas dépasser la date de fin du projet (${new Date(project.endDate).toLocaleDateString('fr-FR')})`);
      return;
    }

    try {
      await createDeliverable({
        projectId,
        name: formData.name,
        description: formData.description,
        format: formData.format,
        startDate: formData.startDate || new Date().toISOString(),
        deadline: formData.deadline,
        responsibleId: formData.responsibleId,
        status: 'pending'
      });

      toast.success('✅ Livrable créé avec succès');
      setShowCreateForm(false);
      setFormData({
        name: '',
        description: '',
        format: 'PDF',
        startDate: '',
        deadline: '',
        responsibleId: currentUser.id
      });
      loadData();
    } catch (error) {
      console.error('Erreur création:', error);
      toast.error('Erreur lors de la création du livrable');
    }
  };

  const handleUploadClick = (deliverable: Deliverable) => {
    if (!project) return;

    if (!canUploadFile(currentUser, deliverable, project)) {
      toast.error(getPermissionErrorMessage('uploadFile'));
      return;
    }

    setSelectedDeliverable(deliverable);
    setShowUploadModal(true);
  };

  const handleUploadComplete = async (
    fileUrl: string,
    fileName: string,
    analysis: DocumentAnalysis
  ) => {
    if (!selectedDeliverable) return;

    try {
      // Déterminer le statut basé sur la deadline
      const now = new Date();
      const deadline = new Date(selectedDeliverable.deadline);
      const status = now <= deadline ? 'on-time' : 'late';

      await updateDeliverable(selectedDeliverable.id, {
        fileName,
        fileUrl,
        uploadDate: now.toISOString(),
        status,
        // Stocker l'analyse IA complète dans le livrable
        aiAnalysis: {
          summary: analysis.summary,
          documentType: analysis.documentType,
          confidence: analysis.confidence,
          keyPoints: analysis.keyPoints,
          pageCount: analysis.pageCount,
          wordCount: analysis.wordCount
        }
      });

      toast.success(`✅ Fichier uploadé ${status === 'on-time' ? 'à temps' : 'en retard'}`);
      setShowUploadModal(false);
      setSelectedDeliverable(null);
      loadData();
    } catch (error) {
      console.error('Erreur mise à jour:', error);
      toast.error('Erreur lors de la mise à jour du livrable');
    }
  };

  const handleDownload = async (deliverable: Deliverable) => {
    if (!project) return;

    if (!canDownloadFile(currentUser, deliverable, project)) {
      toast.error(getPermissionErrorMessage('downloadFile'));
      return;
    }

    if (!deliverable.fileUrl || !deliverable.fileName) {
      toast.error('Aucun fichier disponible');
      return;
    }

    try {
      await downloadFile(deliverable.fileUrl, deliverable.fileName);
      toast.success('Téléchargement en cours...');
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    }
  };

  const handleDelete = async (deliverable: Deliverable) => {
    if (!project) return;

    if (!canDeleteDeliverable(currentUser, deliverable, project)) {
      toast.error(getPermissionErrorMessage('deleteDeliverable'));
      return;
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer le livrable "${deliverable.name}" ?`)) {
      return;
    }

    try {
      await deleteDeliverable(deliverable.id);
      toast.success('Livrable supprimé');
      loadData();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const getStatusBadge = (deliverable: Deliverable) => {
    const now = new Date();
    const deadline = new Date(deliverable.deadline);
    const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (deliverable.status === 'on-time') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 text-xs font-medium rounded-full">
          <CheckCircle2 className="w-3 h-3" />
          Reçu à temps
        </span>
      );
    }

    if (deliverable.status === 'late') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-xs font-medium rounded-full">
          <AlertCircle className="w-3 h-3" />
          Reçu en retard
        </span>
      );
    }

    // Status: pending
    if (daysRemaining < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-xs font-medium rounded-full">
          <AlertCircle className="w-3 h-3" />
          En retard ({Math.abs(daysRemaining)}j)
        </span>
      );
    } else if (daysRemaining <= 3) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200 text-xs font-medium rounded-full">
          <Clock className="w-3 h-3" />
          Urgent ({daysRemaining}j restants)
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
          <Clock className="w-3 h-3" />
          En attente ({daysRemaining}j)
        </span>
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Chargement des livrables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Livrables du projet
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {project?.name || 'Projet'}
          </p>
        </div>
        
        {project && canCreateDeliverable(currentUser, project) && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nouveau livrable
          </button>
        )}
      </div>

      {/* Formulaire de création */}
      {showCreateForm && (
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Créer un nouveau livrable
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Nom du livrable *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                placeholder="Ex: Rapport financier trimestriel"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Format attendu *
              </label>
              <select
                value={formData.format}
                onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="PDF">PDF</option>
                <option value="WORD">Word (DOC/DOCX)</option>
                <option value="EXCEL">Excel (XLS/XLSX)</option>
                <option value="POWERPOINT">PowerPoint (PPT/PPTX)</option>
                <option value="IMAGE">Image</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Date limite *
              </label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Date de début
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                min={project ? project.startDate.split('T')[0] : undefined}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              {project && (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  ℹ️ Doit être entre le {new Date(project.startDate).toLocaleDateString('fr-FR')} et le {new Date(project.endDate).toLocaleDateString('fr-FR')}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                placeholder="Détails supplémentaires sur ce livrable..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleCreateDeliverable}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Créer le livrable
            </button>
          </div>
        </div>
      )}

      {/* Liste des livrables */}
      {deliverables.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-12 text-center">
          <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            Aucun livrable
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Créez votre premier livrable pour ce projet
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {deliverables.map((deliverable) => (
            <div
              key={deliverable.id}
              className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {deliverable.name}
                    </h3>
                    {getStatusBadge(deliverable)}
                  </div>
                  
                  {deliverable.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                      {deliverable.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-4 h-4" />
                      <span>Format: {deliverable.format}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>
                        Échéance: {new Date(deliverable.deadline).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    {deliverable.fileName && (
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        <span>{deliverable.fileName}</span>
                      </div>
                    )}
                  </div>

                  {deliverable.aiAnalysis && (
                    <div className="mt-4">
                      <button
                        onClick={() => toggleAnalysis(deliverable.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                      >
                        <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
                          {expandedAnalysis[deliverable.id] ? 'Masquer l\'analyse IA' : 'Afficher l\'analyse IA'}
                        </span>
                        {expandedAnalysis[deliverable.id] ? (
                          <ChevronUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        )}
                      </button>

                      {expandedAnalysis[deliverable.id] && (
                        <div className="mt-4 p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-lg space-y-4">
                          {/* Type de document */}
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                              📄 Type de document
                            </h4>
                            <div className="flex items-center justify-between">
                              <span className="text-base font-medium text-slate-900 dark:text-white">
                                {getDocumentTypeLabel(deliverable.aiAnalysis.documentType)}
                              </span>
                              <span className="text-xs px-2 py-1 bg-white dark:bg-slate-800 rounded-full text-slate-600 dark:text-slate-400">
                                Confiance: {Math.round(deliverable.aiAnalysis.confidence * 100)}%
                              </span>
                            </div>
                          </div>

                          {/* Résumé */}
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                              📝 Résumé de l'analyse
                            </h4>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {deliverable.aiAnalysis.summary}
                            </p>
                          </div>

                          {/* Points clés */}
                          {deliverable.aiAnalysis.keyPoints && deliverable.aiAnalysis.keyPoints.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                                🔍 Points clés identifiés
                              </h4>
                              <ul className="space-y-2">
                                {deliverable.aiAnalysis.keyPoints.map((point, index) => (
                                  <li key={index} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                                    <span>{point}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Métadonnées */}
                          <div className="pt-3 border-t border-purple-200 dark:border-purple-700">
                            <div className="grid grid-cols-2 gap-3 text-xs">
                              {deliverable.aiAnalysis.pageCount && (
                                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                  <FileText className="w-3 h-3" />
                                  <span>~{deliverable.aiAnalysis.pageCount} page(s)</span>
                                </div>
                              )}
                              {deliverable.aiAnalysis.wordCount && (
                                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                  <FileText className="w-3 h-3" />
                                  <span>~{deliverable.aiAnalysis.wordCount.toLocaleString()} mots</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {deliverable.status === 'pending' && project && canUploadFile(currentUser, deliverable, project) && (
                    <button
                      onClick={() => handleUploadClick(deliverable)}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      title="Upload fichier"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  )}

                  {deliverable.fileUrl && project && canDownloadFile(currentUser, deliverable, project) && (
                    <button
                      onClick={() => handleDownload(deliverable)}
                      className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      title="Télécharger"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  )}

                  {project && canDeleteDeliverable(currentUser, deliverable, project) && (
                    <button
                      onClick={() => handleDelete(deliverable)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal d'upload */}
      {showUploadModal && selectedDeliverable && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <FileUploadAdvanced
              deliverableId={selectedDeliverable.id}
              deliverableName={selectedDeliverable.name}
              expectedFormat={selectedDeliverable.format}
              onUploadComplete={handleUploadComplete}
              onCancel={() => {
                setShowUploadModal(false);
                setSelectedDeliverable(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}