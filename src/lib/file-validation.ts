// Service de validation stricte des fichiers
// Vérifie les formats, tailles, et types MIME avant upload

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  file?: File;
  metadata?: {
    size: number;
    type: string;
    extension: string;
  };
  details?: {
    expectedFormat: string;
    actualExtension: string;
    fileSize: number;
    fileName: string;
  };
}

export interface AllowedFormat {
  extensions: string[];
  mimeTypes: string[];
  maxSize?: number; // en bytes
  description: string;
}

// Formats autorisés par catégorie
export const ALLOWED_FORMATS: Record<string, AllowedFormat> = {
  PDF: {
    extensions: ['.pdf'],
    mimeTypes: ['application/pdf'],
    maxSize: 50 * 1024 * 1024, // 50 MB
    description: 'PDF',
  },
  WORD: {
    extensions: ['.doc', '.docx'],
    mimeTypes: [
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    maxSize: 25 * 1024 * 1024, // 25 MB
    description: 'Word (DOC/DOCX)',
  },
  EXCEL: {
    extensions: ['.xls', '.xlsx'],
    mimeTypes: [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
    maxSize: 25 * 1024 * 1024, // 25 MB
    description: 'Excel (XLS/XLSX)',
  },
  POWERPOINT: {
    extensions: ['.ppt', '.pptx'],
    mimeTypes: [
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ],
    maxSize: 50 * 1024 * 1024, // 50 MB
    description: 'PowerPoint (PPT/PPTX)',
  },
  IMAGE: {
    extensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
    mimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    maxSize: 10 * 1024 * 1024, // 10 MB
    description: 'Images (JPG/PNG/GIF/WEBP/SVG)',
  },
  VIDEO: {
    extensions: ['.mp4', '.avi', '.mov', '.wmv', '.webm'],
    mimeTypes: ['video/mp4', 'video/x-msvideo', 'video/quicktime', 'video/x-ms-wmv', 'video/webm'],
    maxSize: 500 * 1024 * 1024, // 500 MB
    description: 'Vidéos (MP4/AVI/MOV/WMV/WEBM)',
  },
  AUDIO: {
    extensions: ['.mp3', '.wav', '.ogg', '.m4a'],
    mimeTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'],
    maxSize: 50 * 1024 * 1024, // 50 MB
    description: 'Audio (MP3/WAV/OGG/M4A)',
  },
  ZIP: {
    extensions: ['.zip', '.rar', '.7z', '.tar', '.gz'],
    mimeTypes: [
      'application/zip',
      'application/x-rar-compressed',
      'application/x-7z-compressed',
      'application/x-tar',
      'application/gzip',
    ],
    maxSize: 100 * 1024 * 1024, // 100 MB
    description: 'Archives (ZIP/RAR/7Z)',
  },
  TEXT: {
    extensions: ['.txt', '.csv', '.json', '.xml'],
    mimeTypes: ['text/plain', 'text/csv', 'application/json', 'application/xml', 'text/xml'],
    maxSize: 5 * 1024 * 1024, // 5 MB
    description: 'Fichiers texte (TXT/CSV/JSON/XML)',
  },
};

/**
 * Obtient l'extension d'un fichier
 */
function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1) return '';
  return filename.slice(lastDot).toLowerCase();
}

/**
 * Formate la taille d'un fichier en format lisible
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Valide un fichier selon le format attendu
 */
export function validateFile(file: File, expectedFormat: string): FileValidationResult {
  const extension = getFileExtension(file.name);
  
  // Vérifier si le format est défini
  if (!expectedFormat) {
    return {
      valid: false,
      error: 'Le format attendu n\'est pas spécifié.',
      details: {
        expectedFormat: 'Non spécifié',
        actualExtension: extension,
        fileSize: file.size,
        fileName: file.name,
      }
    };
  }
  
  const formatConfig = ALLOWED_FORMATS[expectedFormat.toUpperCase()];
  
  if (!formatConfig) {
    return {
      valid: false,
      error: `Format "${expectedFormat}" non reconnu. Formats disponibles: ${Object.keys(ALLOWED_FORMATS).join(', ')}`,
    };
  }
  
  // Vérifier l'extension
  if (!formatConfig.extensions.includes(extension)) {
    return {
      valid: false,
      error: `Extension de fichier non autorisée. Format attendu: ${formatConfig.description}. Extensions acceptées: ${formatConfig.extensions.join(', ')}`,
    };
  }
  
  // Vérifier le type MIME
  if (!formatConfig.mimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Type de fichier non autorisé. Format attendu: ${formatConfig.description}. Votre fichier est de type: ${file.type}`,
    };
  }
  
  // Vérifier la taille
  if (formatConfig.maxSize && file.size > formatConfig.maxSize) {
    return {
      valid: false,
      error: `Fichier trop volumineux. Taille maximale: ${formatFileSize(formatConfig.maxSize)}. Votre fichier: ${formatFileSize(file.size)}`,
    };
  }
  
  // Vérifier que le fichier n'est pas vide
  if (file.size === 0) {
    return {
      valid: false,
      error: 'Le fichier est vide',
    };
  }
  
  return {
    valid: true,
    file,
    metadata: {
      size: file.size,
      type: file.type,
      extension,
    },
  };
}

/**
 * Valide plusieurs fichiers
 */
export function validateMultipleFiles(
  files: File[],
  expectedFormat: string
): { valid: boolean; results: FileValidationResult[]; errors: string[] } {
  const results = files.map(file => validateFile(file, expectedFormat));
  const errors = results
    .filter(r => !r.valid)
    .map(r => r.error!)
    .filter(e => e);
  
  return {
    valid: results.every(r => r.valid),
    results,
    errors,
  };
}

/**
 * Simule l'upload d'un fichier (en production, utiliser Supabase Storage ou S3)
 */
export async function uploadFile(
  file: File,
  path: string,
  onProgress?: (progress: number) => void
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    // SIMULATION - En production, utiliser Supabase Storage:
    /*
    const { data, error } = await supabase.storage
      .from('deliverables')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        onUploadProgress: (progress) => {
          const percent = (progress.loaded / progress.total) * 100;
          onProgress?.(percent);
        },
      });

    if (error) {
      return { success: false, error: error.message };
    }

    const { data: { publicUrl } } = supabase.storage
      .from('deliverables')
      .getPublicUrl(path);

    return { success: true, url: publicUrl };
    */

    // Simulation d'upload avec progression
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        onProgress?.(progress);
        
        if (progress >= 100) {
          clearInterval(interval);
          
          // Créer une URL de simulation
          const simulatedUrl = `https://storage.luxdev.app/deliverables/${path}`;
          
          console.log('📤 FICHIER UPLOADÉ (simulation):', {
            filename: file.name,
            size: formatFileSize(file.size),
            type: file.type,
            url: simulatedUrl,
          });
          
          resolve({
            success: true,
            url: simulatedUrl,
          });
        }
      }, 100);
    });
  } catch (error) {
    console.error('Erreur upload:', error);
    return {
      success: false,
      error: 'Erreur lors de l\'upload du fichier',
    };
  }
}

/**
 * Télécharge un fichier depuis une URL
 */
export async function downloadFile(url: string, filename: string): Promise<void> {
  try {
    // Pour les URLs simulées, créer un téléchargement simulé
    if (url.includes('storage.luxdev.app')) {
      // Créer un fichier texte de simulation
      const content = `Ce fichier est une simulation de téléchargement.\n\nURL: ${url}\nNom: ${filename}\nDate: ${new Date().toLocaleString('fr-FR')}`;
      const blob = new Blob([content], { type: 'text/plain' });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      
      console.log('✅ Téléchargement simulé:', filename);
      return;
    }
    
    // Pour les vraies URLs, télécharger le fichier
    const response = await fetch(url, {
      mode: 'cors',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const blob = await response.blob();
    
    // Créer un lien de téléchargement
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Libérer la mémoire
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error('Erreur téléchargement:', error);
    
    // Fallback : ouvrir dans un nouvel onglet
    try {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (fallbackError) {
      throw new Error('Impossible de télécharger le fichier');
    }
  }
}

/**
 * Obtient une description du format attendu
 */
export function getFormatDescription(format: string): string {
  if (!format) {
    return 'Format non spécifié';
  }
  
  const formatConfig = ALLOWED_FORMATS[format.toUpperCase()];
  if (!formatConfig) return 'Format non reconnu';
  
  let description = formatConfig.description;
  description += `\nExtensions: ${formatConfig.extensions.join(', ')}`;
  
  if (formatConfig.maxSize) {
    description += `\nTaille max: ${formatFileSize(formatConfig.maxSize)}`;
  }
  
  return description;
}

/**
 * Crée un input file avec validation automatique
 */
export function createFileInput(
  expectedFormat: string,
  onChange: (file: File | null, validation: FileValidationResult) => void,
  options?: {
    multiple?: boolean;
    accept?: string;
  }
): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'file';
  input.multiple = options?.multiple || false;
  
  // Définir les types acceptés
  if (expectedFormat) {
    const formatConfig = ALLOWED_FORMATS[expectedFormat.toUpperCase()];
    if (formatConfig) {
      input.accept = formatConfig.extensions.join(',');
    } else if (options?.accept) {
      input.accept = options.accept;
    }
  } else if (options?.accept) {
    input.accept = options.accept;
  }
  
  input.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0] || null;
    
    if (file) {
      const validation = validateFile(file, expectedFormat);
      onChange(file, validation);
    } else {
      onChange(null, { valid: false, error: 'Aucun fichier sélectionné' });
    }
  });
  
  return input;
}

/**
 * Détecte le type de fichier par son extension
 */
export function detectFileType(filename: string): string {
  const extension = getFileExtension(filename);
  
  for (const [type, config] of Object.entries(ALLOWED_FORMATS)) {
    if (config.extensions.includes(extension)) {
      return type;
    }
  }
  
  return 'UNKNOWN';
}

/**
 * Vérifie si un fichier est une image
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

/**
 * Crée une prévisualisation d'image
 */
export function createImagePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!isImageFile(file)) {
      reject(new Error('Le fichier n\'est pas une image'));
      return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const result = e.target?.result as string;
      resolve(result);
    };
    
    reader.onerror = () => {
      reject(new Error('Erreur lors de la lecture du fichier'));
    };
    
    reader.readAsDataURL(file);
  });
}