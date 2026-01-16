// Service de stockage de fichiers en base64 dans localStorage
// Pour permettre le téléchargement réel des fichiers uploadés

interface StoredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  data: string; // base64
  uploadDate: string;
  deliverableId: string;
}

const STORAGE_KEY = 'delivertrack_files';

/**
 * Convertit un fichier en base64 et le stocke
 */
export async function storeFile(file: File, deliverableId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      try {
        const base64Data = reader.result as string;
        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const storedFile: StoredFile = {
          id: fileId,
          name: file.name,
          type: file.type,
          size: file.size,
          data: base64Data,
          uploadDate: new Date().toISOString(),
          deliverableId
        };
        
        // Récupérer les fichiers existants
        const files = getStoredFiles();
        files.push(storedFile);
        
        // Sauvegarder dans localStorage
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
          console.log('✅ Fichier stocké avec succès:', {
            id: fileId,
            name: file.name,
            size: `${(file.size / 1024).toFixed(2)} KB`
          });
          resolve(fileId);
        } catch (storageError: any) {
          // Gérer les erreurs de quota localStorage
          if (storageError.name === 'QuotaExceededError') {
            // Essayer de nettoyer les anciens fichiers
            const cleanedFiles = files.slice(-10); // Garder seulement les 10 derniers fichiers
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedFiles));
            
            // Réessayer
            try {
              const retryFiles = getStoredFiles();
              retryFiles.push(storedFile);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(retryFiles));
              resolve(fileId);
            } catch (retryError) {
              reject(new Error('Espace de stockage insuffisant. Veuillez supprimer d\'anciens fichiers.'));
            }
          } else {
            reject(storageError);
          }
        }
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Erreur lors de la lecture du fichier'));
    };
    
    reader.readAsDataURL(file);
  });
}

/**
 * Récupère tous les fichiers stockés
 */
export function getStoredFiles(): StoredFile[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Erreur lors de la récupération des fichiers:', error);
    return [];
  }
}

/**
 * Récupère un fichier par son ID
 */
export function getStoredFile(fileId: string): StoredFile | null {
  const files = getStoredFiles();
  return files.find(f => f.id === fileId) || null;
}

/**
 * Télécharge un fichier stocké
 */
export function downloadStoredFile(fileId: string): boolean {
  try {
    const storedFile = getStoredFile(fileId);
    
    if (!storedFile) {
      console.error('Fichier non trouvé:', fileId);
      return false;
    }
    
    // Créer un blob à partir des données base64
    const byteString = atob(storedFile.data.split(',')[1]);
    const mimeString = storedFile.data.split(',')[0].split(':')[1].split(';')[0];
    
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    
    const blob = new Blob([ab], { type: mimeString });
    const url = URL.createObjectURL(blob);
    
    // Créer un lien de téléchargement
    const link = document.createElement('a');
    link.href = url;
    link.download = storedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Libérer la mémoire
    setTimeout(() => URL.revokeObjectURL(url), 100);
    
    console.log('✅ Téléchargement démarré:', storedFile.name);
    return true;
  } catch (error) {
    console.error('Erreur lors du téléchargement du fichier:', error);
    return false;
  }
}

/**
 * Supprime un fichier stocké
 */
export function deleteStoredFile(fileId: string): boolean {
  try {
    const files = getStoredFiles();
    const filteredFiles = files.filter(f => f.id !== fileId);
    
    if (filteredFiles.length === files.length) {
      return false; // Fichier non trouvé
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredFiles));
    console.log('✅ Fichier supprimé:', fileId);
    return true;
  } catch (error) {
    console.error('Erreur lors de la suppression du fichier:', error);
    return false;
  }
}

/**
 * Supprime tous les fichiers d'un livrable
 */
export function deleteDeliverableFiles(deliverableId: string): number {
  try {
    const files = getStoredFiles();
    const filteredFiles = files.filter(f => f.deliverableId !== deliverableId);
    const deletedCount = files.length - filteredFiles.length;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredFiles));
    console.log(`✅ ${deletedCount} fichier(s) supprimé(s) pour le livrable:`, deliverableId);
    return deletedCount;
  } catch (error) {
    console.error('Erreur lors de la suppression des fichiers du livrable:', error);
    return 0;
  }
}

/**
 * Obtient la taille totale des fichiers stockés
 */
export function getStorageSize(): { totalSize: number; fileCount: number; formattedSize: string } {
  const files = getStoredFiles();
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  
  let formattedSize = '';
  if (totalSize < 1024) {
    formattedSize = `${totalSize} B`;
  } else if (totalSize < 1024 * 1024) {
    formattedSize = `${(totalSize / 1024).toFixed(2)} KB`;
  } else {
    formattedSize = `${(totalSize / (1024 * 1024)).toFixed(2)} MB`;
  }
  
  return {
    totalSize,
    fileCount: files.length,
    formattedSize
  };
}

/**
 * Nettoie les anciens fichiers pour libérer de l'espace
 */
export function cleanOldFiles(keepCount: number = 20): number {
  try {
    const files = getStoredFiles();
    
    if (files.length <= keepCount) {
      return 0;
    }
    
    // Trier par date (les plus récents en premier)
    files.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
    
    // Garder seulement les plus récents
    const keptFiles = files.slice(0, keepCount);
    const deletedCount = files.length - keptFiles.length;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keptFiles));
    console.log(`✅ ${deletedCount} ancien(s) fichier(s) supprimé(s)`);
    
    return deletedCount;
  } catch (error) {
    console.error('Erreur lors du nettoyage des fichiers:', error);
    return 0;
  }
}
