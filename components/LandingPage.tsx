
import React from 'react';
import { 
  ArrowRight, CheckCircle2, ShieldCheck, PieChart, Users, Bot, 
  FileSpreadsheet, Smartphone, MessageCircle, Star, TrendingUp, Layout
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* --- Navbar --- */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-emerald-500" size={32} />
            <span className="text-2xl font-bold tracking-tight text-slate-900">Financy</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Fonctionnalités</a>
            <a href="#pricing" className="hover:text-indigo-600 transition-colors">Tarifs</a>
            <a href="#testimonials" className="hover:text-indigo-600 transition-colors">Témoignages</a>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden md:block text-slate-600 font-medium hover:text-slate-900">Se connecter</button>
            <button 
              onClick={onStart}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-full font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Commencer Gratuitement
            </button>
          </div>
        </div>
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-indigo-50 to-white -z-10"></div>
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-bold mb-8 animate-fade-in-up">
            <Star size={14} fill="currentColor" />
            Nouveau : Assistant IA inclus dans la version Beta
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
            Gérez votre Famille comme une <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Entreprise à Succès.</span>
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            La première plateforme tout-en-un pour la comptabilité, le patrimoine et la gouvernance familiale. Fini les fichiers Excel cassés.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <button 
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2"
            >
              Démo Interactive <ArrowRight size={20} />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
              Voir la vidéo
            </button>
          </div>

          {/* Mockup Visual */}
          <div className="relative max-w-5xl mx-auto">
            <div className="absolute inset-0 bg-indigo-600 blur-3xl opacity-20 -z-10 rounded-full"></div>
            <div className="bg-slate-900 p-2 rounded-2xl shadow-2xl ring-1 ring-slate-900/10">
              <div className="bg-slate-50 rounded-xl overflow-hidden aspect-[16/9] flex relative border border-slate-800/50">
                {/* Simulated Sidebar */}
                <div className="w-48 bg-slate-900 hidden md:flex flex-col p-4 gap-4 border-r border-slate-800">
                    <div className="flex items-center gap-2 mb-4">
                         <div className="w-6 h-6 rounded bg-emerald-500"></div>
                         <div className="h-4 w-20 bg-slate-700 rounded"></div>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded opacity-50"></div>
                    <div className="h-2 w-3/4 bg-slate-800 rounded opacity-50"></div>
                    <div className="h-2 w-5/6 bg-slate-800 rounded opacity-50"></div>
                </div>
                {/* Simulated Content */}
                <div className="flex-1 p-6 bg-slate-50">
                    <div className="flex justify-between mb-8">
                        <div className="h-8 w-48 bg-white rounded shadow-sm"></div>
                        <div className="h-8 w-8 bg-indigo-100 rounded-full"></div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-200"></div>
                        <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-200"></div>
                        <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-200"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div className="h-48 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center justify-center">
                             <TrendingUp className="text-emerald-500 w-12 h-12 opacity-50" />
                         </div>
                         <div className="h-48 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center justify-center">
                             <PieChart className="text-indigo-500 w-12 h-12 opacity-50" />
                         </div>
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Pain Points --- */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Pourquoi changer vos habitudes ?</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">
              La gestion familiale traditionnelle a atteint ses limites. Il est temps de passer à la vitesse supérieure.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 mb-6">
                <FileSpreadsheet size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Excel est compliqué</h3>
              <p className="text-slate-500 leading-relaxed">
                Formules cassées, fichiers perdus, pas de collaboration temps réel. Un cauchemar à maintenir sur le long terme.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-6">
                <Smartphone size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">Banques limitées</h3>
              <p className="text-slate-500 leading-relaxed">
                Votre app bancaire ne gère pas votre patrimoine immobilier, vos dettes entre proches ou vos projets futurs.
              </p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                <MessageCircle size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">WhatsApp désorganisé</h3>
              <p className="text-slate-500 leading-relaxed">
                "Tu me dois 20€"... Retrouver une dépense vieille de 3 mois dans une conversation est impossible.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --- Features --- */}
      <section id="features" className="py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-6">
                Pilotage Financier
              </div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">
                Des outils de pro, <br/>simplifiés pour vous.
              </h2>
              <p className="text-lg text-slate-500 mb-8 leading-relaxed">
                Obtenez une vision claire avec un Bilan et un Compte de Résultat automatique. Suivez votre Cashflow et anticipez les fins de mois difficiles.
              </p>
              <ul className="space-y-4">
                {[
                  "Plan comptable familial pré-configuré",
                  "Calcul automatique du Reste à Vivre",
                  "Suivi des abonnements récurrents"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                    <CheckCircle2 className="text-emerald-500" size={20} /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-100 to-purple-50 rounded-3xl transform rotate-3"></div>
              <div className="relative bg-white border border-slate-200 rounded-2xl shadow-xl p-6 transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-center justify-between mb-6">
                   <h4 className="font-bold text-slate-700">Cashflow Mensuel</h4>
                   <span className="text-emerald-500 font-bold">+2,450 €</span>
                </div>
                {/* Mock Chart */}
                <div className="flex items-end justify-between h-40 gap-2">
                    {[40, 60, 45, 70, 50, 80, 65].map((h, i) => (
                        <div key={i} className="w-full bg-indigo-500 rounded-t-lg" style={{ height: `${h}%`, opacity: (i+3)/10 }}></div>
                    ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
             <div className="order-2 lg:order-1 relative">
                <div className="absolute inset-0 bg-gradient-to-tl from-emerald-100 to-teal-50 rounded-3xl transform -rotate-3"></div>
                <div className="relative bg-white border border-slate-200 rounded-2xl shadow-xl p-8">
                    <div className="space-y-4">
                         <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                             <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center"><Bot className="text-indigo-600"/></div>
                             <div className="flex-1">
                                 <p className="text-sm font-bold text-slate-700">Assistant IA</p>
                                 <p className="text-xs text-slate-500">J'ai bien noté le resto de 50€ pour Alice.</p>
                             </div>
                         </div>
                         <div className="flex justify-end">
                             <div className="bg-indigo-600 text-white px-4 py-2 rounded-xl rounded-tr-none text-sm">
                                 Merci ! Ajoute aussi 20€ que je dois à Bob.
                             </div>
                         </div>
                    </div>
                </div>
             </div>
             <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-6">
                Intelligence Artificielle
              </div>
              <h2 className="text-4xl font-bold text-slate-900 mb-6">
                Parlez à votre argent.
              </h2>
              <p className="text-lg text-slate-500 mb-8 leading-relaxed">
                Plus besoin de formulaires complexes. Dites simplement à l'assistant ce que vous avez dépensé, et il catégorise tout pour vous.
              </p>
              <button onClick={onStart} className="text-indigo-600 font-bold hover:underline flex items-center gap-2">
                  Essayer l'assistant <ArrowRight size={16}/>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* --- Social Proof --- */}
      <section id="testimonials" className="py-24 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-16">Ils gèrent leur famille avec Financy</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Famille Durand", quote: "Depuis que nous utilisons Financy, nous avons économisé 15% sur nos charges fixes grâce à une meilleure visibilité.", role: "Utilisateurs depuis 6 mois" },
              { name: "Marc & Sophie", quote: "La gestion des dettes entre nous a sauvé notre couple. Plus de 'tu me dois combien déjà ?'. Tout est clair.", role: "Utilisateurs Beta" },
              { name: "Famille Bensoussan", quote: "L'approche 'Entreprise' est géniale pour l'éducation financière des enfants. Ils comprennent enfin le budget.", role: "Famille de 5" },
            ].map((t, i) => (
              <div key={i} className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
                <div className="flex justify-center gap-1 mb-4 text-amber-400">
                  {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-300 mb-6 italic">"{t.quote}"</p>
                <div className="font-bold">{t.name}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">{t.role}</div>
              </div>
            ))}
          </div>
          <div className="mt-16 pt-8 border-t border-slate-800 flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale">
              <span className="text-xl font-bold">Stripe</span>
              <span className="text-xl font-bold">Google Cloud</span>
              <span className="text-xl font-bold">Supabase</span>
              <span className="text-xl font-bold">Gemini AI</span>
          </div>
        </div>
      </section>

      {/* --- Pricing --- */}
      <section id="pricing" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Un prix simple et transparent</h2>
            <p className="text-slate-500">Commencez gratuitement, passez Pro quand vous êtes prêts.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <div className="p-8 rounded-3xl border border-slate-200 bg-white">
               <h3 className="text-2xl font-bold text-slate-900 mb-2">Découverte</h3>
               <div className="text-4xl font-extrabold text-slate-900 mb-6">0€ <span className="text-lg font-medium text-slate-500">/mois</span></div>
               <p className="text-slate-500 mb-8">Pour les couples qui veulent s'organiser simplement.</p>
               <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-slate-700"><CheckCircle2 size={18} className="text-slate-400"/> 1 Famille</li>
                  <li className="flex items-center gap-3 text-slate-700"><CheckCircle2 size={18} className="text-slate-400"/> 2 Membres max</li>
                  <li className="flex items-center gap-3 text-slate-700"><CheckCircle2 size={18} className="text-slate-400"/> Compta basique</li>
                  <li className="flex items-center gap-3 text-slate-700"><CheckCircle2 size={18} className="text-slate-400"/> 1 Projet</li>
               </ul>
               <button onClick={onStart} className="w-full py-3 rounded-xl border-2 border-slate-900 text-slate-900 font-bold hover:bg-slate-50 transition-colors">
                   Commencer Gratuit
               </button>
            </div>

            {/* Pro Plan */}
            <div className="p-8 rounded-3xl border-2 border-indigo-600 bg-slate-900 text-white relative shadow-2xl transform scale-105">
               <div className="absolute top-0 right-0 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl uppercase tracking-wider">
                   Recommandé
               </div>
               <h3 className="text-2xl font-bold text-white mb-2">Premium</h3>
               <div className="text-4xl font-extrabold text-white mb-6">9.99€ <span className="text-lg font-medium text-slate-400">/mois</span></div>
               <p className="text-slate-300 mb-8">La puissance d'un ERP pour toute la famille.</p>
               <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3"><CheckCircle2 size={18} className="text-emerald-400"/> Membres illimités</li>
                  <li className="flex items-center gap-3"><CheckCircle2 size={18} className="text-emerald-400"/> Assistant IA Illimité</li>
                  <li className="flex items-center gap-3"><CheckCircle2 size={18} className="text-emerald-400"/> Gestion Patrimoine Avancée</li>
                  <li className="flex items-center gap-3"><CheckCircle2 size={18} className="text-emerald-400"/> Exports PDF & Comptables</li>
               </ul>
               <button onClick={onStart} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-900/50">
                   Essayer gratuitement 14 jours
               </button>
            </div>
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex items-center gap-2">
                <ShieldCheck className="text-slate-400" size={24} />
                <span className="font-bold text-slate-700">Financy</span>
           </div>
           <div className="text-sm text-slate-500">
               © 2023 Financy Inc. Tous droits réservés.
           </div>
           <div className="flex gap-6 text-sm text-slate-500">
               <a href="#" className="hover:text-indigo-600">Confidentialité</a>
               <a href="#" className="hover:text-indigo-600">CGU</a>
               <a href="#" className="hover:text-indigo-600">Contact</a>
           </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
