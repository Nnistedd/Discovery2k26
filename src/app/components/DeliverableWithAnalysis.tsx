import { useState } from 'react';
import { FileText, Download, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { type Deliverable } from '@/lib/local-db';
import { AIAnalysisCard } from '@/app/components/AIAnalysisCard';
import { toast } from 'sonner';

interface DeliverableWithAnalysisProps {
  deliverable: Deliverable;
  projectName?: string;
  responsibleName?: string;
}

const documentTypeIcons = {
  financial: '💰',
  technical: '🔧',
  administrative: '📋',
  other: '📄'
};

const documentTypeLabels = {
  financial: 'Financier',
  technical: 'Technique',
  administrative: 'Administratif',
  other: 'Autre'
};

export function DeliverableWithAnalysis({ 
  deliverable, 
  projectName, 
  responsibleName 
}: DeliverableWithAnalysisProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!deliverable.aiAnalysis) {
    return null; // Ne rien afficher si pas d'analyse IA
  }

  const { aiAnalysis } = deliverable;
  const statusColors = {
    'pending': 'bg-orange-100 text-orange-700 border-orange-200',
    'on-time': 'bg-green-100 text-green-700 border-green-200',
    'late': 'bg-red-100 text-red-700 border-red-200'
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Header - Toujours visible */}
      <div 
        className="p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex-shrink-0">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {deliverable.name}
                </h3>
                {projectName && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                    {projectName}
                  </p>
                )}
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Badge Type de document */}
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-medium rounded">
                <span>{documentTypeIcons[aiAnalysis.documentType]}</span>
                <span>{documentTypeLabels[aiAnalysis.documentType]}</span>
              </span>

              {/* Badge Statut */}
              <span className={`px-2 py-1 text-xs font-medium rounded border ${statusColors[deliverable.status]}`}>
                {deliverable.status === 'pending' && 'En attente'}
                {deliverable.status === 'on-time' && 'Reçu à temps'}
                {deliverable.status === 'late' && 'Reçu en retard'}
              </span>

              {/* Badge Format */}
              <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded uppercase">
                {deliverable.format}
              </span>

              {/* Badge Confiance IA */}
              <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-medium rounded">
                {Math.round(aiAnalysis.confidence * 100)}% confiance
              </span>
            </div>
          </div>

          {/* Actions & Toggle */}
          <div className="flex items-center gap-2">
            {deliverable.fileUrl && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const link = document.createElement('a');
                  link.href = deliverable.fileUrl;
                  link.download = deliverable.fileName || 'fichier';
                  link.click();
                  toast.success(`📥 Téléchargement démarré`);
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="Télécharger"
              >
                <Download className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              </button>
            )}
            <button
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              title={isExpanded ? "Masquer l'analyse" : "Voir l'analyse"}
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Détails expandables - Analyse IA */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-200 dark:border-slate-700">
          <div className="pt-4">
            {/* Informations du fichier */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
              {deliverable.fileName && (
                <div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Fichier:</span>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {deliverable.fileName}
                  </p>
                </div>
              )}
              {deliverable.uploadDate && (
                <div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Date d'upload:</span>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {new Date(deliverable.uploadDate).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
              {deliverable.deadline && (
                <div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Échéance:</span>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {new Date(deliverable.deadline).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              )}
              {responsibleName && (
                <div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">Responsable:</span>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {responsibleName}
                  </p>
                </div>
              )}
            </div>

            {/* Analyse IA */}
            <AIAnalysisCard 
              analysis={aiAnalysis}
              fileName={deliverable.fileName || undefined}
            />
          </div>
        </div>
      )}
    </div>
  );
}
