import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Calendar, Users, AlertCircle, Filter, X, FolderOpen, Tag, Pencil, UserPlus } from 'lucide-react';
import { 
  getProjects, 
  createProject, 
  updateProject, 
  deleteProject, 
  getUsers, 
  createUser,
  getSectors,
  createSector,
  type Project, 
  type User,
  type Sector 
} from '@/lib/local-db';
import { filterProjectsByPermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { SectorsBar } from '@/app/components/SectorsBar';

interface ProjectsManagementProps {
  onNavigate: (page: string, projectId?: string) => void;
  userRole: 'super-admin' | 'admin' | 'client';
  userId: string; // Ajout de l'userId
}

export function ProjectsManagement({ onNavigate, userRole, userId }: ProjectsManagementProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [showNewParticipant, setShowNewParticipant] = useState(false);
  const [showNewSector, setShowNewSector] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    participants: [] as string[],
    sectorId: '',
    status: 'active' as 'active' | 'completed' | 'on-hold',
  });

  const [newParticipantData, setNewParticipantData] = useState({
    name: '',
    email: '',
    role: 'client' as 'admin' | 'client',
    phone: '',
    organization: '',
  });

  const [newSectorData, setNewSectorData] = useState({
    name: '',
    description: '',
    color: '#3b82f6',
  });

  useEffect(() => {
    loadData();
  }, [userId]); // Ajout de userId dans les dépendances

  async function loadData() {
    try {
      setLoading(true);
      const [projectsData, usersData, sectorsData] = await Promise.all([
        getProjects(),
        getUsers(),
        getSectors(),
      ]);
      
      // Filtrer les projets selon les permissions de l'utilisateur
      const currentUser: User = usersData.find(u => u.id === userId) || {
        id: userId,
        name: '',
        email: '',
        role: userRole,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const filteredProjects = await filterProjectsByPermissions(currentUser, projectsData);
      
      setProjects(filteredProjects);
      setUsers(usersData);
      setSectors(sectorsData);
    } catch (error: any) {
      console.error('Erreur chargement:', error);
      toast.error(error.message || 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(project: Project) {
    if (userRole === 'client') {
      toast.error('Vous n\'avez pas la permission de modifier des projets');
      return;
    }
    
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description || '',
      startDate: project.startDate,
      endDate: project.endDate,
      participants: project.participants || [],
      sectorId: project.sectorId || '',
      status: project.status,
    });
    setShowDialog(true);
  }

  function handleNew() {
    if (userRole !== 'super-admin') {
      toast.error('Seul le Super Admin peut créer des projets');
      return;
    }
    setEditingProject(null);
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      participants: [],
      sectorId: '',
      status: 'active',
    });
    setShowDialog(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error('Le nom du projet est obligatoire');
      return;
    }
    
    if (!formData.startDate || !formData.endDate) {
      toast.error('Les dates de début et fin sont obligatoires');
      return;
    }
    
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      toast.error('La date de fin doit être après la date de début');
      return;
    }
    
    try {
      setSaving(true);
      
      if (editingProject) {
        await updateProject(editingProject.id, formData);
        toast.success('✅ Projet mis à jour avec succès');
      } else {
        await createProject(formData);
        toast.success('✅ Projet créé avec succès');
      }
      
      setShowDialog(false);
      await loadData();
    } catch (error: any) {
      console.error('Erreur sauvegarde projet:', error);
      toast.error(error.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: Project) {
    if (userRole !== 'super-admin') {
      toast.error('Seul le Super Admin peut supprimer des projets');
      return;
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer le projet "${project.name}" ?\n\n⚠️ Cette action supprimera également tous les livrables associés.`)) {
      return;
    }

    try {
      await deleteProject(project.id);
      toast.success('✅ Projet supprimé');
      await loadData();
    } catch (error: any) {
      console.error('Erreur suppression:', error);
      toast.error(error.message || 'Erreur lors de la suppression');
    }
  }

  async function handleCreateParticipant(e: React.FormEvent) {
    e.preventDefault();
    
    if (!newParticipantData.name.trim() || !newParticipantData.email.trim()) {
      toast.error('Le nom et l\'email sont obligatoires');
      return;
    }
    
    try {
      setSaving(true);
      const newUser = await createUser(newParticipantData);
      toast.success(`✅ Participant "${newUser.name}" créé avec succès`);
      
      // Ajouter à la liste locale
      setUsers([...users, newUser]);
      
      // Ajouter aux participants du projet
      setFormData({
        ...formData,
        participants: [...formData.participants, newUser.id],
      });
      
      // Réinitialiser et fermer
      setNewParticipantData({
        name: '',
        email: '',
        role: 'client',
        phone: '',
        organization: '',
      });
      setShowNewParticipant(false);
    } catch (error: any) {
      console.error('Erreur création participant:', error);
      toast.error(error.message || 'Erreur lors de la création');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateSector(e: React.FormEvent) {
    e.preventDefault();
    
    if (!newSectorData.name.trim()) {
      toast.error('Le nom du secteur est obligatoire');
      return;
    }
    
    try {
      setSaving(true);
      const newSector = await createSector(newSectorData);
      toast.success(`✅ Secteur "${newSector.name}" créé avec succès`);
      
      // Ajouter à la liste locale
      setSectors([...sectors, newSector]);
      
      // Sélectionner le nouveau secteur
      setFormData({
        ...formData,
        sectorId: newSector.id,
      });
      
      // Réinitialiser et fermer
      setNewSectorData({
        name: '',
        description: '',
        color: '#3b82f6',
      });
      setShowNewSector(false);
    } catch (error: any) {
      console.error('Erreur création secteur:', error);
      toast.error(error.message || 'Erreur lors de la création');
    } finally {
      setSaving(false);
    }
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      'active': 'bg-green-100 text-green-700',
      'completed': 'bg-blue-100 text-blue-700',
      'on-hold': 'bg-orange-100 text-orange-700',
    };
    
    const labels = {
      'active': 'Actif',
      'completed': 'Complété',
      'on-hold': 'En pause',
    };
    
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const matchesSector = sectorFilter === 'all' || project.sectorId === sectorFilter;
    return matchesSearch && matchesStatus && matchesSector;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement des projets...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Projets</h1>
          <p className="text-slate-500 mt-1">Gérez tous vos projets en cours</p>
        </div>
        {userRole === 'super-admin' && (
          <button
            onClick={handleNew}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Nouveau projet</span>
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Total Projets</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1">{projects.length}</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Actifs</div>
          <div className="text-2xl font-semibold text-green-600 mt-1">
            {projects.filter(p => p.status === 'active').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Complétés</div>
          <div className="text-2xl font-semibold text-blue-600 mt-1">
            {projects.filter(p => p.status === 'completed').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">En pause</div>
          <div className="text-2xl font-semibold text-orange-600 mt-1">
            {projects.filter(p => p.status === 'on-hold').length}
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
                placeholder="Rechercher un projet..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Tous les secteurs</option>
            {sectors.map(sector => (
              <option key={sector.id} value={sector.id}>{sector.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actifs</option>
            <option value="completed">Complétés</option>
            <option value="on-hold">En pause</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          const sector = sectors.find(s => s.id === project.sectorId);
          
          return (
            <div
              key={project.id}
              className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => onNavigate('project-detail', project.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FolderOpen className="w-6 h-6 text-blue-600" />
                </div>
                {getStatusBadge(project.status)}
              </div>

              <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-1">{project.name}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                {project.description || 'Aucune description'}
              </p>

              <div className="space-y-2 mb-4">
                {sector && (
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-slate-500" />
                    <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: `${sector.color}20`, color: sector.color }}>
                      {sector.name}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs">
                    {new Date(project.startDate).toLocaleDateString('fr-FR')} - {new Date(project.endDate).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users className="w-4 h-4" />
                  <span className="text-xs">{project.participants?.length || 0} participant(s)</span>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-slate-200" onClick={(e) => e.stopPropagation()}>
                {(userRole === 'super-admin' || userRole === 'admin') && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(project);
                    }}
                    className="flex-1 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <Pencil className="w-4 h-4" />
                    <span className="hidden sm:inline">Modifier</span>
                  </button>
                )}
                {userRole === 'super-admin' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(project);
                    }}
                    className="flex-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Supprimer</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Aucun projet trouvé</p>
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

      {/* Dialog Create/Edit Project */}
      {showDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl my-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingProject ? 'Modifier le projet' : 'Nouveau projet'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nom du projet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Refonte site web"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Description du projet..."
                  />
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
                      Date de fin <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-slate-700">
                      Secteur d'activité
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowNewSector(true)}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Nouveau secteur
                    </button>
                  </div>
                  <select
                    value={formData.sectorId}
                    onChange={(e) => setFormData({ ...formData, sectorId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Aucun secteur</option>
                    {sectors.map(sector => (
                      <option key={sector.id} value={sector.id}>{sector.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-slate-700">
                      Participants
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowNewParticipant(true)}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      <UserPlus className="w-3 h-3" />
                      Créer un participant
                    </button>
                  </div>
                  <div className="border border-slate-300 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {users.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-2">
                        Aucun utilisateur disponible
                      </p>
                    ) : (
                      users.map(user => (
                        <label key={user.id} className="flex items-center gap-2 py-2 hover:bg-slate-50 cursor-pointer rounded px-2">
                          <input
                            type="checkbox"
                            checked={formData.participants.includes(user.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({ ...formData, participants: [...formData.participants, user.id] });
                              } else {
                                setFormData({ ...formData, participants: formData.participants.filter(id => id !== user.id) });
                              }
                            }}
                            className="rounded"
                          />
                          <div className="flex-1">
                            <div className="text-sm font-medium">{user.name}</div>
                            <div className="text-xs text-slate-500">{user.email} • {user.role}</div>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Statut
                  </label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="active">Actif</option>
                    <option value="completed">Complété</option>
                    <option value="on-hold">En pause</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowDialog(false)}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <span>{editingProject ? 'Mettre à jour' : 'Créer'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog New Participant */}
      {showNewParticipant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Créer un nouveau participant</h3>
            
            <form onSubmit={handleCreateParticipant}>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newParticipantData.name}
                    onChange={(e) => setNewParticipantData({ ...newParticipantData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={newParticipantData.email}
                    onChange={(e) => setNewParticipantData({ ...newParticipantData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Rôle
                  </label>
                  <select
                    value={newParticipantData.role}
                    onChange={(e) => setNewParticipantData({ ...newParticipantData, role: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    value={newParticipantData.phone}
                    onChange={(e) => setNewParticipantData({ ...newParticipantData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Organisation
                  </label>
                  <input
                    type="text"
                    value={newParticipantData.organization}
                    onChange={(e) => setNewParticipantData({ ...newParticipantData, organization: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowNewParticipant(false)}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Création...' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog New Sector */}
      {showNewSector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Créer un nouveau secteur</h3>
            
            <form onSubmit={handleCreateSector}>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newSectorData.name}
                    onChange={(e) => setNewSectorData({ ...newSectorData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ex: Agriculture"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={newSectorData.description}
                    onChange={(e) => setNewSectorData({ ...newSectorData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Couleur
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={newSectorData.color}
                      onChange={(e) => setNewSectorData({ ...newSectorData, color: e.target.value })}
                      className="w-16 h-10 border border-slate-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={newSectorData.color}
                      onChange={(e) => setNewSectorData({ ...newSectorData, color: e.target.value })}
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowNewSector(false)}
                  disabled={saving}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Création...' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}