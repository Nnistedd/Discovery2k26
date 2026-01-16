import { useState } from 'react';
import { Upload, FileCheck, AlertCircle, X, FileText, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { validateFile, formatFileSize, getFormatDescription, type FileValidationResult } from '@/lib/file-validation';
import { analyzeDocument, type DocumentAnalysis } from '@/lib/ai-service';
import { storeFile } from '@/lib/file-storage';

interface FileUploadAdvancedProps {
  deliverableId: string;
  deliverableName: string;
  expectedFormat: string;
  onUploadComplete: (fileUrl: string, fileName: string, analysis: DocumentAnalysis) => void;
  onCancel: () => void;
}

type UploadStep = 'select' | 'validating' | 'analyzing' | 'uploading' | 'complete' | 'error';

export function FileUploadAdvanced({
  deliverableId,
  deliverableName,
  expectedFormat,
  onUploadComplete,
  onCancel
}: FileUploadAdvancedProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<FileValidationResult | null>(null);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState<UploadStep>('select');

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    if (!file) {
      return;
    }

    setSelectedFile(file);
    setCurrentStep('validating');

    // Étape 1: Validation stricte du format
    const validationResult = validateFile(file, expectedFormat);
    setValidation(validationResult);

    if (!validationResult.valid) {
      setCurrentStep('error');
      toast.error(validationResult.error || 'Fichier non valide');
      return;
    }

    toast.success('Format validé avec succès');

    // Étape 2: Analyse IA du document
    setCurrentStep('analyzing');
    
    try {
      const documentAnalysis = await analyzeDocument(file);
      setAnalysis(documentAnalysis);
      toast.success(`Document analysé: ${documentAnalysis.documentType}`);
      
      // Passer automatiquement à l'étape d'upload
      handleUpload(file, documentAnalysis);
    } catch (error) {
      console.error('Erreur analyse IA:', error);
      toast.error('Erreur lors de l\'analyse du document');
      setCurrentStep('error');
    }
  };

  const handleUpload = async (file: File, docAnalysis: DocumentAnalysis) => {
    setCurrentStep('uploading');

    try {
      // Simuler la progression
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 90) {
          clearInterval(progressInterval);
        }
      }, 100);

      // Stocker le fichier en base64
      const fileId = await storeFile(file, deliverableId);
      
      // Compléter la progression
      clearInterval(progressInterval);
      setUploadProgress(100);

      setCurrentStep('complete');
      toast.success('✅ Fichier uploadé avec succès !');
      
      // Informer le composant parent
      setTimeout(() => {
        onUploadComplete(fileId, file.name, docAnalysis);
      }, 1500);
    } catch (error: any) {
      setCurrentStep('error');
      toast.error(error.message || 'Erreur lors de l\'upload');
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setValidation(null);
    setAnalysis(null);
    setUploadProgress(0);
    setCurrentStep('select');
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Upload de fichier
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {deliverableName}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* Format attendu */}
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex items-start gap-3">
            <FileCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                Format attendu
              </h4>
              <p className="text-sm text-blue-800 dark:text-blue-200 whitespace-pre-line">
                {getFormatDescription(expectedFormat)}
              </p>
            </div>
          </div>
        </div>

        {/* Zone de sélection de fichier */}
        {currentStep === 'select' && (
          <div>
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-12 h-12 text-slate-400 mb-3" />
                <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="font-semibold">Cliquez pour sélectionner</span> ou glissez-déposez
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-500">
                  Format: {expectedFormat ? expectedFormat.toUpperCase() : 'Non spécifié'}
                </p>
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                onChange={handleFileSelect}
              />
            </label>
          </div>
        )}

        {/* Validation en cours */}
        {currentStep === 'validating' && selectedFile && (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Validation du fichier...
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Vérification du format et de la taille
            </p>
          </div>
        )}

        {/* Analyse IA en cours */}
        {currentStep === 'analyzing' && selectedFile && (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-12 h-12 text-purple-600 animate-spin mb-4" />
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Analyse IA en cours...
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Génération du résumé et détection du type de document
            </p>
          </div>
        )}

        {/* Upload en cours */}
        {currentStep === 'uploading' && selectedFile && analysis && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
              <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              <div className="flex-1">
                <h4 className="font-medium text-slate-900 dark:text-slate-100">
                  {selectedFile.name}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Progression de l'upload
                </span>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {Math.round(uploadProgress)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-blue-600 h-2.5 transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>

            {/* Résumé de l'analyse pendant l'upload */}
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
              <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                📊 Analyse IA du document
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-purple-700 dark:text-purple-300 font-medium">Type:</span>
                  <span className="text-purple-900 dark:text-purple-100 capitalize">
                    {analysis.documentType === 'financial' && '💰 Financier'}
                    {analysis.documentType === 'technical' && '🔧 Technique'}
                    {analysis.documentType === 'administrative' && '📋 Administratif'}
                    {analysis.documentType === 'other' && '📄 Autre'}
                  </span>
                  <span className="text-xs text-purple-600 dark:text-purple-400">
                    ({Math.round(analysis.confidence * 100)}% confiance)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upload terminé */}
        {currentStep === 'complete' && selectedFile && analysis && (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Upload réussi !
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              Votre fichier a été uploadé et analysé avec succès
            </p>

            {/* Résumé complet de l'analyse */}
            <div className="w-full space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                <h5 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  📄 Informations du fichier
                </h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Nom:</span>
                    <span className="text-slate-900 dark:text-slate-100 font-medium">
                      {selectedFile.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Taille:</span>
                    <span className="text-slate-900 dark:text-slate-100 font-medium">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Type:</span>
                    <span className="text-slate-900 dark:text-slate-100 font-medium capitalize">
                      {analysis.documentType === 'financial' && '💰 Document Financier'}
                      {analysis.documentType === 'technical' && '🔧 Document Technique'}
                      {analysis.documentType === 'administrative' && '📋 Document Administratif'}
                      {analysis.documentType === 'other' && '📄 Autre document'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h5 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  🤖 Résumé généré par l'IA
                </h5>
                <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                  {analysis.summary}
                </p>
              </div>

              {analysis.keyPoints && analysis.keyPoints.length > 0 && (
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                  <h5 className="font-semibold text-purple-900 dark:text-purple-100 mb-3">
                    🔍 Points clés identifiés
                  </h5>
                  <ul className="space-y-2">
                    {analysis.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-purple-800 dark:text-purple-200">
                        <span className="text-purple-600 dark:text-purple-400">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Erreur */}
        {currentStep === 'error' && validation && !validation.valid && (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-10 h-10 text-red-600 dark:text-red-400" />
            </div>
            <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Fichier non conforme
            </h4>
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg mb-6 max-w-md">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-800 dark:text-red-200">
                  {validation.error}
                </p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Actions */}
        {currentStep === 'select' && (
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Annuler
            </button>
          </div>
        )}
      </div>
    </div>
  );
}