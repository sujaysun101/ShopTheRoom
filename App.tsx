import * as React from 'react';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Results from './pages/Results';
import ImageUploader from './components/ImageUploader';
import Dashboard from './pages/Dashboard';
import Inspiration from './pages/Inspiration';
import Collection from './pages/Collection';
import { ViewState, ScanResult, UserProfile } from './types';
import { analyzeRoomImage } from './services/geminiService';
import { auth, db, signInWithGoogle } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [viewHistory, setViewHistory] = useState<ViewState[]>([]);
  const [currentScan, setCurrentScan] = useState<ScanResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || '',
          photoURL: firebaseUser.photoURL || '',
          createdAt: firebaseUser.metadata.creationTime || new Date().toISOString(),
        };
        setUser(profile);
        
        // Sync user to Firestore
        try {
          await setDoc(doc(db, 'users', profile.uid), profile, { merge: true });
        } catch (e) {
          console.error("Error syncing user profile", e);
        }

        // Redirect to dashboard if on home
        if (view === 'home') {
          setView('dashboard');
        }
      } else {
        setUser(null);
        // Redirect to home if on a protected view
        if (['scan', 'results', 'dashboard', 'collection'].includes(view)) {
          setView('home');
        }
      }
    });
    return () => unsubscribe();
  }, [view]);

  const navigateTo = (newView: ViewState) => {
    if (newView !== view) {
      setViewHistory(prev => [...prev, view]);
      setView(newView);
    }
  };

  const handleBack = () => {
    if (viewHistory.length > 0) {
      const prevView = viewHistory[viewHistory.length - 1];
      setViewHistory(prev => prev.slice(0, -1));
      setView(prevView);
    } else {
      setView('home');
    }
  };

  const handleStartScan = async () => {
    if (isSigningIn) return;
    if (!user) {
      await handleSignIn();
      return;
    }
    navigateTo('scan');
  };

  const handleImageSelected = async (base64Image: string) => {
    setIsProcessing(true);
    setProcessingStep('Preparing image...');
    
    try {
      // 1. Prepare UI state
      const newScan: ScanResult = {
        id: Date.now().toString(),
        imageUrl: base64Image,
        timestamp: Date.now(),
        items: [],
        status: 'processing'
      };
      
      // 2. Call API
      setProcessingStep('AI is analyzing your room...');
      let detectedItems;
      try {
        detectedItems = await analyzeRoomImage(base64Image);
      } catch (error) {
        console.error("API Error", error);
        throw error; // Don't fallback to mock in production-ready app
      }

      setProcessingStep('Identifying furniture pieces...');
      // 3. Update Scan Result
      newScan.items = detectedItems;
      newScan.status = 'completed';
      
      // 4. Save to Firestore if user is logged in
      if (user) {
        setProcessingStep('Saving to your history...');
        try {
          const docRef = await addDoc(collection(db, 'scans'), {
            ...newScan,
            userId: user.uid
          });
          newScan.id = docRef.id; // Use Firestore ID
        } catch (e) {
          console.error("Error saving scan to history", e);
        }
      }
      
      setProcessingStep('Finalizing results...');
      setCurrentScan(newScan);
      navigateTo('results');
    } catch (error) {
      console.error("Scan failed", error);
      alert("Something went wrong processing the image. Please try again.");
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const handleSignIn = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      const user = await signInWithGoogle();
      if (!user) {
        // User closed the popup, no need to show an error
        return;
      }
    } catch (error) {
      console.error("Sign-in failed", error);
      alert("Sign-in failed. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const renderContent = () => {
    switch (view) {
      case 'home':
        return <Home onStartScan={handleStartScan} onSignIn={handleSignIn} isSigningIn={isSigningIn} />;
      
      case 'scan':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col items-center justify-center p-4 bg-slate-50 min-h-[calc(100vh-80px)]"
          >
            <div className="w-full max-w-4xl text-center mb-12">
              <div className="flex items-center justify-center mb-6">
                <button 
                  onClick={handleBack}
                  className="mr-4 p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500"
                >
                  <ArrowLeft size={24} />
                </button>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">Upload a Room Photo</h2>
              </div>
              <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
                Our AI will identify the furniture and find shoppable matches for you in seconds.
              </p>
            </div>
            <ImageUploader onImageSelected={handleImageSelected} isProcessing={isProcessing} processingStep={processingStep} />
          </motion.div>
        );
      
      case 'results':
        return currentScan ? (
          <Results 
            scanResult={currentScan} 
            onBack={handleBack} 
            onNewScan={() => navigateTo('home')}
            user={user}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">No scan data</div>
        );
        
      case 'inspiration':
        return (
          <Inspiration 
            onSelect={(result) => {
              setCurrentScan(result);
              navigateTo('results');
            }} 
          />
        );
        
      case 'dashboard':
        return (
          <Dashboard 
            onNewScan={handleStartScan} 
            onViewScan={(scan) => {
              setCurrentScan(scan);
              navigateTo('results');
            }}
            onExploreGallery={() => navigateTo('inspiration')}
            onViewCollection={() => navigateTo('collection')}
            user={user}
          />
        );

      case 'collection':
        return (
          <Collection 
            user={user}
            onViewScan={(scan) => {
              setCurrentScan(scan);
              navigateTo('results');
            }}
          />
        );
        
      default:
        return <Home onStartScan={handleStartScan} onSignIn={handleSignIn} isSigningIn={isSigningIn} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar currentView={view} setView={navigateTo} />
      <main>
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default App;
