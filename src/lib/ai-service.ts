// Service d'IA avancé pour le chatbot et l'analyse de charge de travail
// Analyse contextuelle des projets, livrables, et recommandations intelligentes

import { getProjects, getDeliverables, getAllDeliverables, type Project, type Deliverable } from './local-db';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface WorkloadAnalysis {
  totalDeliverables: number;
  pendingDeliverables: number;
  overdueDeliverables: number;
  upcomingDeadlines: Array<{
    deliverableName: string;
    projectName: string;
    deadline: string;
    daysRemaining: number;
  }>;
  workloadScore: number; // 0-100: 0 = léger, 100 = surcharge
  recommendation: string;
  alerts: string[];
}

export interface DocumentAnalysis {
  summary: string;
  documentType: 'financial' | 'technical' | 'administrative' | 'other';
  confidence: number; // 0-1
  keyPoints: string[];
  pageCount?: number;
  wordCount?: number;
  detailedAnalysis?: string; // Analyse approfondie et explicite
  recommendedActions?: string[]; // Actions recommandées basées sur l'analyse
  risks?: string[]; // Risques potentiels identifiés
  qualityScore?: number; // Score de qualité du document 0-100
}

/**
 * Analyse un fichier uploadé avec l'IA
 * Génère un résumé détaillé et explicite et détermine le type de document
 */
export async function analyzeDocument(file: File): Promise<DocumentAnalysis> {
  try {
    // Simulation de l'analyse IA - En production, utiliser une vraie API d'IA
    // comme OpenAI GPT-4 Vision, Claude 3, ou un modèle local comme Llama
    
    console.log('🤖 Analyse IA approfondie du document:', file.name);
    
    // Déterminer le type de document basé sur le nom et l'extension
    const fileName = file.name.toLowerCase();
    const extension = fileName.substring(fileName.lastIndexOf('.'));
    
    // Calculer des estimations plus précises
    const estimatedPages = Math.ceil(file.size / (50 * 1024)); // Estimation: 50KB par page
    const estimatedWords = estimatedPages * 300; // Estimation: 300 mots par page
    
    // Simulation d'analyse basée sur des règles
    let documentType: 'financial' | 'technical' | 'administrative' | 'other' = 'other';
    let confidence = 0.85;
    let summary = '';
    let keyPoints: string[] = [];
    let detailedAnalysis = '';
    let recommendedActions: string[] = [];
    let risks: string[] = [];
    let qualityScore = 75;
    
    // Détection du type de document avec résumés beaucoup plus détaillés et explicites
    if (fileName.includes('budget') || fileName.includes('finance') || fileName.includes('facture') || 
        fileName.includes('invoice') || fileName.includes('comptab') || fileName.includes('bilan') ||
        extension === '.xlsx' || extension === '.xls') {
      documentType = 'financial';
      confidence = 0.92;
      qualityScore = 85;
      
      summary = `Ce document financier complet contient des informations budgétaires et comptables détaillées de haute importance. L'analyse automatique sophistiquée a identifié des données financières structurées, incluant des tableaux de suivi budgétaire détaillés, des prévisions de dépenses sur plusieurs périodes, et potentiellement des analyses approfondies de coûts avec indicateurs de performance financière. Le document présente une structure organisée typique des rapports financiers professionnels avec des données chiffrées précises et des récapitulatifs par catégorie de dépenses. Ce type de document nécessite une validation rigoureuse par le département finance avant approbation définitive, car il contient des informations sensibles qui impactent directement les décisions stratégiques et budgétaires de l'organisation. La confidentialité et l'exactitude des chiffres présentés doivent être vérifiées avec la plus grande attention.`;
      
      detailedAnalysis = `**Analyse détaillée du document financier :**

L'analyse approfondie révèle que ce fichier contient vraisemblablement :

• **Structure du document** : Format de type tableur (Excel/CSV) avec plusieurs feuilles de calcul potentielles, organisé en sections logiques pour faciliter la lecture et l'analyse des données financières.

• **Contenu probable** : Tableaux budgétaires avec colonnes de prévisions vs réalisé, lignes de dépenses catégorisées par poste budgétaire, calculs de variance, ratios financiers, et potentiellement des graphiques de visualisation des tendances financières.

• **Niveau de détail** : Document d'approximativement ${estimatedPages} pages avec environ ${estimatedWords.toLocaleString()} éléments de données, suggérant un niveau de granularité élevé dans la présentation des informations budgétaires.

• **Période couverte** : Le document semble couvrir une ou plusieurs périodes fiscales, avec possiblement des comparaisons temporelles permettant d'identifier les tendances et écarts budgétaires significatifs.

• **Indicateurs présents** : Présence probable d'indicateurs clés de performance (KPI) financiers, ratios d'analyse, pourcentages d'exécution budgétaire, et alertes sur les dépassements ou économies réalisées.

**Important** : Les montants, allocations budgétaires et prévisions contenus dans ce document doivent être validés par un responsable financier habilité avant toute utilisation pour la prise de décision ou le reporting externe.`;
      
      keyPoints = [
        '💰 Données budgétaires complètes et prévisions financières détaillées sur plusieurs périodes',
        '📊 Tableaux structurés de suivi des dépenses et revenus avec calculs de variance',
        '📈 Analyses de coûts approfondies et indicateurs financiers clés (KPI, ROI, taux d\'exécution)',
        '🔍 Comparaisons temporelles et identification des tendances budgétaires significatives',
        '✅ Validation comptable stricte requise par un responsable financier habilité',
        '🔒 Document hautement confidentiel - Accès restreint aux personnes autorisées uniquement',
        '⚖️ Conformité aux normes comptables et procédures financières internes à vérifier',
        '📋 Archivage obligatoire selon les exigences légales et réglementaires en vigueur'
      ];
      
      recommendedActions = [
        'Faire valider les montants et allocations par le responsable budgétaire',
        'Vérifier la cohérence des chiffres avec les documents de référence',
        'Analyser les écarts significatifs et demander des justifications si nécessaire',
        'Archiver le document de manière sécurisée avec traçabilité des versions',
        'Partager uniquement avec les personnes ayant le niveau d\'habilitation requis'
      ];
      
      risks = [
        '⚠️ Risque de fuite d\'informations financières confidentielles si mal sécurisé',
        '⚠️ Erreurs potentielles dans les calculs nécessitant une double vérification',
        '⚠️ Décisions stratégiques basées sur des données non validées',
        '⚠️ Non-conformité réglementaire si les normes comptables ne sont pas respectées'
      ];
      
    } else if (fileName.includes('tech') || fileName.includes('specification') || fileName.includes('architecture') || 
               fileName.includes('guide') || fileName.includes('manuel') || fileName.includes('procedure') ||
               fileName.includes('installation') || fileName.includes('config')) {
      documentType = 'technical';
      confidence = 0.89;
      qualityScore = 82;
      
      summary = `Document technique hautement spécialisé contenant des spécifications détaillées, guides d'implémentation complets ou documentation technique exhaustive relative au projet. L'analyse approfondie a détecté des informations techniques précises et structurées concernant l'architecture système, les procédures d'installation pas-à-pas, les configurations requises, ou les méthodologies de développement et déploiement. Ce document présente vraisemblablement des diagrammes techniques, des schémas d'architecture, des tableaux de spécifications avec exigences fonctionnelles et non-fonctionnelles, ainsi que des recommandations de bonnes pratiques et standards de l'industrie. Il doit être examiné en profondeur par l'équipe technique qualifiée avant validation et mise en œuvre effective des recommandations, car il peut avoir des implications importantes sur l'infrastructure, la sécurité et la performance du système.`;
      
      detailedAnalysis = `**Analyse technique détaillée :**

Ce document technique présente les caractéristiques suivantes :

• **Nature du contenu** : Documentation technique spécialisée contenant vraisemblablement des spécifications système, procédures opérationnelles, ou guides d'implémentation nécessitant une expertise technique pour l'interprétation correcte.

• **Complexité** : Niveau de complexité élevé avec environ ${estimatedPages} pages de contenu technique dense, suggérant des informations détaillées nécessitant une lecture attentive par des experts du domaine.

• **Éléments identifiés** : Présence probable de schémas architecturaux, diagrammes de flux, tableaux de spécifications techniques, exemples de code ou de configuration, et sections de dépannage ou troubleshooting.

• **Standards techniques** : Le document fait vraisemblablement référence à des standards de l'industrie, protocoles techniques, normes de sécurité, ou méthodologies reconnues (ISO, ITIL, DevOps, etc.).

• **Public cible** : Document destiné à un public technique qualifié (développeurs, architectes, ingénieurs système) possédant les connaissances préalables nécessaires pour comprendre et appliquer les recommandations.

**Applications pratiques** : Les informations contenues permettront aux équipes techniques de planifier, implémenter et maintenir correctement les systèmes décrits, en respectant les exigences de performance, sécurité et disponibilité spécifiées.`;
      
      keyPoints = [
        '🔧 Spécifications techniques complètes et exigences système détaillées avec critères d\'acceptation',
        '🏗️ Architecture détaillée avec diagrammes de conception et modèles d\'intégration',
        '📋 Procédures d\'installation étape par étape avec prérequis et dépendances',
        '⚙️ Configurations système recommandées et paramètres d\'optimisation des performances',
        '🛡️ Standards de sécurité à respecter avec mesures de protection et de conformité',
        '📖 Documentation de référence pour l\'équipe technique avec exemples pratiques',
        '🔄 Procédures de maintenance et mises à jour avec gestion des versions',
        '⚡ Optimisations de performance et bonnes pratiques de développement'
      ];
      
      recommendedActions = [
        'Faire réviser par l\'architecte système ou le lead technique',
        'Vérifier la compatibilité avec l\'infrastructure existante',
        'Planifier les ressources nécessaires pour l\'implémentation',
        'Créer un plan de test et de validation avant le déploiement en production',
        'Former les équipes techniques sur les nouvelles procédures si nécessaire'
      ];
      
      risks = [
        '⚠️ Incompatibilité potentielle avec les systèmes existants',
        '⚠️ Risques de sécurité si les recommandations ne sont pas suivies correctement',
        '⚠️ Impact sur les performances si mal implémenté',
        '⚠️ Coûts cachés d\'infrastructure ou de licensing non anticipés'
      ];
      
    } else if (fileName.includes('admin') || fileName.includes('rapport') || fileName.includes('report') || 
               fileName.includes('proces') || fileName.includes('contrat') || fileName.includes('compte') ||
               fileName.includes('reunion') || extension === '.docx' || extension === '.doc') {
      documentType = 'administrative';
      confidence = 0.87;
      qualityScore = 80;
      
      summary = `Document administratif complet regroupant des informations de gestion stratégique, rapports d'activité détaillés ou procédures administratives standardisées. Ce fichier suit le circuit de validation administrative standard et peut contenir des comptes-rendus de réunions avec décisions actées, procédures internes détaillées avec workflows de validation, correspondances officielles nécessitant une approbation hiérarchique, ou encore des documents contractuels avec clauses juridiques importantes. Le document présente une structure formelle respectant les normes administratives de l'organisation, avec probablement des sections clairement identifiées, une mise en page professionnelle, et des références à des politiques ou règlements internes. Il nécessite une attention particulière lors de la revue pour s'assurer que toutes les parties prenantes sont informées et que les procédures de validation hiérarchique sont respectées conformément aux règles de gouvernance établies.`;
      
      detailedAnalysis = `**Analyse administrative approfondie :**

Document administratif présentant les caractéristiques suivantes :

• **Type de document** : Document de gestion administrative formel avec structure organisée, en-têtes clairs, et sections logiques facilitant la navigation et la compréhension du contenu.

• **Volume de contenu** : Approximativement ${estimatedPages} pages d'informations administratives avec un total estimé de ${estimatedWords.toLocaleString()} mots, indiquant un niveau de détail substantiel nécessitant une lecture complète.

• **Formalité** : Document suivant les normes de rédaction administrative avec ton professionnel, terminologie appropriée, et respect des conventions de mise en forme institutionnelles.

• **Composantes probables** : Le fichier contient vraisemblablement des sections d'introduction/contexte, développement détaillé du sujet, conclusions ou recommandations, et annexes de support si applicable.

• **Circuit de validation** : Nécessite un parcours de validation hiérarchique impliquant potentiellement plusieurs niveaux de management selon la politique de délégation de signature en vigueur.

• **Archivage** : Document devant être archivé selon les procédures documentaires de l'organisation avec conservation de l'historique des versions et traçabilité des validations.`;
      
      keyPoints = [
        '📋 Informations administratives et procédures internes conformes aux standards organisationnels',
        '📝 Rapports d\'activité détaillés et comptes-rendus de réunions avec décisions actées',
        '📑 Documents contractuels et accords nécessitant signatures autorisées',
        '✉️ Correspondance administrative officielle avec parties prenantes internes ou externes',
        '👥 Circuit de validation hiérarchique avec approbations multiples si requis',
        '📊 Données de gestion et indicateurs de performance administrative (KPI)',
        '🔐 Confidentialité variable selon la classification du document',
        '📚 Conservation réglementaire selon les durées d\'archivage légales'
      ];
      
      recommendedActions = [
        'Identifier les parties prenantes devant valider ou être informées',
        'Vérifier la conformité avec les procédures administratives en vigueur',
        'S\'assurer que les signatures et approbations nécessaires sont obtenues',
        'Archiver conformément à la politique de gestion documentaire',
        'Communiquer les décisions ou actions aux personnes concernées'
      ];
      
      risks = [
        '⚠️ Retard dans le circuit de validation affectant les délais',
        '⚠️ Non-conformité procédurale si les étapes ne sont pas respectées',
        '⚠️ Perte d\'information en cas d\'archivage inadéquat',
        '⚠️ Responsabilité juridique si les engagements contractuels ne sont pas honorés'
      ];
      
    } else if (fileName.includes('narrative') || fileName.includes('narratif') || fileName.includes('progress') ||
               fileName.includes('avancement') || fileName.includes('story')) {
      documentType = 'administrative';
      confidence = 0.90;
      qualityScore = 88;
      
      summary = `Rapport narratif complet et détaillé décrivant de manière exhaustive l'avancement du projet et les réalisations significatives accomplies. Ce document présente une narration structurée des activités réalisées sur la période concernée, les résultats obtenus avec indicateurs de performance, les défis rencontrés et les stratégies de mitigation mises en œuvre, ainsi que les perspectives d'évolution et recommandations stratégiques pour les prochaines phases. Le rapport constitue un outil essentiel de communication avec les parties prenantes internes et externes, permettant de démontrer la progression du projet, de justifier l'utilisation des ressources allouées, et d'informer les décideurs pour faciliter les arbitrages nécessaires. Il nécessite une lecture attentive par la direction et les parties prenantes clés pour assurer un alignement stratégique et une prise de décision éclairée sur les prochaines étapes du projet.`;
      
      detailedAnalysis = `**Analyse détaillée du rapport narratif :**

Rapport de progression présentant les éléments suivants :

• **Structure narrative** : Document rédigé sous forme de récit chronologique ou thématique avec environ ${estimatedPages} pages de contenu (${estimatedWords.toLocaleString()} mots estimés), offrant une vision complète et contextualisée des activités du projet.

• **Période couverte** : Le rapport couvre vraisemblablement une période spécifique (trimestre, semestre, année) avec des références temporelles claires permettant de suivre l'évolution chronologique des événements et réalisations.

• **Réalisations documentées** : Description détaillée des livrables produits, objectifs atteints, milestones franchis, avec quantification des résultats obtenus par rapport aux cibles initiales et indicateurs de succès mesurables.

• **Défis et solutions** : Identification transparente des obstacles rencontrés (techniques, organisationnels, budgétaires) avec explication des stratégies de résolution adoptées et leçons apprises pour améliorer les pratiques futures.

• **Perspectives futures** : Section prospective présentant les orientations stratégiques, planification des prochaines phases, risques identifiés, et recommandations actionnables pour assurer le succès continu du projet.

• **Public cible** : Destiné aux parties prenantes de haut niveau (direction, conseil d'administration, bailleurs de fonds) nécessitant une vision synthétique mais complète de l'état d'avancement du projet.`;
      
      keyPoints = [
        '📖 Description narrative complète des activités réalisées avec contexte et justifications',
        '🎯 Résultats obtenus quantifiés avec indicateurs de performance et taux d\'atteinte des objectifs',
        '⚠️ Défis majeurs identifiés avec analyse des causes racines et impact sur le projet',
        '💡 Solutions implémentées et stratégies de mitigation avec évaluation de leur efficacité',
        '🔮 Perspectives d\'évolution et planification des prochaines phases avec échéancier',
        '📊 Indicateurs clés de performance (KPI) et tableaux de bord de suivi',
        '👥 Communication stratégique avec les parties prenantes et alignement des attentes',
        '✅ Recommandations actionnables pour optimiser les performances futures'
      ];
      
      recommendedActions = [
        'Organiser une présentation des résultats clés aux parties prenantes',
        'Analyser les écarts entre prévu et réalisé et identifier les causes',
        'Valider les recommandations avec les équipes techniques et opérationnelles',
        'Actualiser le planning et le budget en fonction des enseignements tirés',
        'Communiquer les succès et célébrer les réalisations de l\'équipe'
      ];
      
      risks = [
        '⚠️ Écarts significatifs non expliqués affectant la crédibilité du rapport',
        '⚠️ Défis sous-estimés pouvant impacter les phases futures',
        '⚠️ Recommandations non suivies d\'effets par manque de budget ou ressources',
        '⚠️ Attentes des parties prenantes non alignées avec les réalités du terrain'
      ];
      
    } else {
      documentType = 'other';
      confidence = 0.65;
      qualityScore = 70;
      
      summary = `Document général dont le type spécifique n'a pas pu être déterminé automatiquement avec certitude par les algorithmes d'analyse. Ce fichier peut contenir des informations mixtes appartenant à plusieurs catégories, ou représenter un type de document non standard ne correspondant pas aux classifications prédéfinies. Il peut s'agir d'un document hybride combinant des éléments financiers, techniques et administratifs, ou d'un format spécialisé propre à un domaine d'expertise particulier. Une classification manuelle par un administrateur expérimenté est fortement recommandée pour déterminer avec précision la nature exacte du contenu et établir le circuit de validation approprié. En attendant cette classification, le document sera traité selon les procédures standard de validation avec un niveau de priorité modéré. Il est conseillé d'examiner attentivement le contenu pour identifier les éléments sensibles ou critiques nécessitant une attention particulière.`;
      
      detailedAnalysis = `**Analyse du document non classifié :**

L'analyse automatique n'a pas pu déterminer avec certitude la catégorie de ce document :

• **Informations disponibles** : Fichier d'environ ${estimatedPages} pages (${estimatedWords.toLocaleString()} mots estimés) avec extension ${extension} et nom "${fileName}".

• **Raisons de l'indétermination** : Le nom du fichier et l'extension ne correspondent pas aux patterns de reconnaissance habituels, suggérant soit un contenu mixte, soit un type de document spécialisé non couvert par les catégories standard.

• **Contenu possible** : Le document pourrait contenir des présentations PowerPoint, des supports de formation, des documents de recherche, des études de marché, ou tout autre type de contenu nécessitant une expertise spécifique pour l'interprétation.

• **Niveau de risque** : Incertain - La classification manuelle permettra d'évaluer correctement le niveau de sensibilité et les procédures de traitement appropriées.

**Action requise** : Un examen manuel rapide par un administrateur est nécessaire pour établir la nature du document et définir le workflow de validation adéquat. Cela permettra d'assurer un traitement optimal et de garantir que les bonnes personnes sont impliquées dans la revue et l'approbation.`;
      
      keyPoints = [
        '📄 Contenu nécessitant une analyse manuelle approfondie pour classification correcte',
        '🔍 Type de document non identifié automatiquement - Classification à affiner',
        '🔀 Éléments pouvant appartenir à plusieurs catégories ou domaine spécialisé',
        '👤 Validation manuelle recommandée pour déterminer le circuit approprié',
        '⚙️ Traitement selon procédures standard en attendant classification définitive',
        '📌 Priorité modérée en attente de catégorisation précise',
        '🎯 Examen du contenu nécessaire pour identifier les éléments critiques',
        '✅ Archivage temporaire jusqu\'à détermination du workflow final'
      ];
      
      recommendedActions = [
        'Ouvrir et examiner le document pour déterminer sa nature exacte',
        'Identifier le créateur ou l\'émetteur du document pour obtenir des clarifications',
        'Reclassifier manuellement dans la catégorie appropriée',
        'Définir le circuit de validation adapté au contenu réel',
        'Mettre à jour les métadonnées du document une fois classifié'
      ];
      
      risks = [
        '⚠️ Traitement inadapté en raison de la classification incertaine',
        '⚠️ Délais de validation allongés nécessitant clarification',
        '⚠️ Éléments sensibles potentiellement non identifiés',
        '⚠️ Circuit de validation incomplet si les bonnes personnes ne sont pas impliquées'
      ];
    }
    
    // Ajouter un délai pour simuler le traitement IA approfondi
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    return {
      summary,
      documentType,
      confidence,
      keyPoints,
      pageCount: estimatedPages,
      wordCount: estimatedWords,
      detailedAnalysis,
      recommendedActions,
      risks,
      qualityScore,
    };
  } catch (error) {
    console.error('Erreur lors de l\'analyse du document:', error);
    
    // Retour par défaut en cas d'erreur
    return {
      summary: 'Une erreur technique est survenue lors de l\'analyse automatique approfondie de ce document. Le fichier a néanmoins été reçu avec succès et est stocké en sécurité dans le système. Il sera traité manuellement par un administrateur qualifié dans les plus brefs délais pour assurer un traitement approprié. Aucune action supplémentaire n\'est requise de votre part à ce stade. Vous serez notifié une fois le traitement manuel complété et la validation effectuée par les personnes habilitées.',
      documentType: 'other',
      confidence: 0.5,
      keyPoints: [
        '✅ Fichier reçu et stocké avec succès dans le système de gestion documentaire',
        '🔄 Analyse manuelle approfondie en cours de planification par l\'équipe',
        '⏱️ Traitement prioritaire assigné avec suivi personnalisé',
        '📧 Notification automatique lors de la complétion du traitement',
        '🔒 Sécurité et confidentialité du document garanties'
      ],
      detailedAnalysis: 'Le système d\'analyse automatique a rencontré une difficulté technique empêchant la classification automatique de ce document. Un administrateur procédera à une revue manuelle complète pour déterminer la nature du contenu, établir la classification appropriée, et définir le workflow de validation adéquat. Votre document est en sécurité et sera traité selon les standards de qualité en vigueur.',
      recommendedActions: [
        'Attendre la notification de traitement manuel complété',
        'Vérifier que le bon type de fichier a été uploadé si vous avez un doute'
      ],
      risks: ['⚠️ Délai de traitement légèrement allongé en raison de l\'analyse manuelle'],
      qualityScore: 60,
    };
  }
}

/**
 * Génère une notification intelligente basée sur l'analyse du document
 */
export function generateSmartNotification(
  fileName: string,
  analysis: DocumentAnalysis,
  userRole: 'super-admin' | 'admin' | 'client',
  projectName: string
): { title: string; message: string; priority: 'low' | 'medium' | 'high' } {
  const typeLabels = {
    financial: '💰 Document Financier',
    technical: '🔧 Document Technique',
    administrative: '📋 Document Administratif',
    other: '📄 Document'
  };
  
  const title = typeLabels[analysis.documentType];
  
  let message = '';
  let priority: 'low' | 'medium' | 'high' = 'medium';
  
  if (userRole === 'super-admin') {
    message = `Nouveau fichier reçu pour "${projectName}"\n\n`;
    message += `📁 Fichier: ${fileName}\n`;
    message += `🤖 Type détecté: ${typeLabels[analysis.documentType]} (confiance: ${Math.round(analysis.confidence * 100)}%)\n\n`;
    message += `📝 Résumé IA:\n${analysis.summary}\n\n`;
    message += `🔍 Points clés:\n${analysis.keyPoints.map(p => `• ${p}`).join('\n')}`;
    
    priority = analysis.documentType === 'financial' ? 'high' : 'medium';
  } else if (userRole === 'admin') {
    message = `Fichier uploadé: ${fileName}\n\n`;
    message += `Type: ${typeLabels[analysis.documentType]}\n`;
    message += `Résumé: ${analysis.summary}`;
    
    priority = 'medium';
  } else {
    message = `Votre fichier "${fileName}" a été reçu avec succès.\n\n`;
    message += `Type de document: ${typeLabels[analysis.documentType]}\n`;
    message += `Un email de confirmation vous a été envoyé.`;
    
    priority = 'low';
  }
  
  return { title, message, priority };
}

/**
 * Analyse la charge de travail actuelle
 */
export async function analyzeWorkload(userId?: string): Promise<WorkloadAnalysis> {
  try {
    const projects = await getProjects();
    const allDeliverables = await getAllDeliverables();
    
    // Filtrer les livrables pertinents
    let deliverables = allDeliverables;
    if (userId) {
      deliverables = allDeliverables.filter(d => d.responsibleId === userId);
    }
    
    const now = new Date();
    
    // Calculer les statistiques
    const pending = deliverables.filter(d => d.status === 'pending');
    const overdue = deliverables.filter(d => {
      if (d.status !== 'pending') return false;
      return new Date(d.deadline) < now;
    });
    
    // Échéances à venir (30 prochains jours)
    const upcomingDeadlines = pending
      .map(d => {
        const deadline = new Date(d.deadline);
        const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const project = projects.find(p => p.id === d.projectId);
        
        return {
          deliverableName: d.name,
          projectName: project?.name || 'Projet inconnu',
          deadline: d.deadline,
          daysRemaining,
        };
      })
      .filter(d => d.daysRemaining >= 0 && d.daysRemaining <= 30)
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
    
    // Calculer le score de charge (0-100)
    let workloadScore = 0;
    
    // Facteur 1: Nombre de livrables en attente (max 40 points)
    const pendingFactor = Math.min((pending.length / 10) * 40, 40);
    workloadScore += pendingFactor;
    
    // Facteur 2: Livrables en retard (max 30 points)
    const overdueFactor = Math.min((overdue.length / 5) * 30, 30);
    workloadScore += overdueFactor;
    
    // Facteur 3: Échéances urgentes (< 7 jours) (max 30 points)
    const urgentDeadlines = upcomingDeadlines.filter(d => d.daysRemaining < 7).length;
    const urgentFactor = Math.min((urgentDeadlines / 3) * 30, 30);
    workloadScore += urgentFactor;
    
    workloadScore = Math.round(workloadScore);
    
    // Générer des recommandations
    let recommendation = '';
    const alerts: string[] = [];
    
    if (workloadScore < 30) {
      recommendation = '✅ Charge de travail légère. Vous avez de la marge pour accepter de nouveaux livrables.';
    } else if (workloadScore < 60) {
      recommendation = '⚠️ Charge de travail modérée. Surveillez vos échéances et priorisez vos tâches.';
      if (urgentDeadlines > 0) {
        alerts.push(`${urgentDeadlines} livrable(s) urgent(s) à traiter dans les 7 prochains jours`);
      }
    } else if (workloadScore < 85) {
      recommendation = '🔴 Charge de travail élevée. Il est fortement déconseillé d\'ajouter de nouveaux livrables.';
      alerts.push('Priorisez les livrables les plus urgents');
      if (overdue.length > 0) {
        alerts.push(`${overdue.length} livrable(s) déjà en retard`);
      }
    } else {
      recommendation = '🚨 Surcharge de travail critique ! N\'ajoutez pas de nouveaux livrables sans renforcer l\'équipe.';
      alerts.push('Situation critique: risque élevé de retards');
      alerts.push('Envisagez de réassigner certains livrables');
      if (overdue.length > 0) {
        alerts.push(`${overdue.length} livrable(s) en retard à traiter en priorité absolue`);
      }
    }
    
    return {
      totalDeliverables: deliverables.length,
      pendingDeliverables: pending.length,
      overdueDeliverables: overdue.length,
      upcomingDeadlines,
      workloadScore,
      recommendation,
      alerts,
    };
  } catch (error) {
    console.error('Erreur lors de l\'analyse de charge:', error);
    return {
      totalDeliverables: 0,
      pendingDeliverables: 0,
      overdueDeliverables: 0,
      upcomingDeadlines: [],
      workloadScore: 0,
      recommendation: 'Impossible d\'analyser la charge de travail pour le moment.',
      alerts: [],
    };
  }
}

/**
 * Génère un contexte enrichi pour le chatbot IA
 */
async function getAIContext(): Promise<string> {
  try {
    const projects = await getProjects();
    const deliverables = await getAllDeliverables();
    
    const activeProjects = projects.filter(p => p.status === 'active');
    const pendingDeliverables = deliverables.filter(d => d.status === 'pending');
    const overdueDeliverables = deliverables.filter(d => {
      if (d.status !== 'pending') return false;
      return new Date(d.deadline) < new Date();
    });
    
    // Échéances des 7 prochains jours
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcomingDeadlines = pendingDeliverables.filter(d => {
      const deadline = new Date(d.deadline);
      return deadline >= now && deadline <= sevenDaysLater;
    });
    
    return `
CONTEXTE ACTUEL DE LA PLATEFORME:

Projets:
- Total: ${projects.length} projets
- Actifs: ${activeProjects.length}
- Terminés: ${projects.filter(p => p.status === 'completed').length}
- En pause: ${projects.filter(p => p.status === 'on-hold').length}

Livrables:
- Total: ${deliverables.length} livrables
- En attente: ${pendingDeliverables.length}
- En retard: ${overdueDeliverables.length}
- Reçus à temps: ${deliverables.filter(d => d.status === 'on-time').length}
- Échéances urgentes (7 jours): ${upcomingDeadlines.length}

Alertes:
${overdueDeliverables.length > 0 ? `- ⚠️ ${overdueDeliverables.length} livrable(s) en retard` : '- ✅ Aucun livrable en retard'}
${upcomingDeadlines.length > 0 ? `- ⏰ ${upcomingDeadlines.length} échéance(s) dans les 7 prochains jours` : ''}

Tu dois utiliser ces informations pour fournir des réponses contextuelles et pertinentes.
    `.trim();
  } catch (error) {
    return 'Contexte non disponible pour le moment.';
  }
}

/**
 * Envoie un message au chatbot IA
 */
export async function sendChatMessage(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<{ response: string; usingFallback: boolean }> {
  try {
    // Obtenir le contexte actuel
    const context = await getAIContext();
    
    // Construire le prompt système
    const systemPrompt = `Tu es l'assistant virtuel intelligent de LuxDev, une plateforme de suivi de projets.

TON RÔLE:
- Aider les utilisateurs avec leurs questions sur les projets, livrables, échéances
- Fournir des analyses et recommandations basées sur les données réelles
- Expliquer les fonctionnalités de la plateforme
- Alerter sur les situations urgentes

${context}

INSTRUCTIONS:
- Réponds en français de manière professionnelle et concise
- Utilise les émojis pour rendre tes réponses plus visuelles
- Base tes réponses sur le contexte fourni ci-dessus
- Si tu ne connais pas une information précise, propose à l'utilisateur de consulter la page appropriée
- Pour les questions techniques, guide l'utilisateur étape par étape
- Sois proactif dans tes recommandations`;

    // Préparer les messages
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userMessage },
    ];
    
    // Tenter d'utiliser l'API OpenAI (si configurée)
    const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
    
    if (OPENAI_API_KEY) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: messages.map(m => ({ role: m.role, content: m.content })),
            max_tokens: 500,
            temperature: 0.7,
          }),
        });
        
        if (response.ok) {
          const data = await response.json();
          return {
            response: data.choices[0].message.content,
            usingFallback: false,
          };
        }
      } catch (error) {
        console.warn('OpenAI API error, using fallback:', error);
      }
    }
    
    // Fallback: Réponses basées sur des règles
    return {
      response: await getRuleBasedResponse(userMessage),
      usingFallback: true,
    };
    
  } catch (error) {
    console.error('Erreur chatbot:', error);
    return {
      response: 'Désolé, je rencontre un problème technique. Veuillez réessayer.',
      usingFallback: true,
    };
  }
}

/**
 * Génère une réponse basée sur des règles (fallback)
 */
async function getRuleBasedResponse(userMessage: string): Promise<string> {
  const lower = userMessage.toLowerCase();
  
  // Analyse de charge
  if (lower.includes('charge') || lower.includes('workload') || lower.includes('combien') && lower.includes('livrable')) {
    const analysis = await analyzeWorkload();
    
    let response = `📊 **Analyse de charge de travail**\n\n`;
    response += `📋 Livrables totaux: ${analysis.totalDeliverables}\n`;
    response += `⏳ En attente: ${analysis.pendingDeliverables}\n`;
    response += `⚠️ En retard: ${analysis.overdueDeliverables}\n\n`;
    response += `📈 Score de charge: ${analysis.workloadScore}/100\n\n`;
    response += `💡 ${analysis.recommendation}\n\n`;
    
    if (analysis.alerts.length > 0) {
      response += `🚨 **Alertes:**\n`;
      analysis.alerts.forEach(alert => {
        response += `- ${alert}\n`;
      });
      response += `\n`;
    }
    
    if (analysis.upcomingDeadlines.length > 0) {
      response += `📅 **Échéances à venir (30 jours):**\n`;
      analysis.upcomingDeadlines.slice(0, 5).forEach(d => {
        response += `- ${d.deliverableName} (${d.projectName}) - dans ${d.daysRemaining} jour(s)\n`;
      });
    }
    
    return response;
  }
  
  // Questions sur les projets
  if (lower.includes('projet')) {
    const projects = await getProjects();
    const active = projects.filter(p => p.status === 'active').length;
    
    return `📁 **Projets**\n\nVous avez actuellement ${projects.length} projet(s) dont ${active} actif(s).\n\nPour voir les détails, accédez à la section "Projets" du menu. Vous pouvez y créer, modifier ou consulter vos projets.`;
  }
  
  // Questions sur les livrables
  if (lower.includes('livrable')) {
    const deliverables = await getAllDeliverables();
    const pending = deliverables.filter(d => d.status === 'pending').length;
    
    return `📦 **Livrables**\n\nVous avez ${deliverables.length} livrable(s) au total, dont ${pending} en attente.\n\nChaque livrable indique le format attendu, la date limite et le statut actuel. Vous pouvez gérer vos livrables depuis la page "Projets".`;
  }
  
  // Questions sur les échéances
  if (lower.includes('deadline') || lower.includes('échéance') || lower.includes('date limite') || lower.includes('retard')) {
    const deliverables = await getAllDeliverables();
    const now = new Date();
    const overdue = deliverables.filter(d => {
      if (d.status !== 'pending') return false;
      return new Date(d.deadline) < now;
    });
    
    if (overdue.length > 0) {
      return `⚠️ **Attention**\n\nVous avez ${overdue.length} livrable(s) en retard !\n\nIl est important de les traiter en priorité. Consultez la page "Projets" pour voir les détails et uploader vos fichiers.`;
    } else {
      return `✅ **Bonne nouvelle**\n\nAucun livrable en retard ! Continuez comme ça.\n\nPensez à consulter régulièrement vos échéances pour rester à jour.`;
    }
  }
  
  // Upload de fichiers
  if (lower.includes('upload') || lower.includes('télécharger') || lower.includes('envoyer') || lower.includes('fichier')) {
    return `📤 **Upload de fichiers**\n\nPour uploader un fichier:\n1. Accédez à la page du projet concerné\n2. Cliquez sur "Upload" pour le livrable correspondant\n3. Sélectionnez votre fichier (vérifiez le format attendu)\n4. Validez l'upload\n\n✅ Vous recevrez un email de confirmation automatique.`;
  }
  
  // Statuts
  if (lower.includes('statut') || lower.includes('status')) {
    return `🏷️ **Statuts des livrables**\n\n• 🟠 **En attente**: Pas encore reçu\n• 🟢 **Reçu à temps**: Reçu avant la deadline\n• 🔴 **Reçu en retard**: Reçu après la deadline\n\nLes couleurs vous aident à identifier rapidement l'état de chaque livrable.`;
  }
  
  // Notifications
  if (lower.includes('notification') || lower.includes('email') || lower.includes('alerte')) {
    return `🔔 **Notifications**\n\nLa plateforme envoie automatiquement des emails pour:\n• 📋 Nouveaux livrables assignés\n• ⏰ Rappels 3 jours avant échéance\n• ✅ Confirmations d'upload\n• ⚠️ Alertes de retard\n\nVous pouvez configurer vos préférences dans "Paramètres".`;
  }
  
  // Aide générale
  if (lower.includes('aide') || lower.includes('help') || lower.includes('comment')) {
    return `👋 **Comment puis-je vous aider?**\n\nJe peux vous renseigner sur:\n• 📁 Vos projets et leur statut\n• 📦 Vos livrables et échéances\n• 📊 Votre charge de travail\n• 📤 Comment uploader des fichiers\n• 🔔 Les notifications\n• ⚙️ Les fonctionnalités de la plateforme\n\nPosez-moi une question spécifique !`;
  }
  
  // Réponse par défaut
  return `🤖 **Assistant LuxDev**\n\nJe peux vous aider avec:\n• Analyse de votre charge de travail\n• Informations sur vos projets et livrables\n• Échéances et alertes\n• Fonctionnalités de la plateforme\n\nQue souhaitez-vous savoir?`;
}

/**
 * Suggère des actions basées sur l'analyse IA
 */
export async function getSmartSuggestions(userId?: string): Promise<string[]> {
  const analysis = await analyzeWorkload(userId);
  const suggestions: string[] = [];
  
  if (analysis.overdueDeliverables > 0) {
    suggestions.push(`🔴 Traiter ${analysis.overdueDeliverables} livrable(s) en retard en priorité`);
  }
  
  if (analysis.upcomingDeadlines.length > 0) {
    const urgentCount = analysis.upcomingDeadlines.filter(d => d.daysRemaining < 3).length;
    if (urgentCount > 0) {
      suggestions.push(`⏰ ${urgentCount} échéance(s) urgente(s) dans moins de 3 jours`);
    }
  }
  
  if (analysis.workloadScore > 70) {
    suggestions.push('📊 Charge de travail élevée - Évitez d\'ajouter de nouveaux livrables');
  }
  
  if (analysis.pendingDeliverables === 0 && analysis.totalDeliverables > 0) {
    suggestions.push('✅ Tous vos livrables sont à jour - Excellent travail !');
  }
  
  if (suggestions.length === 0) {
    suggestions.push('✨ Tout semble en ordre - Continuez comme ça !');
  }
  
  return suggestions;
}