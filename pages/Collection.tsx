import React, { useEffect, useState } from 'react';
import { UserProfile, ScanResult, ProductMatch } from '../types';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Camera, LayoutDashboard, ArrowRight, Clock, ShoppingBag, Search, Trash2, ExternalLink } from 'lucide-react';
import ProductCard from '../components/ProductCard';

interface CollectionProps {
  user: UserProfile | null;
  onViewScan: (scan: ScanResult) => void;
}

const Collection: React.FC<CollectionProps> = ({ user, onViewScan }) => {
  const [activeTab, setActiveTab] = useState<'scans' | 'products'>('scans');
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [savedProducts, setSavedProducts] = useState<ProductMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // Fetch Scans
        const scansQuery = query(
          collection(db, 'scans'),
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc')
        );
        const scansSnap = await getDocs(scansQuery);
        const scansData = scansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ScanResult));
        setScans(scansData);

        // Fetch Saved Products
        const productsQuery = query(
          collection(db, 'saved_products'),
          where('userId', '==', user.uid),
          orderBy('savedAt', 'desc')
        );
        const productsSnap = await getDocs(productsQuery);
        const productsData = productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProductMatch));
        setSavedProducts(productsData);
      } catch (error) {
        console.error("Error fetching collection data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-white p-6">
        <div className="text-center">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mx-auto mb-6">
            <LayoutDashboard size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Please Sign In</h2>
          <p className="text-slate-500 font-medium">You need to be signed in to view your collection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-white p-6 lg:p-12 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[30%] h-[30%] bg-indigo-50 rounded-full blur-[100px] opacity-40" />
        <div className="absolute bottom-[-5%] right-[-5%] w-[30%] h-[30%] bg-rose-50 rounded-full blur-[100px] opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-slate-900 text-white rounded-full text-[8px] font-black uppercase tracking-widest mb-4">
              <Heart size={10} className="text-rose-400" />
              <span>Personal Collection</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 leading-none mb-8">
              YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">COLLECTION.</span>
            </h1>
          </motion.div>

          {/* Tabs */}
          <div className="flex space-x-2 p-1 bg-slate-100 rounded-2xl w-fit">
            <button 
              onClick={() => setActiveTab('scans')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'scans' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Room Scans ({scans.length})
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'products' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Saved Products ({savedProducts.length})
            </button>
          </div>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="aspect-[4/3] bg-slate-50 rounded-[2.5rem] animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'scans' ? (
              <motion.div 
                key="scans"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {scans.length > 0 ? (
                  scans.map((scan, i) => (
                    <motion.div 
                      key={scan.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="group relative bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 cursor-pointer"
                      onClick={() => onViewScan(scan)}
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <img 
                          src={scan.imageUrl} 
                          alt="Scan" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="p-8">
                        <div className="flex justify-between items-center mb-4">
                          <div className="flex items-center text-slate-400 text-[10px] font-black uppercase tracking-widest">
                            <Clock size={12} className="mr-2" />
                            {new Date(scan.timestamp).toLocaleDateString()}
                          </div>
                          <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[8px] font-black rounded-lg uppercase tracking-widest">
                            {scan.items.length} Items Found
                          </span>
                        </div>
                        <h3 className="text-xl font-black tracking-tight mb-6 group-hover:text-indigo-600 transition-colors">Room Scan Result</h3>
                        <div className="flex items-center text-indigo-600 text-[10px] font-black uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                          <span>View Details</span>
                          <ArrowRight size={14} className="ml-2" />
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-24 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                    <Camera size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-xl font-black text-slate-900 mb-2">No scans yet</h3>
                    <p className="text-slate-500 font-medium mb-8">Start your first room scan to see it here.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="products"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {savedProducts.length > 0 ? (
                  savedProducts.map((product, i) => (
                    <motion.div 
                      key={product.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-24 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                    <Heart size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-xl font-black text-slate-900 mb-2">No saved products</h3>
                    <p className="text-slate-500 font-medium mb-8">Save products from your scans to build your collection.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default Collection;
