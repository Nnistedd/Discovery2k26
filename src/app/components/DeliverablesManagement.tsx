import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, List, Search, Upload, Trash2, Clock, CheckCircle, AlertCircle, Plus, Edit, Download } from 'lucide-react';
import { 
  getProjects, 
  getAllDeliverables, 
  createDeliverable, 
  updateDeliverable,
  deleteDeliverable, 
  uploadDeliverableFile, 
  getUsers,
  type Project, 
  type Deliverable, 
  type User 
} from '@/lib/local-db';
import { validateFile, getFormatDescription, formatFileSize } from '@/lib/file-validation';
import { notifyFileUpload } from '@/lib/notification-service';
import { storeFile, downloadStoredFile } from '@/lib/file-storage';
import { FileUploadAdvanced } from '@/app/components/FileUploadAdvanced';
import { type DocumentAnalysis } from '@/lib/ai-service';
import { toast } from 'sonner';

interface DeliverablesManagementProps {
  onNavigate: (page: string) => void;
  userRole: 'super-admin' | 'admin' | 'client';
}

const FILE_TYPES = [
  { value: 'PDF', label: 'PDF' },
  { value: 'WORD', label: 'Word (DOC/DOCX)' },
  { value: 'EXCEL', label: 'Excel (XLS/XLSX)' },
  { value: 'POWERPOINT', label: 'PowerPoint (PPT/PPTX)' },
  { value: 'IMAGE', label: 'Image (JPG/PNG/GIF)' },
  { value: 'VIDEO', label: 'Vidéo (MP4/AVI/MOV)' },
  { value: 'AUDIO', label: 'Audio (MP3/WAV)' },
  { value: 'ZIP', label: 'Archive (ZIP/RAR)' },
  { value: 'TEXT', label: 'Fichier texte (TXT/CSV)' },
];

export function DeliverablesManagement({ onNavigate, userRole }: DeliverablesManagementProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [selectedDeliverable, setSelectedDeliverable] = useState<Deliverable | null>(null);
  const [showUploadConfirm, setShowUploadConfirm] = useState(false);
  const [showDeliverableDialog, setShowDeliverableDialog] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    projectId: '',
    name: '',
    description: '',
    format: '',
    startDate: '',
    deadline: '',
    responsibleId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [projectsData, deliverablesData, usersData] = await Promise.all([
        getProjects(),
        getAllDeliverables(),
        getUsers(),
      ]);
      setProjects(projectsData);
      setDeliverables(deliverablesData);
      setUsers(usersData);
    } catch (error: any) {
      console.error('Erreur chargement:', error);
      toast.error(error.message || 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  }

  function handleNew() {
    if (userRole === 'client') {
      toast.error('Vous n\'avez pas la permission de créer des livrables');
      return;
    }

    setEditingDeliverable(null);
    setFormData({
      projectId: '',
      name: '',
      description: '',
      format: '',
      startDate: '',
      deadline: '',
      responsibleId: '',
    });
    setShowDeliverableDialog(true);
  }

  function handleEdit(deliverable: Deliverable) {
    if (userRole === 'client') {
      toast.error('Vous n\'avez pas la permission de modifier des livrables');
      return;
    }

    setEditingDeliverable(deliverable);
    setFormData({
      projectId: deliverable.projectId,
      name: deliverable.name,
      description: deliverable.description || '',
      format: deliverable.format,
      startDate: deliverable.startDate,
      deadline: deliverable.deadline,
      responsibleId: deliverable.responsibleId,
    });
    setShowDeliverableDialog(true);
  }

  async function handleSaveDeliverable() {
    if (!formData.projectId || !formData.name || !formData.format) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!formData.startDate || !formData.deadline) {
      toast.error('Les dates de début et fin sont obligatoires');
      return;
    }

    if (new Date(formData.deadline) < new Date(formData.startDate)) {
      toast.error('La date limite doit être après la date de début');
      return;
    }

    if (!formData.responsibleId) {
      toast.error('Veuillez sélectionner un responsable');
      return;
    }

    // Validation : vérifier que la date de début du livrable n'est pas antérieure au projet
    const project = projects.find(p => p.id === formData.projectId);
    if (project) {
      const deliverableStartDate = new Date(formData.startDate);
      const projectStartDate = new Date(project.startDate);
      
      if (deliverableStartDate < projectStartDate) {
        toast.error(`❌ La date de début du livrable ne peut pas être antérieure à la date de début du projet (${new Date(project.startDate).toLocaleDateString('fr-FR')})`);
        return;
      }

      // Validation : la date limite ne peut pas dépasser la date de fin du projet
      const deliverableDeadline = new Date(formData.deadline);
      const projectEndDate = new Date(project.endDate);
      
      if (deliverableDeadline > projectEndDate) {
        toast.error(`❌ La date limite du livrable ne peut pas dépasser la date de fin du projet (${new Date(project.endDate).toLocaleDateString('fr-FR')})`);
        return;
      }
    }

    try {
      setSaving(true);

      if (editingDeliverable) {
        await updateDeliverable(editingDeliverable.id, formData);
        toast.success('✅ Livrable mis à jour avec succès');
      } else {
        await createDeliverable(formData);
        toast.success('✅ Livrable créé avec succès');
      }

      setShowDeliverableDialog(false);
      await loadData();
    } catch (error: any) {
      console.error('Erreur sauvegarde livrable:', error);
      toast.error(error.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(deliverable: Deliverable) {
    if (userRole === 'client') {
      toast.error('Vous n\'avez pas la permission de supprimer des livrables');
      return;
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer le livrable "${deliverable.name}" ?`)) {
      return;
    }

    try {
      await deleteDeliverable(deliverable.id);
      toast.success('✅ Livrable supprimé');
      await loadData();
    } catch (error: any) {
      console.error('Erreur suppression:', error);
      toast.error(error.message || 'Erreur lors de la suppression');
    }
  }

  function handleUploadClick(deliverable: Deliverable) {
    // Seuls les users (clients) et admins peuvent uploader
    if (userRole === 'super-admin') {
      toast.error('Les Super Admins ne peuvent pas uploader de fichiers, seulement les télécharger');
      return;
    }

    setSelectedDeliverable(deliverable);
    setUploadFile(null);
    setShowUploadConfirm(true);
  }

  async function handleConfirmUpload() {
    if (!selectedDeliverable || !uploadFile) {
      toast.error('Aucun fichier sélectionné');
      return;
    }

    // Vérifier que le format est défini
    if (!selectedDeliverable.format) {
      toast.error('Le format du livrable n\'est pas défini');
      return;
    }

    // Validation du format de fichier
    const validation = validateFile(uploadFile, selectedDeliverable.format);
    if (!validation.valid) {
      toast.error(validation.error || 'Format de fichier invalide');
      return;
    }

    try {
      setSaving(true);
      
      // En production, uploader vers Supabase Storage
      const fileUrl = URL.createObjectURL(uploadFile);
      
      await uploadDeliverableFile(
        selectedDeliverable.id,
        uploadFile.name,
        fileUrl
      );

      // Récupérer les infos du projet
      const project = projects.find(p => p.id === selectedDeliverable.projectId);
      
      // Envoyer des notifications enrichies aux admins et super-admins
      const adminUsers = users.filter(u => u.role === 'super-admin' || u.role === 'admin');
      const adminUserIds = adminUsers.map(u => u.id);
      
      await notifyFileUpload({
        targetUserIds: adminUserIds,
        targetRoles: ['super-admin', 'admin'],
        projectName: project?.name || 'Projet inconnu',
        deliverableName: selectedDeliverable.name,
        fileName: uploadFile.name,
        includeEmail: true
      });

      toast.success('✅ Fichier uploadé avec succès !');
      setShowUploadConfirm(false);
      setUploadFile(null);
      setSelectedDeliverable(null);
      await loadData();
    } catch (error: any) {
      console.error('Erreur upload:', error);
      toast.error(error.message || 'Erreur lors de l\'upload');
    } finally {
      setSaving(false);
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-orange-500" />;
      case 'on-time':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'late':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      'pending': 'bg-orange-100 text-orange-700',
      'on-time': 'bg-green-100 text-green-700',
      'late': 'bg-red-100 text-red-700',
    };
    
    const labels = {
      'pending': 'En attente',
      'on-time': 'Reçu à temps',
      'late': 'Reçu en retard',
    };
    
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const filteredDeliverables = deliverables.filter(deliverable => {
    const matchesSearch = deliverable.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || deliverable.status === statusFilter;
    const matchesProject = projectFilter === 'all' || deliverable.projectId === projectFilter;
    return matchesSearch && matchesStatus && matchesProject;
  });

  // Group by month for calendar view
  const deliverablesByMonth: { [key: string]: Deliverable[] } = {};
  filteredDeliverables.forEach(d => {
    const month = new Date(d.deadline).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' });
    if (!deliverablesByMonth[month]) {
      deliverablesByMonth[month] = [];
    }
    deliverablesByMonth[month].push(d);
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement des livrables...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Livrables</h1>
          <p className="text-slate-500 mt-1">Suivez tous vos livrables et leurs échéances</p>
        </div>
        <div className="flex gap-2">
          {(userRole === 'super-admin' || userRole === 'admin') && (
            <button
              onClick={handleNew}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Nouveau livrable</span>
            </button>
          )}
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'list' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <List className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'calendar' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Total Livrables</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1">{deliverables.length}</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">En attente</div>
          <div className="text-2xl font-semibold text-orange-600 mt-1">
            {deliverables.filter(d => d.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Reçus à temps</div>
          <div className="text-2xl font-semibold text-green-600 mt-1">
            {deliverables.filter(d => d.status === 'on-time').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">En retard</div>
          <div className="text-2xl font-semibold text-red-600 mt-1">
            {deliverables.filter(d => d.status === 'late').length}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un livrable..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Tous les projets</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="on-time">Reçus à temps</option>
            <option value="late">En retard</option>
          </select>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Livrable
                </th>
                <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden md:table-cell">
                  Projet
                </th>
                <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                  Format
                </th>
                <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Date limite
                </th>
                <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredDeliverables.map((deliverable) => {
                const project = projects.find(p => p.id === deliverable.projectId);
                const responsible = users.find(u => u.id === deliverable.responsibleId);
                
                return (
                  <tr key={deliverable.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(deliverable.status)}
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">{deliverable.name}</div>
                          {deliverable.fileName && (
                            <div className="text-xs text-slate-500 truncate">{deliverable.fileName}</div>
                          )}
                          <div className="text-xs text-slate-500 md:hidden">{project?.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm text-slate-600 hidden md:table-cell">
                      {project?.name || 'N/A'}
                    </td>
                    <td className="px-4 md:px-6 py-4 hidden sm:table-cell">
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded uppercase">
                        {deliverable.format}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm text-slate-600">
                      <div>
                        {new Date(deliverable.deadline).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      {getStatusBadge(deliverable.status)}
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        {/* Bouton Upload - seulement pour les livrables en attente et si user/admin */}
                        {deliverable.status === 'pending' && userRole !== 'super-admin' && (
                          <button
                            onClick={() => handleUploadClick(deliverable)}
                            className="p-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Upload"
                          >
                            <Upload className="w-4 h-4" />
                          </button>
                        )}
                        {/* Bouton Download - pour tous les admins/super-admins si fichier uploadé */}
                        {deliverable.fileUrl && (userRole === 'super-admin' || userRole === 'admin') && (
                          <button
                            onClick={async () => {
                              const success = downloadStoredFile(deliverable.fileUrl);
                              if (success) {
                                toast.success(`📥 Téléchargement de "${deliverable.fileName}" démarré`);
                              } else {
                                toast.error('Fichier introuvable. Il a peut-être été supprimé.');
                              }
                            }}
                            className="p-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Télécharger"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                        {/* Bouton Download pour les clients - seulement si fichier uploadé et non pending */}
                        {deliverable.fileUrl && deliverable.status !== 'pending' && userRole === 'client' && (
                          <button
                            onClick={async () => {
                              const success = downloadStoredFile(deliverable.fileUrl);
                              if (success) {
                                toast.success(`📥 Téléchargement de "${deliverable.fileName}" démarré`);
                              } else {
                                toast.error('Fichier introuvable. Il a peut-être été supprimé.');
                              }
                            }}
                            className="p-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Télécharger"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                        {(userRole === 'super-admin' || userRole === 'admin') && (
                          <>
                            <button
                              onClick={() => handleEdit(deliverable)}
                              className="p-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Modifier"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(deliverable)}
                              className="p-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredDeliverables.length === 0 && (
            <div className="text-center py-12">
              <List className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Aucun livrable trouvé</p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-2 text-blue-600 hover:text-blue-700 text-sm"
                >
                  Effacer la recherche
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="space-y-6">
          {Object.keys(deliverablesByMonth).sort((a, b) => {
            return new Date(filteredDeliverables.find(d => new Date(d.deadline).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' }) === a)?.deadline || 0).getTime() - 
                   new Date(filteredDeliverables.find(d => new Date(d.deadline).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' }) === b)?.deadline || 0).getTime();
          }).map(month => (
            <div key={month} className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-6 py-3 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  {month}
                </h3>
              </div>
              <div className="p-4 md:p-6">
                <div className="space-y-3">
                  {deliverablesByMonth[month]
                    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
                    .map(deliverable => {
                      const project = projects.find(p => p.id === deliverable.projectId);
                      const daysUntil = Math.ceil((new Date(deliverable.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                      
                      return (
                        <div
                          key={deliverable.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow gap-3"
                        >
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            {getStatusIcon(deliverable.status)}
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-slate-900 truncate">{deliverable.name}</div>
                              <div className="text-sm text-slate-600 truncate">{project?.name}</div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <div className="text-right">
                              <div className="text-sm font-medium text-slate-900">
                                {new Date(deliverable.deadline).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'short'
                                })}
                              </div>
                              {deliverable.status === 'pending' && (
                                <div className={`text-xs ${daysUntil < 0 ? 'text-red-600' : daysUntil <= 3 ? 'text-orange-600' : 'text-slate-500'}`}>
                                  {daysUntil < 0 
                                    ? `${Math.abs(daysUntil)}j de retard`
                                    : daysUntil === 0
                                    ? "Aujourd'hui"
                                    : `Dans ${daysUntil}j`
                                  }
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusBadge(deliverable.status)}
                              {deliverable.status === 'pending' && (
                                <button
                                  onClick={() => handleUploadClick(deliverable)}
                                  className="p-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Upload className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          ))}
          
          {Object.keys(deliverablesByMonth).length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
              <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">Aucun livrable trouvé</p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-2 text-blue-600 hover:text-blue-700 text-sm"
                >
                  Effacer la recherche
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Dialog Create/Edit Deliverable */}
      {showDeliverableDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl my-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingDeliverable ? 'Modifier le livrable' : 'Nouveau livrable'}
            </h2>
            
            <div>
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Projet <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.projectId}
                    onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sélectionner un projet</option>
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>{project.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nom du livrable <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Maquettes Desktop"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Description du livrable..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Type de fichier attendu <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.format}
                    onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sélectionner un type</option>
                    {FILE_TYPES.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Date de début <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Date limite <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Responsable <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.responsibleId}
                    onChange={(e) => setFormData({ ...formData, responsibleId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sélectionner un responsable</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowDeliverableDialog(false)}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSaveDeliverable}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <span>{editingDeliverable ? 'Mettre à jour' : 'Créer'}</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Advanced Dialog with AI Analysis */}
      {showUploadConfirm && selectedDeliverable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl my-8">
            <FileUploadAdvanced
              deliverableId={selectedDeliverable.id}
              deliverableName={selectedDeliverable.name}
              expectedFormat={selectedDeliverable.format}
              onUploadComplete={async (fileUrl, fileName, analysis) => {
                try {
                  // Uploader avec l'analyse IA
                  await uploadDeliverableFile(
                    selectedDeliverable.id,
                    fileName,
                    fileUrl,
                    analysis
                  );

                  // Récupérer les infos du projet
                  const project = projects.find(p => p.id === selectedDeliverable.projectId);
                  
                  // Envoyer des notifications enrichies aux admins et super-admins
                  const adminUsers = users.filter(u => u.role === 'super-admin' || u.role === 'admin');
                  const adminUserIds = adminUsers.map(u => u.id);
                  
                  await notifyFileUpload({
                    targetUserIds: adminUserIds,
                    targetRoles: ['super-admin', 'admin'],
                    projectName: project?.name || 'Projet inconnu',
                    deliverableName: selectedDeliverable.name,
                    fileName,
                    analysis,
                    includeEmail: true
                  });

                  toast.success('✅ Fichier uploadé et analysé avec succès !');
                  setShowUploadConfirm(false);
                  setSelectedDeliverable(null);
                  await loadData();
                } catch (error: any) {
                  console.error('Erreur lors de l\'upload:', error);
                  toast.error(error.message || 'Erreur lors de l\'upload');
                }
              }}
              onCancel={() => {
                setShowUploadConfirm(false);
                setSelectedDeliverable(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}