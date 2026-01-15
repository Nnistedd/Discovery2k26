import { useState, useEffect } from 'react';
import { FileText, Download, Search, Filter, Calendar, File, Building2, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getAllDeliverables, getProjects, type Deliverable, type Project } from '@/lib/local-db';
import { formatFileSize } from '@/lib/file-validation';
import { type DocumentAnalysis } from '@/lib/ai-service';

interface MyUploadsProps {
  userRole: 'super-admin' | 'admin' | 'client';
  userId?: string;
  onNavigate?: (page: string) => void;
}

type SortField = 'date' | 'type' | 'sector' | 'name';
type SortOrder = 'asc' | 'desc';

interface FileWithMetadata extends Deliverable {
  projectName: string;
  projectSector?: string;
  uploadDate: string;
}

export function MyUploads({ userRole, userId }: MyUploadsProps) {
  const [files, setFiles] = useState<FileWithMetadata[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<FileWithMetadata[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterSector, setFilterSector] = useState<string>('all');
  const [selectedFile, setSelectedFile] = useState<FileWithMetadata | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Recharger les données au montage et à chaque fois que refreshKey change
  useEffect(() => {
    loadFiles();
  }, [refreshKey]);

  // Recharger automatiquement toutes les 5 secondes si on est sur cette page
  useEffect(() => {
    const interval = setInterval(() => {
      loadFiles();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [files, searchTerm, sortField, sortOrder, filterType, filterSector]);

  async function loadFiles() {
    try {
      const [deliverables, projectsData] = await Promise.all([
        getAllDeliverables(),
        getProjects()
      ]);

      setProjects(projectsData);

      // Ne garder que les fichiers uploadés (avec fileUrl)
      const uploadedFiles = deliverables
        .filter(d => d.fileUrl && d.fileName)
        .map(d => {
          const project = projectsData.find(p => p.id === d.projectId);
          // Utiliser aiAnalysis pour l'analyse et l'assigner à analysis pour compatibilité
          const analysis = d.aiAnalysis || d.analysis;
          return {
            ...d,
            analysis, // Normaliser sous le nom "analysis"
            projectName: project?.name || 'Projet inconnu',
            projectSector: project?.sectorId ? projectsData.find(p => p.id === d.projectId)?.sectorId : undefined,
            uploadDate: d.uploadedAt || d.uploadDate || d.updatedAt || new Date().toISOString(),
          };
        });

      // Vérifier s'il y a de nouveaux fichiers
      const hasNewFiles = uploadedFiles.length > files.length;
      
      setFiles(uploadedFiles);
      
      // Afficher un toast seulement s'il y a de nouveaux fichiers et que ce n'est pas le premier chargement
      if (hasNewFiles && files.length > 0) {
        toast.success('🔄 Nouveaux fichiers détectés !', {
          duration: 2000,
        });
      }
    } catch (error) {
      console.error('Erreur chargement fichiers:', error);
      if (files.length === 0) {
        toast.error('Impossible de charger les fichiers');
      }
    } finally {
      setLoading(false);
    }
  }

  function applyFiltersAndSort() {
    let result = [...files];

    // Recherche
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      result = result.filter(f =>
        f.fileName?.toLowerCase().includes(search) ||
        f.name.toLowerCase().includes(search) ||
        f.projectName.toLowerCase().includes(search)
      );
    }

    // Filtre par type de fichier
    if (filterType !== 'all') {
      result = result.filter(f => f.format === filterType);
    }

    // Filtre par secteur
    if (filterSector !== 'all') {
      result = result.filter(f => f.projectSector === filterSector);
    }

    // Tri
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'date':
          comparison = new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime();
          break;
        case 'type':
          comparison = (a.format || '').localeCompare(b.format || '');
          break;
        case 'sector':
          comparison = (a.projectSector || '').localeCompare(b.projectSector || '');
          break;
        case 'name':
          comparison = (a.fileName || '').localeCompare(b.fileName || '');
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredFiles(result);
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  }

  function handleDownload(file: FileWithMetadata) {
    try {
      const link = document.createElement('a');
      link.href = file.fileUrl!;
      link.download = file.fileName || 'fichier';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`📥 Téléchargement de "${file.fileName}" démarré`);
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      toast.error('Erreur lors du téléchargement');
    }
  }

  function getDocumentTypeLabel(analysis?: DocumentAnalysis) {
    if (!analysis) return { label: 'Non analysé', color: 'bg-gray-100 text-gray-700', icon: '📄' };

    const types = {
      financial: { label: 'Financier', color: 'bg-green-100 text-green-700', icon: '💰' },
      technical: { label: 'Technique', color: 'bg-blue-100 text-blue-700', icon: '🔧' },
      administrative: { label: 'Administratif', color: 'bg-purple-100 text-purple-700', icon: '📋' },
      other: { label: 'Autre', color: 'bg-gray-100 text-gray-700', icon: '📄' }
    };

    return types[analysis.documentType] || types.other;
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  // Récupérer les types et secteurs uniques pour les filtres
  const uniqueTypes = [...new Set(files.map(f => f.format))].filter(Boolean);
  const uniqueSectors = [...new Set(files.map(f => f.projectSector))].filter(Boolean);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement des fichiers...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">
              {userRole === 'super-admin' ? 'Tous les fichiers' : 'Mes fichiers uploadés'}
            </h1>
            <p className="text-slate-500 mt-1">
              Gérez et téléchargez vos fichiers uploadés
            </p>
          </div>
          <button
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            title="Actualiser"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Total fichiers</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1">{files.length}</div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Financiers</div>
          <div className="text-2xl font-semibold text-green-600 mt-1">
            {files.filter(f => f.analysis?.documentType === 'financial').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Techniques</div>
          <div className="text-2xl font-semibold text-blue-600 mt-1">
            {files.filter(f => f.analysis?.documentType === 'technical').length}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="text-sm text-slate-500">Administratifs</div>
          <div className="text-2xl font-semibold text-purple-600 mt-1">
            {files.filter(f => f.analysis?.documentType === 'administrative').length}
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Recherche */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un fichier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filtre par type */}
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tous les types</option>
              {uniqueTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Filtre par secteur */}
          <div>
            <select
              value={filterSector}
              onChange={(e) => setFilterSector(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tous les secteurs</option>
              {uniqueSectors.map(sector => (
                <option key={sector} value={sector}>{sector}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Liste des fichiers */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    <span>Fichier</span>
                    <SortIcon field="name" />
                  </div>
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 hidden md:table-cell"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center gap-2">
                    <span>Type</span>
                    <SortIcon field="type" />
                  </div>
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 hidden lg:table-cell"
                  onClick={() => handleSort('sector')}
                >
                  <div className="flex items-center gap-2">
                    <span>Secteur</span>
                    <SortIcon field="sector" />
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                  Analyse IA
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-2">
                    <span>Date</span>
                    <SortIcon field="date" />
                  </div>
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredFiles.map((file) => {
                const docType = getDocumentTypeLabel(file.analysis);
                return (
                  <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">{file.fileName}</div>
                          <div className="text-xs text-slate-500 truncate">{file.projectName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded uppercase">
                        {file.format}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 hidden lg:table-cell">
                      {file.projectSector ? (
                        <div className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          <span>{file.projectSector}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">Non spécifié</span>
                      )}
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <span className={`px-2 py-1 text-xs rounded font-medium ${docType.color}`}>
                        {docType.icon} {docType.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(file.uploadDate).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedFile(file)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Voir détails"
                        >
                          <AlertCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownload(file)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Télécharger"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredFiles.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Aucun fichier trouvé</p>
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

      {/* Modal détails du fichier */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900">Détails du fichier</h2>
              <button
                onClick={() => setSelectedFile(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Info fichier */}
              <div className="p-4 bg-slate-50 rounded-lg">
                <h3 className="font-semibold text-slate-900 mb-3">📄 Informations</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Nom:</span>
                    <span className="text-slate-900 font-medium">{selectedFile.fileName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Projet:</span>
                    <span className="text-slate-900 font-medium">{selectedFile.projectName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Format:</span>
                    <span className="text-slate-900 font-medium">{selectedFile.format}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Date d'upload:</span>
                    <span className="text-slate-900 font-medium">
                      {new Date(selectedFile.uploadDate).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  {selectedFile.projectSector && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Secteur:</span>
                      <span className="text-slate-900 font-medium">{selectedFile.projectSector}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Analyse IA */}
              {selectedFile.analysis && (
                <>
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                    <h3 className="font-semibold text-purple-900 mb-2">🤖 Type de document</h3>
                    <div className="flex items-center gap-2">
                      {getDocumentTypeLabel(selectedFile.analysis).icon}
                      <span className="font-medium">
                        {getDocumentTypeLabel(selectedFile.analysis).label}
                      </span>
                      <span className="text-xs text-purple-600">
                        ({Math.round(selectedFile.analysis.confidence * 100)}% de confiance)
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h3 className="font-semibold text-blue-900 mb-2">📝 Résumé</h3>
                    <p className="text-sm text-blue-800 leading-relaxed">
                      {selectedFile.analysis.summary}
                    </p>
                  </div>

                  {selectedFile.analysis.keyPoints && selectedFile.analysis.keyPoints.length > 0 && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h3 className="font-semibold text-green-900 mb-3">🔍 Points clés</h3>
                      <ul className="space-y-2">
                        {selectedFile.analysis.keyPoints.map((point, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-green-800">
                            <span className="text-green-600">•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex gap-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setSelectedFile(null)}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Fermer
              </button>
              <button
                onClick={() => handleDownload(selectedFile)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Télécharger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}