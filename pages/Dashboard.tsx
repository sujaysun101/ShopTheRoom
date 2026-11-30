import React from 'react';
import { UserProfile, ScanResult } from '../types';
import { Camera, LayoutDashboard, Heart, Clock, ArrowRight, Sparkles, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

interface DashboardProps {
  user: UserProfile | null;
  onNewScan: () => void;
  onViewScan: (scan: ScanResult) => void;
  onExploreGallery: () => void;
  onViewCollection: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNewScan, onViewScan, onExploreGallery, onViewCollection }) => {
  const firstName = user?.displayName?.split(' ')[0] || 'Designer';
  const [recentScans, setRecentScans] = React.useState<ScanResult[]>([]);
  const [stats, setStats] = React.useState({ scans: 0, saved: 0, matches: 0 });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // Fetch Recent Scans
        const scansQuery = query(
          collection(db, 'scans'),
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc'),
          limit(4)
        );
        const scansSnap = await getDocs(scansQuery);
        const scansData = scansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ScanResult));
        setRecentScans(scansData);

        // Fetch Saved Products Count
        const productsQuery = query(
          collection(db, 'saved_products'),
          where('userId', '==', user.uid)
        );
        const productsSnap = await getDocs(productsQuery);
        
        // Fetch Total Scans Count
        const totalScansQuery = query(
          collection(db, 'scans'),
          where('userId', '==', user.uid)
        );
        const totalScansSnap = await getDocs(totalScansQuery);

        setStats({
          scans: totalScansSnap.size,
          saved: productsSnap.size,
          matches: totalScansSnap.docs.reduce((acc, doc) => acc + (doc.data().items?.length || 0), 0)
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  return (
    <div className="min-h-[calc(100vh-80px)] bg-white p-6 lg:p-12 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[30%] h-[30%] bg-indigo-50 rounded-full blur-[100px] opacity-40" />
        <div className="absolute bottom-[-5%] left-[-5%] w-[30%] h-[30%] bg-rose-50 rounded-full blur-[100px] opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-slate-900 text-white rounded-full text-[8px] font-black uppercase tracking-widest mb-4">
              <LayoutDashboard size={10} className="text-indigo-400" />
              <span>Designer Workspace</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 leading-none">
              HELLO, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">{firstName.toUpperCase()}.</span>
            </h1>
          </motion.div>
          
          <motion.button 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={onNewScan}
            className="group px-10 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-indigo-600 transition-all hover:shadow-2xl hover:shadow-indigo-200 active:scale-95 flex items-center space-x-3"
          >
            <Camera size={20} />
            <span>New Room Scan</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Total Scans', value: stats.scans.toString(), icon: Camera, color: 'bg-indigo-50 text-indigo-600' },
            { label: 'Saved Items', value: stats.saved.toString(), icon: Heart, color: 'bg-rose-50 text-rose-600' },
            { label: 'Matches Found', value: stats.matches.toString(), icon: ShoppingBag, color: 'bg-emerald-50 text-emerald-600' }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-xl transition-all duration-500"
            >
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-slate-900">{stat.value}</p>
              </div>
              <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Recent Scans */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black tracking-tight flex items-center">
                <Clock size={24} className="mr-3 text-slate-400" />
                RECENT SCANS
              </h2>
              <button 
                onClick={onViewCollection}
                className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700"
              >
                View All
              </button>
            </div>

            {loading ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {[1, 2].map(i => (
                  <div key={i} className="aspect-[4/3] bg-slate-50 rounded-[2.5rem] animate-pulse border border-slate-100" />
                ))}
              </div>
            ) : recentScans.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6">
                {recentScans.map((scan, i) => (
                  <motion.div 
                    key={scan.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + (i * 0.1) }}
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
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                          {new Date(scan.timestamp).toLocaleDateString()}
                        </p>
                        <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[8px] font-black rounded-lg uppercase tracking-widest">
                          {scan.status}
                        </span>
                      </div>
                      <h3 className="text-lg font-black tracking-tight mb-4">Room Scan Result</h3>
                      <div className="flex items-center text-indigo-600 text-[10px] font-black uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                        <span>View Results</span>
                        <ArrowRight size={14} className="ml-2" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <Camera size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-black text-slate-900 mb-2">No scans yet</h3>
                <p className="text-slate-500 font-medium">Start your first room scan to see it here.</p>
              </div>
            )}
          </div>

          {/* Sidebar: Inspiration */}
          <div className="lg:col-span-4">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden mb-8">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl" />
              <div className="relative z-10">
                <Sparkles size={32} className="text-indigo-400 mb-6" />
                <h3 className="text-2xl font-black tracking-tight mb-4 leading-tight">NEED MORE <br /> INSPIRATION?</h3>
                <p className="text-slate-400 text-sm font-medium mb-8 leading-relaxed">Browse our curated collection of designer rooms and shop the look instantly.</p>
                <button 
                  onClick={onExploreGallery}
                  className="w-full py-4 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition-all active:scale-95"
                >
                  Explore Gallery
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
              <h3 className="text-sm font-black tracking-widest text-slate-400 uppercase mb-6">Quick Actions</h3>
              <div className="space-y-4">
                {[
                  { label: 'Saved Collections', icon: Heart },
                  { label: 'Browse Trends', icon: Sparkles },
                  { label: 'Account Settings', icon: LayoutDashboard }
                ].map((action, i) => (
                  <button key={i} className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors group">
                    <div className="flex items-center space-x-3">
                      <action.icon size={18} className="text-slate-400 group-hover:text-slate-900 transition-colors" />
                      <span className="text-sm font-bold text-slate-700">{action.label}</span>
                    </div>
                    <ArrowRight size={16} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
