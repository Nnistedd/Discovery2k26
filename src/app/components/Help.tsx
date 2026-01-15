import { HelpCircle, Book, MessageCircle, Mail, Phone, FileText, Video, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/app/components/ui/accordion';

interface HelpProps {
  onNavigate: (page: string) => void;
}

export function Help({ onNavigate }: HelpProps) {
  const faqs = [
    {
      question: 'Comment créer un nouveau projet ?',
      answer: 'Pour créer un nouveau projet, accédez à la page "Projets" depuis le menu de gauche, puis cliquez sur le bouton "Nouveau projet". Remplissez les informations requises (nom, description, dates, participants) et cliquez sur "Créer".',
    },
    {
      question: 'Comment uploader un livrable ?',
      answer: 'Accédez à la page "Livrables", sélectionnez le livrable concerné, puis cliquez sur le bouton "Uploader". Sélectionnez votre fichier et confirmez l\'upload. Attention : une fois uploadé, le fichier ne peut pas être modifié.',
    },
    {
      question: 'Comment ajouter un utilisateur au projet ?',
      answer: 'En tant que Super Admin, allez dans "Gestion des utilisateurs", créez un nouvel utilisateur avec son rôle (Admin ou Client), puis assignez-le au projet dans la page de détail du projet.',
    },
    {
      question: 'Que faire si je dépasse la deadline ?',
      answer: 'Si vous uploadez un fichier après la deadline, il sera marqué comme "En retard". Le système notifiera automatiquement les administrateurs. Contactez votre responsable de projet pour discuter de la situation.',
    },
    {
      question: 'Comment modifier mes notifications ?',
      answer: 'Rendez-vous dans la page "Paramètres", section "Notifications". Vous pouvez activer ou désactiver les notifications par email, par SMS, et choisir les types de notifications que vous souhaitez recevoir.',
    },
    {
      question: 'Comment récupérer un élément supprimé ?',
      answer: 'Les éléments supprimés sont déplacés dans la corbeille où ils restent pendant 30 jours. Accédez à la corbeille depuis le menu et restaurez l\'élément souhaité avant qu\'il ne soit définitivement supprimé.',
    },
    {
      question: 'Quels formats de fichiers sont acceptés ?',
      answer: 'La plateforme accepte tous les formats de fichiers courants : PDF, Word (.doc, .docx), Excel (.xls, .xlsx), PowerPoint, images (JPG, PNG), archives (ZIP, RAR), etc. La taille maximale par fichier est de 50 MB.',
    },
    {
      question: 'Comment changer mon mot de passe ?',
      answer: 'Allez dans "Mon compte", section "Sécurité", puis cliquez sur "Modifier" à côté de "Mot de passe". Entrez votre mot de passe actuel, puis le nouveau mot de passe deux fois pour confirmation.',
    },
  ];

  const resources = [
    {
      icon: Book,
      title: 'Guide utilisateur',
      description: 'Documentation complète de la plateforme',
      action: 'Télécharger le PDF',
      color: 'blue',
    },
    {
      icon: Video,
      title: 'Tutoriels vidéo',
      description: 'Apprenez à utiliser la plateforme en vidéo',
      action: 'Regarder les vidéos',
      color: 'purple',
    },
    {
      icon: FileText,
      title: 'Notes de version',
      description: 'Découvrez les dernières fonctionnalités',
      action: 'Voir les notes',
      color: 'green',
    },
  ];

  const contacts = [
    {
      icon: Mail,
      title: 'Email',
      value: 'support@luxtrack.com',
      description: 'Réponse sous 24h',
    },
    {
      icon: Phone,
      title: 'Téléphone',
      value: '+352 12 34 56 78',
      description: 'Lun-Ven, 9h-18h',
    },
    {
      icon: MessageCircle,
      title: 'Chat en direct',
      value: 'Disponible',
      description: 'Temps de réponse : ~5 min',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Centre d'aide</h1>
          <p className="text-slate-500 mt-1">Trouvez des réponses à vos questions</p>
        </div>
        <Button variant="outline" onClick={() => onNavigate('dashboard')}>
          ← Retour au dashboard
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <HelpCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="search"
              placeholder="Rechercher une question ou un sujet..."
              className="pl-11 h-12 text-lg"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resources.map((resource) => {
          const Icon = resource.icon;
          const colorClasses = {
            blue: 'bg-blue-100 text-blue-600',
            purple: 'bg-purple-100 text-purple-600',
            green: 'bg-green-100 text-green-600',
          };

          return (
            <Card key={resource.title} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[resource.color]} mb-3`}>
                  <Icon className="w-6 h-6" />
                </div>
                <CardTitle className="text-lg">{resource.title}</CardTitle>
                <CardDescription>{resource.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  {resource.action}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle>Questions fréquentes</CardTitle>
          <CardDescription>Réponses aux questions les plus courantes</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-slate-600">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card>
        <CardHeader>
          <CardTitle>Besoin d'aide supplémentaire ?</CardTitle>
          <CardDescription>Notre équipe est là pour vous aider</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {contacts.map((contact) => {
              const Icon = contact.icon;

              return (
                <div
                  key={contact.title}
                  className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-slate-900 mb-1">{contact.title}</h3>
                      <p className="text-sm text-blue-600 font-medium mb-1">{contact.value}</p>
                      <p className="text-xs text-slate-500">{contact.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Chatbot Suggestion */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Assistant IA disponible</h3>
                <p className="text-sm text-slate-600">Posez vos questions à notre chatbot intelligent</p>
              </div>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Ouvrir le chat
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}