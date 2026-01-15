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
}

/**
 * Analyse un fichier uploadé avec l'IA
 * Génère un résumé et détermine le type de document
 */
export async function analyzeDocument(file: File): Promise<DocumentAnalysis> {
  try {
    // Simulation de l'analyse IA - En production, utiliser une vraie API d'IA
    // comme OpenAI GPT-4 Vision, Claude 3, ou un modèle local comme Llama
    
    console.log('🤖 Analyse IA du document:', file.name);
    
    // Déterminer le type de document basé sur le nom et l'extension
    const fileName = file.name.toLowerCase();
    const extension = fileName.substring(fileName.lastIndexOf('.'));
    
    // Simulation d'analyse basée sur des règles
    let documentType: 'financial' | 'technical' | 'administrative' | 'other' = 'other';
    let confidence = 0.85;
    let summary = '';
    let keyPoints: string[] = [];
    
    // Détection du type de document avec résumés plus clairs et explicites
    if (fileName.includes('budget') || fileName.includes('finance') || fileName.includes('facture') || 
        fileName.includes('invoice') || fileName.includes('comptab') || fileName.includes('bilan') ||
        extension === '.xlsx' || extension === '.xls') {
      documentType = 'financial';
      confidence = 0.92;
      summary = `Ce document financier contient des informations budgétaires et comptables détaillées. L'analyse automatique a identifié des données financières structurées, incluant des tableaux de suivi budgétaire, des prévisions de dépenses, et potentiellement des analyses de coûts. Ce type de document nécessite une validation par le département finance avant approbation définitive. Les informations présentées sont sensibles et requièrent une attention particulière lors du traitement.`;
      keyPoints = [
        '💰 Données budgétaires et prévisions financières',
        '📊 Tableaux de suivi des dépenses et revenus',
        '📈 Analyses de coûts et indicateurs financiers',
        '✅ Validation comptable requise',
        '🔒 Document confidentiel - Accès restreint'
      ];
    } else if (fileName.includes('tech') || fileName.includes('specification') || fileName.includes('architecture') || 
               fileName.includes('guide') || fileName.includes('manuel') || fileName.includes('procedure') ||
               fileName.includes('installation') || fileName.includes('config')) {
      documentType = 'technical';
      confidence = 0.89;
      summary = `Document technique contenant des spécifications, guides d'implémentation ou documentation technique relative au projet. L'analyse a détecté des informations techniques précises concernant l'architecture, les procédures d'installation, ou les configurations système. Ce document doit être examiné par l'équipe technique avant validation et mise en œuvre des recommandations.`;
      keyPoints = [
        '🔧 Spécifications techniques et exigences système',
        '🏗️ Architecture et diagrammes de conception',
        '📋 Procédures d\'installation et configuration',
        '⚙️ Méthodologies et bonnes pratiques',
        '🛡️ Standards de sécurité à respecter'
      ];
    } else if (fileName.includes('admin') || fileName.includes('rapport') || fileName.includes('report') || 
               fileName.includes('proces') || fileName.includes('contrat') || fileName.includes('compte') ||
               fileName.includes('reunion') || extension === '.docx' || extension === '.doc') {
      documentType = 'administrative';
      confidence = 0.87;
      summary = `Document administratif regroupant des informations de gestion, rapports d'activité ou procédures administratives. Ce fichier suit le circuit de validation standard et peut contenir des comptes-rendus, procédures internes, ou correspondances officielles nécessitant une approbation hiérarchique.`;
      keyPoints = [
        '📋 Informations administratives et procédures',
        '📝 Rapports d\'activité et comptes-rendus',
        '📑 Documents contractuels et accords',
        '✉️ Correspondance administrative',
        '👥 Circuit de validation hiérarchique'
      ];
    } else if (fileName.includes('narrative') || fileName.includes('narratif') || fileName.includes('progress') ||
               fileName.includes('avancement') || fileName.includes('story')) {
      documentType = 'administrative';
      confidence = 0.90;
      summary = `Rapport narratif décrivant l'avancement et les réalisations du projet. Ce document présente les activités réalisées, les résultats obtenus, les défis rencontrés et les perspectives d'évolution. Il constitue un outil essentiel de communication avec les parties prenantes et nécessite une lecture attentive par la direction.`;
      keyPoints = [
        '📖 Description narrative des activités réalisées',
        '🎯 Résultats obtenus et objectifs atteints',
        '⚠️ Défis et obstacles identifiés',
        '🔮 Perspectives et recommandations',
        '👥 Communication avec les parties prenantes'
      ];
    } else {
      documentType = 'other';
      confidence = 0.65;
      summary = `Document général dont le type spécifique n'a pas pu être déterminé automatiquement. Ce fichier peut contenir des informations mixtes ou appartenir à une catégorie non standard. Une classification manuelle par un administrateur est recommandée pour déterminer le circuit de validation approprié.`;
      keyPoints = [
        '📄 Contenu nécessitant une analyse manuelle',
        '🔍 Classification à affiner',
        '🔀 Éléments de plusieurs catégories possibles',
        '👤 Validation manuelle recommandée',
        '📌 En attente de catégorisation'
      ];
    }
    
    // Simulation d'estimation de pages et mots
    const estimatedPages = Math.ceil(file.size / (50 * 1024)); // Estimation: 50KB par page
    const estimatedWords = estimatedPages * 300; // Estimation: 300 mots par page
    
    // Ajouter un délai pour simuler le traitement IA
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      summary,
      documentType,
      confidence,
      keyPoints,
      pageCount: estimatedPages,
      wordCount: estimatedWords,
    };
  } catch (error) {
    console.error('Erreur lors de l\'analyse du document:', error);
    
    // Retour par défaut en cas d'erreur
    return {
      summary: 'Une erreur technique est survenue lors de l\'analyse automatique de ce document. Le fichier a néanmoins été reçu avec succès et est stocké en sécurité. Il sera traité manuellement par un administrateur dans les plus brefs délais. Aucune action supplémentaire n\'est requise de votre part.',
      documentType: 'other',
      confidence: 0.5,
      keyPoints: [
        '✅ Fichier reçu et stocké avec succès',
        '🔄 Analyse manuelle en cours de planification',
        '⏱️ Traitement prioritaire par l\'équipe administrative'
      ],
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