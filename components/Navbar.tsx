import React, { useEffect, useState } from 'react';
import { Camera, LayoutDashboard, Menu, LogIn, LogOut, User, Heart, Globe, X, Sparkles } from 'lucide-react';
import { ViewState, UserProfile } from '../types';
import { auth, signInWithGoogle, logout } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import Logo from './Logo';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || '',
          photoURL: firebaseUser.photoURL || '',
          createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
        });
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const NavItem = ({ view, label, icon: Icon }: { view: ViewState; label: string; icon: React.ElementType }) => (
    <button
      onClick={() => {
        setView(view);
        setIsMenuOpen(false);
      }}
      className={`flex items-center space-x-2 px-6 py-2 rounded-full transition-all duration-300 ${
        currentView === view 
          ? 'text-white bg-slate-900 font-bold shadow-lg' 
          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-bold'
      }`}
    >
      <Icon size={16} />
      <span className="text-sm uppercase tracking-widest">{label}</span>
    </button>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-2xl border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between h-20 items-center">
          <div 
            className="flex items-center cursor-pointer group" 
            onClick={() => setView(user ? 'dashboard' : 'home')}
          >
            <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-white mr-3 group-hover:rotate-12 transition-transform">
              <Camera size={20} />
            </div>
            <span className="text-xl font-black tracking-tighter">SHOP THE ROOM.</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-1">
            {currentView !== 'home' && <NavItem view="inspiration" label="Inspiration" icon={Sparkles} />}
            {user ? (
              <>
                <NavItem view="dashboard" label="Dashboard" icon={LayoutDashboard} />
                <NavItem view="scan" label="New Scan" icon={Camera} />
                <NavItem view="collection" label="Collection" icon={Heart} />
                
                <div className="w-px h-6 bg-slate-200 mx-4" />

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-3 pl-2">
                    <div className="text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Designer</p>
                      <p className="text-sm font-bold text-slate-900">{user.displayName.split(' ')[0]}</p>
                    </div>
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border-2 border-slate-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <User size={20} />
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={logout}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all"
                    title="Logout"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </>
            ) : (
              <button 
                onClick={signInWithGoogle}
                className="px-8 py-3 bg-slate-900 text-white rounded-full text-sm font-black uppercase tracking-widest hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-100 transition-all active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 right-0 bg-white border-b border-slate-100 p-6 shadow-2xl animate-in slide-in-from-top-4">
          <div className="flex flex-col space-y-4">
            {currentView !== 'home' && <NavItem view="inspiration" label="Inspiration" icon={Sparkles} />}
            {user ? (
              <>
                <NavItem view="dashboard" label="Dashboard" icon={LayoutDashboard} />
                <NavItem view="scan" label="New Scan" icon={Camera} />
                <NavItem view="collection" label="My Collection" icon={Heart} />
                <div className="pt-4 border-t border-slate-100">
                  <button 
                    onClick={logout}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-rose-50 text-rose-600 rounded-full font-black uppercase tracking-widest text-sm"
                  >
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <button 
                onClick={signInWithGoogle}
                className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-slate-900 text-white rounded-full font-black uppercase tracking-widest text-sm"
              >
                <LogIn size={18} />
                <span>Sign In with Google</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
