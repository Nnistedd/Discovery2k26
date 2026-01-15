import { ArrowLeft } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';

interface EmailTemplatesProps {
  onNavigate: (page: string) => void;
}

export function EmailTemplates({ onNavigate }: EmailTemplatesProps) {
  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => onNavigate('dashboard')} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Retour
      </Button>

      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Notifications par e-mail</h1>
        <p className="text-slate-500 mt-1">Aperçu des modèles de notifications automatiques</p>
      </div>

      <Tabs defaultValue="reminder">
        <TabsList>
          <TabsTrigger value="reminder">Rappel échéance</TabsTrigger>
          <TabsTrigger value="confirmation">Confirmation réception</TabsTrigger>
          <TabsTrigger value="late">Alerte retard</TabsTrigger>
          <TabsTrigger value="new-deliverable">Nouveau livrable</TabsTrigger>
        </TabsList>

        {/* Reminder Email */}
        <TabsContent value="reminder">
          <Card>
            <CardHeader>
              <CardTitle>E-mail de rappel d'échéance</CardTitle>
              <CardDescription>Envoyé 3 jours avant la date limite</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-white border-2 border-slate-200 rounded-lg p-8 max-w-2xl mx-auto">
                <div className="bg-blue-600 text-white p-6 rounded-t-lg -m-8 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1.5">
                      <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-md" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">LuxTrack</h2>
                      <p className="text-sm text-blue-100">Plateforme de suivi de projets</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-slate-900">Rappel : Date limite approche</h3>
                  
                  <p className="text-slate-700">Bonjour [Nom du client],</p>
                  
                  <p className="text-slate-700">
                    Nous vous rappelons qu'un livrable arrive bientôt à échéance pour le projet{' '}
                    <strong>Infrastructure Mali</strong>.
                  </p>

                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">Rapport technique Q1</p>
                        <p className="text-sm text-slate-600 mt-1">Format attendu : PDF</p>
                        <p className="text-sm font-semibold text-orange-600 mt-2">
                          Date limite : 20 janvier 2026 (dans 3 jours)
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-700">
                    Pour uploader votre fichier, connectez-vous à votre espace client et accédez à la page du projet.
                  </p>

                  <div className="pt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      Accéder au projet
                    </Button>
                  </div>

                  <div className="pt-6 border-t text-sm text-slate-500">
                    <p>Cordialement,</p>
                    <p className="font-medium text-slate-700 mt-1">L'équipe LuxTrack</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Confirmation Email */}
        <TabsContent value="confirmation">
          <Card>
            <CardHeader>
              <CardTitle>E-mail de confirmation de réception</CardTitle>
              <CardDescription>Envoyé immédiatement après l'upload d'un fichier</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-white border-2 border-slate-200 rounded-lg p-8 max-w-2xl mx-auto">
                <div className="bg-green-600 text-white p-6 rounded-t-lg -m-8 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1.5">
                      <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-md" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">LuxTrack</h2>
                      <p className="text-sm text-green-100">Plateforme de suivi de projets</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-slate-900">✓ Fichier reçu avec succès</h3>
                  
                  <p className="text-slate-700">Bonjour [Nom du client],</p>
                  
                  <p className="text-slate-700">
                    Nous confirmons la réception de votre fichier pour le projet{' '}
                    <strong>Infrastructure Mali</strong>.
                  </p>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">Rapport technique Q1</p>
                        <p className="text-sm text-slate-600 mt-1">Fichier : rapport_q1_2026.pdf</p>
                        <p className="text-sm text-slate-600">Taille : 2.4 MB</p>
                        <p className="text-sm font-semibold text-green-600 mt-2">
                          Reçu le : 18 janvier 2026 à 14:32
                        </p>
                        <p className="text-sm text-green-600">
                          Statut : Reçu à temps (2 jours avant échéance)
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-700">
                    Votre fichier a été transmis à l'administrateur responsable pour validation.
                    Vous recevrez une notification une fois le fichier validé.
                  </p>

                  <div className="pt-6 border-t text-sm text-slate-500">
                    <p>Merci pour votre collaboration,</p>
                    <p className="font-medium text-slate-700 mt-1">L'équipe LuxTrack</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Late Alert Email */}
        <TabsContent value="late">
          <Card>
            <CardHeader>
              <CardTitle>E-mail d'alerte de retard</CardTitle>
              <CardDescription>Envoyé lorsqu'un fichier est reçu après la date limite</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-white border-2 border-slate-200 rounded-lg p-8 max-w-2xl mx-auto">
                <div className="bg-red-600 text-white p-6 rounded-t-lg -m-8 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1.5">
                      <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-md" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">LuxTrack</h2>
                      <p className="text-sm text-red-100">Plateforme de suivi de projets</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-slate-900">⚠ Fichier reçu en retard</h3>
                  
                  <p className="text-slate-700">Bonjour [Nom de l'admin],</p>
                  
                  <p className="text-slate-700">
                    Un fichier a été reçu <strong>après la date limite</strong> pour le projet{' '}
                    <strong>Infrastructure Mali</strong>.
                  </p>

                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">Cahier des charges</p>
                        <p className="text-sm text-slate-600 mt-1">Client : ACME Corporation</p>
                        <p className="text-sm text-slate-600">Fichier : cahier_charges.docx</p>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-slate-600">
                            Date limite : <span className="font-medium">5 janvier 2026</span>
                          </p>
                          <p className="text-sm font-semibold text-red-600">
                            Date de réception : 8 janvier 2026 (3 jours de retard)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-700">
                    Veuillez examiner ce fichier et prendre les mesures nécessaires.
                  </p>

                  <div className="pt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      Voir le fichier
                    </Button>
                  </div>

                  <div className="pt-6 border-t text-sm text-slate-500">
                    <p>Notification automatique,</p>
                    <p className="font-medium text-slate-700 mt-1">Système LuxTrack</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* New Deliverable Email */}
        <TabsContent value="new-deliverable">
          <Card>
            <CardHeader>
              <CardTitle>E-mail de nouveau livrable</CardTitle>
              <CardDescription>Envoyé au client lorsqu'un nouveau livrable est créé</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-white border-2 border-slate-200 rounded-lg p-8 max-w-2xl mx-auto">
                <div className="bg-blue-600 text-white p-6 rounded-t-lg -m-8 mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-1.5">
                      <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-md" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">LuxTrack</h2>
                      <p className="text-sm text-blue-100">Plateforme de suivi de projets</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-slate-900">Nouveau livrable à fournir</h3>
                  
                  <p className="text-slate-700">Bonjour [Nom du client],</p>
                  
                  <p className="text-slate-700">
                    Un nouveau livrable a été ajouté à votre projet{' '}
                    <strong>Infrastructure Mali</strong>.
                  </p>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">Plan de communication</p>
                        <p className="text-sm text-slate-600 mt-1">
                          Description : Stratégie de communication pour le projet
                        </p>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-slate-600">
                            Format attendu : <span className="font-medium">PowerPoint (PPTX)</span>
                          </p>
                          <p className="text-sm font-semibold text-blue-600">
                            Date limite : 30 janvier 2026
                          </p>
                        </div>
                        <p className="text-sm text-slate-600 mt-2">
                          Admin responsable : Sophie Martin
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-700">
                    Merci de préparer et d'uploader ce fichier avant la date limite indiquée.
                  </p>

                  <div className="pt-4">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      Voir le projet
                    </Button>
                  </div>

                  <div className="pt-6 border-t text-sm text-slate-500">
                    <p>Cordialement,</p>
                    <p className="font-medium text-slate-700 mt-1">L'équipe LuxTrack</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}