import { Brain, CheckCircle2, Zap, AlertCircle, FileText, BarChart3, Percent, Clock, ArrowRight } from 'lucide-react';
import { type DocumentAnalysis } from '@/lib/ai-service';
import { Progress } from '@/app/components/ui/progress';

interface AIAnalysisDisplayProps {
  analysis: DocumentAnalysis;
  fileName: string;
  isLoading?: boolean;
  showSummary?: boolean;
}

const documentTypeInfo = {
  financial: {
    label: 'Document Financier',
    emoji: '💰',
    color: 'from-green-500 to-emerald-600',
    bgLight: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-800',
    textColor: 'text-green-900 dark:text-green-100',
    iconBg: 'bg-green-100 dark:bg-green-900/40',
    icon: '💼',
  },
  technical: {
    label: 'Document Technique',
    emoji: '🔧',
    color: 'from-blue-500 to-cyan-600',
    bgLight: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    textColor: 'text-blue-900 dark:text-blue-100',
    iconBg: 'bg-blue-100 dark:bg-blue-900/40',
    icon: '⚙️',
  },
  administrative: {
    label: 'Document Administratif',
    emoji: '📋',
    color: 'from-orange-500 to-amber-600',
    bgLight: 'bg-orange-50 dark:bg-orange-900/20',
    borderColor: 'border-orange-200 dark:border-orange-800',
    textColor: 'text-orange-900 dark:text-orange-100',
    iconBg: 'bg-orange-100 dark:bg-orange-900/40',
    icon: '📄',
  },
  other: {
    label: 'Autre Document',
    emoji: '📄',
    color: 'from-slate-500 to-gray-600',
    bgLight: 'bg-slate-50 dark:bg-slate-900/20',
    borderColor: 'border-slate-200 dark:border-slate-800',
    textColor: 'text-slate-900 dark:text-slate-100',
    iconBg: 'bg-slate-100 dark:bg-slate-900/40',
    icon: '📑',
  }
};

export function AIAnalysisDisplay({
  analysis,
  fileName,
  isLoading = false,
  showSummary = true
}: AIAnalysisDisplayProps) {
  const typeInfo = documentTypeInfo[analysis.documentType];
  const confidencePercent = Math.round(analysis.confidence * 100);

  if (isLoading) {
    return (
      <div className={`p-6 ${typeInfo.bgLight} border ${typeInfo.borderColor} rounded-xl`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="animate-pulse">
            <Brain className={`w-6 h-6 text-purple-600 dark:text-purple-400`} />
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-bold ${typeInfo.textColor}`}>
              Analyse IA en cours...
            </h3>
            <p className="text-sm opacity-75">Génération du résumé et classification du document</p>
          </div>
          <Clock className="w-5 h-5 animate-spin text-purple-600 dark:text-purple-400" />
        </div>
        <div className="h-2 bg-gradient-to-r from-purple-400 via-pink-500 to-purple-600 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full w-full animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 ${typeInfo.bgLight} border-2 ${typeInfo.borderColor} rounded-xl`}>
      {/* Header avec Type de Document */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1">
            {/* Icon */}
            <div className={`p-3 ${typeInfo.iconBg} rounded-lg flex-shrink-0`}>
              <span className="text-2xl">{typeInfo.emoji}</span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <h3 className={`text-xl font-bold ${typeInfo.textColor}`}>
                  {typeInfo.label}
                </h3>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${typeInfo.bgLight} ${typeInfo.borderColor} border`}>
                  Détecté
                </span>
              </div>
              <p className="text-sm opacity-75 truncate">
                {fileName}
              </p>
            </div>
          </div>

          {/* Confidence Score */}
          <div className="text-right flex-shrink-0">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/50 dark:bg-slate-800/50 rounded-lg backdrop-blur-sm border border-white/20 dark:border-slate-700/20">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="text-2xl font-bold">{confidencePercent}%</span>
            </div>
            <p className="text-xs opacity-60 mt-1">Confiance</p>
          </div>
        </div>
      </div>

      {/* Confidence Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Niveau de confiance</span>
          <span className="text-xs px-2 py-1 rounded-full bg-white/50 dark:bg-slate-800/50">
            {confidencePercent > 85 ? '✅ Très élevé' : confidencePercent > 70 ? '⚠️ Bon' : '⚠️ À vérifier'}
          </span>
        </div>
        <Progress value={analysis.confidence * 100} className="h-2" />
      </div>

      {/* Key Metrics */}
      {(analysis.pageCount || analysis.wordCount) && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {analysis.pageCount && (
            <div className="p-3 bg-white/40 dark:bg-slate-900/40 rounded-lg border border-white/30 dark:border-slate-700/30 backdrop-blur-sm">
              <div className="text-2xl font-bold">{analysis.pageCount}</div>
              <div className="text-xs opacity-75">Page{analysis.pageCount > 1 ? 's' : ''}</div>
            </div>
          )}
          {analysis.wordCount && (
            <div className="p-3 bg-white/40 dark:bg-slate-900/40 rounded-lg border border-white/30 dark:border-slate-700/30 backdrop-blur-sm">
              <div className="text-2xl font-bold">{Math.round(analysis.wordCount / 1000)}</div>
              <div className="text-xs opacity-75">K mots</div>
            </div>
          )}
        </div>
      )}

      {/* Summary Section */}
      {showSummary && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4" />
            <h4 className="font-semibold text-sm">Résumé IA</h4>
          </div>
          <p className={`text-sm leading-relaxed p-3 bg-white/30 dark:bg-slate-900/30 rounded-lg border border-white/20 dark:border-slate-700/20 backdrop-blur-sm`}>
            {analysis.summary}
          </p>
        </div>
      )}

      {/* Key Points Section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-4 h-4" />
          <h4 className="font-semibold text-sm">Points clés détectés</h4>
        </div>
        <div className="space-y-2">
          {analysis.keyPoints.map((point, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-3 bg-white/30 dark:bg-slate-900/30 rounded-lg border border-white/20 dark:border-slate-700/20 backdrop-blur-sm hover:bg-white/50 dark:hover:bg-slate-900/50 transition-colors"
            >
              <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0 opacity-50" />
              <span className="text-sm flex-1">{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Confidence Status */}
      <div className="mt-6 p-3 rounded-lg bg-gradient-to-r from-white/20 to-white/10 dark:from-slate-900/20 dark:to-slate-900/10 border border-white/30 dark:border-slate-700/30">
        <div className="flex items-center gap-2">
          {confidencePercent > 85 ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-xs text-green-700 dark:text-green-300">
                Classification très fiable
              </span>
            </>
          ) : confidencePercent > 70 ? (
            <>
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs text-amber-700 dark:text-amber-300">
                Revérifier la classification si nécessaire
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="text-xs text-red-700 dark:text-red-300">
                Classification à valider manuellement
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
