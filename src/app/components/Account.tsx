import { User, Mail, Phone, Building2, Shield, Calendar, Save } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { useState, useEffect } from 'react';
import { getUser, updateUser } from '@/lib/local-db';
import { toast } from 'sonner';

interface AccountProps {
  onNavigate: (page: string) => void;
  userId: string;
}

export function Account({ onNavigate, userId }: AccountProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    role: '',
  });

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const user = await getUser(userId);
      if (user) {
        setFormData({
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          organization: user.organization || '',
          role: user.role,
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      toast.error('Erreur lors du chargement de votre profil');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateUser(userId, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        organization: formData.organization,
      });
      toast.success('Profil mis à jour avec succès');
    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde:', error);
      toast.error(error.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super-admin':
        return <Badge className="bg-purple-100 text-purple-700 border-purple-200">Super Admin</Badge>;
      case 'admin':
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Admin</Badge>;
      case 'client':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Client</Badge>;
      default:
        return <Badge variant="outline">Utilisateur</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Chargement du profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Mon compte</h1>
          <p className="text-slate-500 mt-1">Gérez vos informations personnelles</p>
        </div>
        <Button
          variant="outline"
          onClick={() => onNavigate('dashboard')}
        >
          ← Retour au dashboard
        </Button>
      </div>

      {/* Profile Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Informations du profil</CardTitle>
              <CardDescription>Vos informations personnelles et professionnelles</CardDescription>
            </div>
            {getRoleBadge(formData.role)}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-semibold">
              {formData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-900">{formData.name}</h3>
              <p className="text-slate-500">{formData.email}</p>
              <p className="text-sm text-slate-400 mt-1">{formData.organization || 'Aucune organisation'}</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">
                <User className="w-4 h-4 inline mr-2" />
                Nom complet
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Votre nom complet"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                <Mail className="w-4 h-4 inline mr-2" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="votre.email@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">
                <Phone className="w-4 h-4 inline mr-2" />
                Téléphone
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+352 123 456 789"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organization">
                <Building2 className="w-4 h-4 inline mr-2" />
                Organisation
              </Label>
              <Input
                id="organization"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                placeholder="Nom de votre organisation"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Enregistrer les modifications
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Security Section */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Shield className="w-5 h-5 inline mr-2" />
            Sécurité
          </CardTitle>
          <CardDescription>Gérez la sécurité de votre compte</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
            <div>
              <p className="font-medium text-slate-900">Mot de passe</p>
              <p className="text-sm text-slate-500">Dernière modification il y a 30 jours</p>
            </div>
            <Button variant="outline" size="sm">
              Modifier
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
            <div>
              <p className="font-medium text-slate-900">Authentification à deux facteurs</p>
              <p className="text-sm text-slate-500">Ajoutez une couche de sécurité supplémentaire</p>
            </div>
            <Button variant="outline" size="sm">
              Activer
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Section */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Calendar className="w-5 h-5 inline mr-2" />
            Activité récente
          </CardTitle>
          <CardDescription>Historique de vos actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 border border-slate-200 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="text-sm text-slate-900">Connexion réussie</p>
                <p className="text-xs text-slate-500">Aujourd'hui à 09:30</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 border border-slate-200 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="text-sm text-slate-900">Profil mis à jour</p>
                <p className="text-xs text-slate-500">Hier à 14:25</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 border border-slate-200 rounded-lg">
              <div className="w-2 h-2 bg-slate-300 rounded-full mt-2"></div>
              <div className="flex-1">
                <p className="text-sm text-slate-900">Fichier uploadé</p>
                <p className="text-xs text-slate-500">Il y a 3 jours</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
