import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { Label } from '@/app/components/ui/label';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';

interface LoginProps {
  onLogin: (role: 'super-admin' | 'admin' | 'client') => void;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Demo login logic based on email
    if (email.includes('superadmin')) {
      onLogin('super-admin');
    } else if (email.includes('admin')) {
      onLogin('admin');
    } else {
      onLogin('client');
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center relative overflow-hidden" 
      style={{ backgroundColor: 'var(--background-color, #F8F9FA)' }}
    >
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-[#0066CC] to-[#3399FF] rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-[#FF6B35] to-[#FF8C5A] rounded-full opacity-10 blur-3xl"></div>
      </div>

      <Card className="w-full max-w-md mx-4 shadow-2xl border-0 relative z-10">
        <CardHeader className="space-y-4 text-center pb-8 bg-gradient-to-br from-[#003366] to-[#0066CC] text-white rounded-t-lg">
          {/* Logo */}
          <div className="mx-auto w-24 h-24 bg-white rounded-full flex items-center justify-center mb-2 shadow-lg p-2">
            <img src="https://images.unsplash.com/photo-1633419461186-7d40a38105ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBsb2dvfGVufDF8fHx8MTc2ODQ5MzAxOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" alt="Logo" className="w-full h-full object-cover rounded-full" />
          </div>
          
          <div>
            <CardTitle className="text-3xl font-bold text-white">LuxTrack</CardTitle>
            <CardDescription className="text-blue-100 mt-2">
              Plateforme de Suivi de Projets
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pt-8 pb-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-[#495057]">
                Adresse e-mail
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#6C757D]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="nom@luxtrack.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 border-[#DEE2E6] focus:border-[#0066CC] focus:ring-[#0066CC]"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold text-[#495057]">
                Mot de passe
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#6C757D]" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12 border-[#DEE2E6] focus:border-[#0066CC] focus:ring-[#0066CC]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6C757D] hover:text-[#495057] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-[#DEE2E6] text-[#0066CC] focus:ring-[#0066CC]"
                />
                <span className="text-sm text-[#6C757D]">Se souvenir de moi</span>
              </label>
              <a href="#" className="text-sm text-[#0066CC] hover:text-[#003366] font-medium transition-colors">
                Mot de passe oublié ?
              </a>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-[#0066CC] to-[#3399FF] hover:from-[#003366] hover:to-[#0066CC] text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all"
            >
              Se connecter
            </Button>
          </form>

          {/* Demo Accounts Info */}
          <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-orange-50 rounded-lg border border-[#DEE2E6]">
            <p className="text-xs font-semibold text-[#495057] mb-2">🔐 Comptes de démonstration :</p>
            <div className="space-y-1 text-xs text-[#6C757D]">
              <p>• <strong className="text-[#0066CC]">superadmin@luxtrack.com</strong> - Super Admin</p>
              <p>• <strong className="text-[#0066CC]">admin@luxtrack.com</strong> - Admin</p>
              <p>• <strong className="text-[#0066CC]">client@luxtrack.com</strong> - Client</p>
            </div>
          </div>
        </CardContent>

        {/* Footer */}
        <div className="px-6 pb-6 text-center">
          <p className="text-xs text-[#ADB5BD]">
            © 2026 LuxTrack - Plateforme de suivi de projets
          </p>
        </div>
      </Card>
    </div>
  );
}