import React from 'react';
import { Camera, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface HomeProps {
  onStartScan: () => void;
  onSignIn: () => void;
  isSigningIn: boolean;
}

const Home: React.FC<HomeProps> = ({ onStartScan, onSignIn, isSigningIn }) => {
  return (
    <div className="bg-white text-slate-900 font-sans overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 pb-32 overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-[120px] opacity-60 animate-pulse" />
          <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-rose-50 rounded-full blur-[120px] opacity-60" />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8">
              <Sparkles size={12} className="text-indigo-400" />
              <span>AI-Powered Interior Shopping</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8 text-slate-900">
              SHOP THE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">ROOM.</span>
            </h1>
            
            <p className="text-xl text-slate-500 font-medium mb-12 max-w-lg leading-relaxed">
              Turn any interior inspiration into a shoppable reality. Upload a photo, and our AI finds the exact furniture pieces for you.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={onStartScan}
                className="group relative px-10 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-indigo-600 transition-all hover:shadow-2xl hover:shadow-indigo-200 active:scale-95 flex items-center justify-center space-x-3"
              >
                <span>Get Started Now</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button 
                onClick={onSignIn}
                disabled={isSigningIn}
                className="px-10 py-5 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-sm border-2 border-slate-900 hover:bg-slate-50 transition-all active:scale-95 flex items-center justify-center space-x-3 disabled:opacity-50"
              >
                {isSigningIn ? (
                  <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                )}
                <span>{isSigningIn ? 'Signing In...' : 'Sign In with Google'}</span>
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] border-[12px] border-white">
              <img 
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80" 
                alt="Modern Interior" 
                className="w-full aspect-[4/5] object-cover"
              />
              
              {/* AI Detection Overlay Mockup */}
              <div className="absolute top-1/4 left-1/3 w-32 h-32 border-2 border-white/50 rounded-xl backdrop-blur-sm bg-white/10 flex items-center justify-center animate-pulse">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
              <div className="absolute bottom-1/3 right-1/4 w-24 h-24 border-2 border-white/50 rounded-xl backdrop-blur-sm bg-white/10 flex items-center justify-center animate-pulse delay-700">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            </div>
            
            {/* Floating Card */}
            <div className="absolute -bottom-10 -left-10 z-20 bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 max-w-[240px] hidden md:block">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <ShoppingBag size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Match Found</p>
                  <p className="font-bold text-slate-900">Velvet Sofa</p>
                </div>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full w-[95%] bg-indigo-600 rounded-full" />
              </div>
              <p className="text-[10px] font-bold text-slate-400 mt-2 text-right">95% ACCURACY</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black tracking-tighter mb-4">HOW IT WORKS.</h2>
            <p className="text-slate-500 font-medium">Three steps to your dream space.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              { 
                icon: Camera, 
                title: "SNAP A PHOTO", 
                desc: "Upload any interior photo that inspires you. From Pinterest, Instagram, or your own camera." 
              },
              { 
                icon: Sparkles, 
                title: "AI ANALYSIS", 
                desc: "Our advanced vision model identifies every piece of furniture, lighting, and decor in the scene." 
              },
              { 
                icon: ShoppingBag, 
                title: "SHOP MATCHES", 
                desc: "Instantly browse identical or similar products from top retailers with direct checkout links." 
              }
            ].map((feature, i) => (
              <div key={i} className="group p-10 bg-white rounded-[2rem] border border-slate-100 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-900 mb-8 group-hover:bg-slate-900 group-hover:text-white transition-colors duration-500">
                  <feature.icon size={32} />
                </div>
                <h3 className="text-xl font-black tracking-tight mb-4">{feature.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-6">
          <div className="relative bg-slate-900 rounded-[3rem] p-16 overflow-hidden text-center">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(79,70,229,0.2),transparent_70%)]" />
            
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-8 leading-tight">
                READY TO TRANSFORM <br /> YOUR SPACE?
              </h2>
              <button 
                onClick={onStartScan}
                className="px-12 py-6 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-indigo-50 transition-all hover:shadow-2xl active:scale-95"
              >
                Start Your First Scan
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white mr-3">
              <Camera size={16} />
            </div>
            <span className="text-lg font-black tracking-tighter uppercase">Shop the Room.</span>
          </div>
          
          <div className="flex gap-10">
            {['About', 'Privacy', 'Terms', 'Contact'].map(item => (
              <a key={item} href="#" className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">
                {item}
              </a>
            ))}
          </div>

          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            &copy; 2026 SHOP THE ROOM. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
