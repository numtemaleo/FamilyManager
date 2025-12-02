
import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';

type AuthView = 'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD';

interface AuthPagesProps {
  onLogin: () => void;
}

const AuthPages: React.FC<AuthPagesProps> = ({ onLogin }) => {
  const [view, setView] = useState<AuthView>('LOGIN');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [familyName, setFamilyName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Simulate API Call
    setTimeout(() => {
      setIsLoading(false);
      
      // Mock Validation
      if (view === 'LOGIN' && email === 'fail@test.com') {
        setError("Email ou mot de passe incorrect.");
        return;
      }
      
      if (view === 'FORGOT_PASSWORD') {
        alert("Un email de réinitialisation a été envoyé !");
        setView('LOGIN');
        return;
      }

      // Success -> Redirect to App
      onLogin();
    }, 1500);
  };

  const renderForm = () => {
    switch (view) {
      case 'LOGIN':
        return (
          <div className="animate-fade-in space-y-6">
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Bon retour 👋</h2>
              <p className="text-slate-500">Connectez-vous pour gérer votre famille.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {error}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email professionnel ou personnel</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    required 
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    placeholder="nom@exemple.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                   <label className="block text-sm font-medium text-slate-700">Mot de passe</label>
                   <button type="button" onClick={() => setView('FORGOT_PASSWORD')} className="text-xs font-semibold text-indigo-600 hover:underline">Oublié ?</button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required 
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-slate-900/20"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Se connecter'}
              </button>
            </form>

            <div className="text-center text-sm text-slate-500">
              Pas encore de compte ?{' '}
              <button onClick={() => setView('REGISTER')} className="text-indigo-600 font-bold hover:underline">
                Créer ma famille
              </button>
            </div>
          </div>
        );

      case 'REGISTER':
        return (
          <div className="animate-fade-in space-y-6">
             <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">Commencer l'aventure 🚀</h2>
              <p className="text-slate-500">Créez votre espace familial en 30 secondes.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Prénom</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Alice"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom de Famille</label>
                  <input 
                    type="text" 
                    required 
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Martin"
                    value={familyName}
                    onChange={e => setFamilyName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    required 
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="nom@exemple.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required 
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-1">Au moins 8 caractères.</p>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-indigo-600/20"
              >
                 {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Créer mon compte'}
              </button>
            </form>

            <div className="text-center text-sm text-slate-500">
              Déjà inscrit ?{' '}
              <button onClick={() => setView('LOGIN')} className="text-indigo-600 font-bold hover:underline">
                Se connecter
              </button>
            </div>
          </div>
        );

      case 'FORGOT_PASSWORD':
        return (
          <div className="animate-fade-in space-y-6">
            <button onClick={() => setView('LOGIN')} className="text-slate-500 hover:text-slate-800 flex items-center gap-1 text-sm font-medium mb-4">
               <ArrowLeft size={16} /> Retour
            </button>
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Mot de passe oublié ?</h2>
              <p className="text-slate-500">Pas de panique. Entrez votre email pour recevoir un lien de réinitialisation.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    required 
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    placeholder="nom@exemple.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                 {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Envoyer le lien'}
              </button>
            </form>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
           <div className="mb-10 flex items-center gap-2">
              <ShieldCheck className="text-emerald-500" size={32} />
              <span className="text-2xl font-bold text-slate-900 tracking-tight">Financy</span>
           </div>
           
           {renderForm()}
           
           <div className="mt-12 pt-6 border-t border-slate-100 text-center text-xs text-slate-400">
              © 2023 Financy Inc. Tous droits réservés. <br/>
              <a href="#" className="hover:text-slate-600">Confidentialité</a> • <a href="#" className="hover:text-slate-600">Conditions</a>
           </div>
        </div>
      </div>

      {/* Right Side - Visual (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center p-12 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-slate-900 opacity-90 z-10"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center grayscale opacity-20"></div>
        
        <div className="relative z-20 max-w-lg">
           <div className="mb-8">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">
                 SaaS Familial v2.0
               </div>
               <h1 className="text-5xl font-extrabold mb-6 leading-tight">
                 Pilotez vos finances comme un Pro.
               </h1>
               <p className="text-lg text-slate-400 leading-relaxed mb-8">
                 "Financy a transformé notre gestion familiale. Nous avons économisé 15% dès le premier mois grâce à une meilleure visibilité."
               </p>
               <div className="flex items-center gap-4">
                  <div className="flex -space-x-3">
                     {[1,2,3].map(i => (
                       <div key={i} className={`w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-700 flex items-center justify-center text-xs font-bold bg-cover`} style={{ backgroundImage: `url(https://i.pravatar.cc/100?img=${i+10})`}}></div>
                     ))}
                  </div>
                  <div className="text-sm">
                     <span className="font-bold text-white">500+ Familles</span> nous font confiance.
                  </div>
               </div>
           </div>

           {/* Feature Grid */}
           <div className="grid grid-cols-2 gap-4 mt-12">
              {[
                "Bilan & Compte de résultat",
                "Gestion de Patrimoine",
                "Assistant IA Dédié",
                "Sécurisé & Privé"
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10 backdrop-blur-sm">
                   <CheckCircle2 className="text-emerald-400 shrink-0" size={18} />
                   <span className="text-sm font-medium">{feat}</span>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPages;
