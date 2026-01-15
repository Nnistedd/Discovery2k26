import { FileText, Brain, CheckCircle2 } from 'lucide-react';
import { type DocumentAnalysis } from '@/lib/ai-service';

interface AIAnalysisCardProps {
  analysis: DocumentAnalysis;
  fileName?: string;
  compact?: boolean;
}

const documentTypeIcons = {
  financial: '💰',
  technical: '🔧',
  administrative: '📋',
  other: '📄'
};

const documentTypeLabels = {
  financial: 'Document Financier',
  technical: 'Document Technique',
  administrative: 'Document Administratif',
  other: 'Autre document'
};

const documentTypeColors = {
  financial: {
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
    text: 'text-green-900 dark:text-green-100',
    badge: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
  },
  technical: {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-900 dark:text-blue-100',
    badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
  },
  administrative: {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-800',
    text: 'text-purple-900 dark:text-purple-100',
    badge: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
  },
  other: {
    bg: 'bg-slate-50 dark:bg-slate-900/20',
    border: 'border-slate-200 dark:border-slate-800',
    text: 'text-slate-900 dark:text-slate-100',
    badge: 'bg-slate-100 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300'
  }
};

export function AIAnalysisCard({ analysis, fileName, compact = false }: AIAnalysisCardProps) {
  const colors = documentTypeColors[analysis.documentType];

  if (compact) {
    return (
      <div className={`p-3 ${colors.bg} border ${colors.border} rounded-lg`}>
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span className="text-xs font-semibold text-purple-900 dark:text-purple-100">
            Analyse IA
          </span>
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${colors.badge}`}>
            {documentTypeIcons[analysis.documentType]} {documentTypeLabels[analysis.documentType]}
          </span>
        </div>
        <p className={`text-sm ${colors.text} line-clamp-2`}>
          {analysis.summary}
        </p>
      </div>
    );
  }

  return (
    <div className={`p-4 ${colors.bg} border ${colors.border} rounded-lg`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
          <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            Analyse IA du document
          </h3>
          {fileName && (
            <p className="text-xs text-slate-600 dark:text-slate-400">{fileName}</p>
          )}
        </div>
      </div>

      {/* Type de document */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Type détecté:
          </span>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${colors.badge}`}>
            <span>{documentTypeIcons[analysis.documentType]}</span>
            <span>{documentTypeLabels[analysis.documentType]}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-600 dark:text-slate-400">Confiance:</span>
          <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-purple-600 dark:bg-purple-400 transition-all duration-300"
              style={{ width: `${analysis.confidence * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
            {Math.round(analysis.confidence * 100)}%
          </span>
        </div>
      </div>

      {/* Résumé */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Résumé automatique
        </h4>
        <p className={`text-sm ${colors.text} leading-relaxed`}>
          {analysis.summary}
        </p>
      </div>

      {/* Points clés */}
      {analysis.keyPoints && analysis.keyPoints.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Points clés identifiés
          </h4>
          <ul className="space-y-1.5">
            {analysis.keyPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                <span className={colors.text}>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Métadonnées */}
      {(analysis.pageCount || analysis.wordCount) && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            {analysis.pageCount && (
              <div className="flex items-center gap-1">
                <span className="font-medium">Pages:</span>
                <span>{analysis.pageCount}</span>
              </div>
            )}
            {analysis.wordCount && (
              <div className="flex items-center gap-1">
                <span className="font-medium">Mots estimés:</span>
                <span>{analysis.wordCount.toLocaleString('fr-FR')}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
