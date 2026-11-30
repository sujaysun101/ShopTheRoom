import React, { useState, useEffect } from 'react';
import { ScanResult, ProductMatch, UserProfile, DetectedItem } from '../types';
import RoomViewer from '../components/RoomViewer';
import ProductCard from '../components/ProductCard';
import { ArrowLeft, Share2, Heart, RefreshCw, Wand2, Search, X, Loader2, Sliders, Check, Copy, Camera, Bookmark, BookmarkCheck, Twitter, Send, Filter, ArrowUpDown, ChevronRight } from 'lucide-react';
import { findProductMatches, editRoomImage, analyzeRoomImage } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

interface ResultsProps {
  scanResult: ScanResult;
  onBack: () => void;
  onNewScan: () => void;
  user: UserProfile | null;
}

const Results: React.FC<ResultsProps> = ({ scanResult, onBack, onNewScan, user }) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [items, setItems] = useState<DetectedItem[]>(scanResult.items);
  const [loadingMatches, setLoadingMatches] = useState<Record<string, boolean>>({});
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  
  // UI States
  const [isEditing, setIsEditing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isGeneratingEdit, setIsGeneratingEdit] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState(scanResult.imageUrl);
  const [isSharing, setIsSharing] = useState(false);
  const [showShareSuccess, setShowShareSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Sorting and Filtering
  const [sortBy, setSortBy] = useState<'relevance' | 'price-low' | 'price-high'>('relevance');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Filters State (Image Adjustments)
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
  });

  const resetFilters = () => {
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
    });
  };

  const handleReanalyze = async () => {
    setIsReanalyzing(true);
    try {
      const newItems = await analyzeRoomImage(currentImageUrl);
      setItems(newItems);
      if (newItems.length > 0) setSelectedItemId(newItems[0].id);
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
      });
    } catch (error) {
      console.error("Re-analysis failed", error);
      alert("Failed to re-analyze image. Please try again.");
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleSaveScan = async () => {
    if (!user || isSaving || isSaved) return;
    
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'scans'), {
        ...scanResult,
        items, // Use current items which might have matches
        imageUrl: currentImageUrl,
        userId: user.uid,
        savedAt: Date.now()
      });
      setIsSaved(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (error) {
      console.error("Error saving scan:", error);
      alert("Failed to save scan. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Derived items based on category filter
  const filteredItems = items.filter(item => {
    if (categoryFilter === 'all') return true;
    return item.label.toLowerCase().includes(categoryFilter.toLowerCase()) || 
           item.tags.some(tag => tag.toLowerCase().includes(categoryFilter.toLowerCase()));
  });

  // Auto-select first item on load or when filter changes
  useEffect(() => {
    if (filteredItems.length > 0) {
      const currentSelectedExists = filteredItems.some(i => i.id === selectedItemId);
      if (!currentSelectedExists) {
        setSelectedItemId(filteredItems[0].id);
      }
    } else if (items.length > 0 && !selectedItemId) {
      setSelectedItemId(items[0].id);
    }
  }, [filteredItems, selectedItemId, items]);

  const selectedItem = items.find(i => i.id === selectedItemId);

  // Get filtered and sorted matches
  const getProcessedMatches = (matches: ProductMatch[]) => {
    let result = [...matches];
    
    // Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else {
      result.sort((a, b) => b.similarityScore - a.similarityScore);
    }
    
    return result;
  };

  // Fetch matches when an item is selected
  useEffect(() => {
    const fetchMatches = async () => {
      if (selectedItem && !selectedItem.hasFetchedMatches && !loadingMatches[selectedItem.id]) {
        setLoadingMatches(prev => ({ ...prev, [selectedItem.id]: true }));
        try {
          const matches = await findProductMatches(selectedItem.label, selectedItem.description);
          setItems(prevItems => prevItems.map(item => 
            item.id === selectedItem.id ? { ...item, matches, hasFetchedMatches: true } : item
          ));
          if (matches.length > 0) {
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.8 },
              colors: ['#6366f1', '#a855f7', '#10b981']
            });
          }
        } catch (e) {
          console.error("Failed to fetch matches", e);
          // Still mark as fetched to avoid infinite retries on failure
          setItems(prevItems => prevItems.map(item => 
            item.id === selectedItem.id ? { ...item, hasFetchedMatches: true } : item
          ));
        } finally {
          setLoadingMatches(prev => ({ ...prev, [selectedItem.id]: false }));
        }
      }
    };

    fetchMatches();
  }, [selectedItem, loadingMatches]);

  const handleFindSimilar = async (product: ProductMatch) => {
    if (!selectedItemId) return;
    setLoadingMatches(prev => ({ ...prev, [selectedItemId]: true }));
    try {
      const matches = await findProductMatches(product.name, `Similar to ${product.name} from ${product.merchant}`);
      setItems(prevItems => prevItems.map(item => 
        item.id === selectedItemId ? { ...item, matches: [...matches, ...item.matches].slice(0, 10) } : item
      ));
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.7 }
      });
    } catch (e) {
      console.error("Failed to find similar products", e);
    } finally {
      setLoadingMatches(prev => ({ ...prev, [selectedItemId]: false }));
    }
  };

  const handleEditImage = async () => {
    if (!editPrompt.trim()) return;
    setIsGeneratingEdit(true);
    try {
      const newImage = await editRoomImage(currentImageUrl, editPrompt);
      setCurrentImageUrl(newImage);
      setIsEditing(false);
      setEditPrompt('');
    } catch (error) {
      alert("Failed to edit image. Please try again.");
    } finally {
      setIsGeneratingEdit(false);
    }
  };

  const handleShare = async (platform?: string) => {
    const shareUrl = window.location.href;
    const text = "Check out this shoppable room scan I created with Shop The Room!";
    
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
      return;
    }

    if (platform === 'pinterest') {
      window.open(`https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(shareUrl)}&media=${encodeURIComponent(currentImageUrl)}&description=${encodeURIComponent(text)}`, '_blank');
      return;
    }

    setIsSharing(true);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShowShareSuccess(true);
      setTimeout(() => setShowShareSuccess(false), 3000);
    } catch (err) {
      console.error("Share failed", err);
    } finally {
      setIsSharing(false);
    }
  };

  const categories = ['all', ...Array.from(new Set(items.flatMap(item => [
    item.label.split(' ').pop()?.toLowerCase() || '',
    ...item.tags.map(t => t.toLowerCase())
  ]))).filter((c: any) => c.length > 2)] as string[];

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-4 py-4 sticky top-20 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={onBack}
              className="flex items-center text-slate-500 hover:text-slate-900 font-bold transition-colors group"
            >
              <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
              Back
            </button>
            <div className="h-6 w-px bg-slate-200"></div>
            <button 
              onClick={onNewScan}
              className="flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200"
            >
              <Camera size={16} />
              <span>New Scan</span>
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
             <button 
               onClick={handleReanalyze}
               disabled={isReanalyzing}
               className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all"
               title="Re-analyze image"
             >
               <RefreshCw size={20} className={isReanalyzing ? 'animate-spin' : ''} />
             </button>
             {user && (
               <button 
                 onClick={handleSaveScan}
                 disabled={isSaving || isSaved}
                 className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold transition-all ${
                   isSaved 
                     ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                     : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                 }`}
               >
                 {isSaving ? <Loader2 size={16} className="animate-spin" /> : isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                 <span>{isSaved ? 'Saved' : 'Save Scan'}</span>
               </button>
             )}

             <button 
               onClick={() => setIsEditing(!isEditing)}
               className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold transition-all ${
                 isEditing ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
               }`}
             >
               <Wand2 size={16} />
               <span className="hidden sm:inline">AI Edit</span>
             </button>

             <button 
               onClick={() => setShowFilters(!showFilters)}
               className={`p-2.5 rounded-xl border transition-all ${
                 showFilters ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
               }`}
             >
               <Sliders size={20} />
             </button>
             
             <div className="h-6 w-px bg-slate-200 mx-2"></div>

             <div className="flex items-center space-x-1">
               <button 
                 onClick={() => handleShare('twitter')}
                 className="p-2.5 text-slate-500 bg-white border border-slate-200 hover:bg-sky-50 hover:text-sky-500 rounded-xl transition-all"
                 title="Share on Twitter"
               >
                 <Twitter size={20} />
               </button>
               <button 
                 onClick={() => handleShare('pinterest')}
                 className="p-2.5 text-slate-500 bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-500 rounded-xl transition-all"
                 title="Share on Pinterest"
               >
                 <Heart size={20} />
               </button>
               <button 
                 onClick={() => handleShare()}
                 disabled={isSharing}
                 className="p-2.5 text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all relative"
                 title="Copy Link"
               >
                 {showShareSuccess ? <Check size={20} className="text-emerald-500" /> : isSharing ? <Loader2 size={20} className="animate-spin" /> : <Share2 size={20} />}
                 <AnimatePresence>
                   {showShareSuccess && (
                     <motion.div 
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0 }}
                       className="absolute top-full mt-2 right-0 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded-lg whitespace-nowrap"
                     >
                       Link Copied!
                     </motion.div>
                   )}
                 </AnimatePresence>
               </button>
             </div>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left Column: Room Viewer */}
          <div className="lg:col-span-8 flex flex-col space-y-4">
             <AnimatePresence>
               {isEditing && (
                 <motion.div 
                   initial={{ opacity: 0, height: 0 }}
                   animate={{ opacity: 1, height: 'auto' }}
                   exit={{ opacity: 0, height: 0 }}
                   className="overflow-hidden"
                 >
                   <div className="bg-white p-6 rounded-3xl shadow-2xl border border-indigo-100 mb-4">
                     <h3 className="text-sm font-black text-slate-900 mb-3 uppercase tracking-wider">AI Room Transformation</h3>
                     <div className="flex gap-3">
                       <input 
                         type="text" 
                         value={editPrompt}
                         onChange={(e) => setEditPrompt(e.target.value)}
                         placeholder="e.g. 'Add a vintage rug' or 'Change lighting to sunset'"
                         className="flex-1 px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                         onKeyDown={(e) => e.key === 'Enter' && handleEditImage()}
                       />
                       <button 
                         onClick={handleEditImage}
                         disabled={isGeneratingEdit || !editPrompt}
                         className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center shadow-lg shadow-indigo-100"
                       >
                         {isGeneratingEdit ? <Loader2 className="animate-spin mr-2" size={18} /> : <Wand2 className="mr-2" size={18} />}
                         <span>Generate</span>
                       </button>
                     </div>
                   </div>
                 </motion.div>
               )}

               {showFilters && (
                 <motion.div 
                   initial={{ opacity: 0, height: 0 }}
                   animate={{ opacity: 1, height: 'auto' }}
                   exit={{ opacity: 0, height: 0 }}
                   className="overflow-hidden"
                 >
                   <div className="bg-white p-6 rounded-3xl shadow-2xl border border-emerald-100 mb-4">
                     <div className="flex justify-between items-center mb-4">
                       <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Image Adjustments</h3>
                       <button 
                         onClick={resetFilters}
                         className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:text-emerald-700"
                       >
                         Reset All
                       </button>
                     </div>
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                     {Object.keys(filters).map((key) => (
                       <div key={key} className="space-y-2">
                         <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                           <span>{key}</span>
                           <span>{filters[key as keyof typeof filters]}%</span>
                         </div>
                         <input 
                           type="range" 
                           min="50" 
                           max="150" 
                           value={filters[key as keyof typeof filters]}
                           onChange={(e) => setFilters(prev => ({ ...prev, [key]: parseInt(e.target.value) }))}
                           className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                         />
                       </div>
                     ))}
                   </div>
                   </div>
                 </motion.div>
               )}
             </AnimatePresence>
          
             <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200/60 p-3 relative overflow-hidden group">
                {(isGeneratingEdit || isReanalyzing) && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-50 flex flex-col items-center justify-center">
                    <div className="relative">
                      <Loader2 className="animate-spin text-indigo-600 mb-4" size={64} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        {isReanalyzing ? <RefreshCw size={24} className="text-indigo-400" /> : <Wand2 size={24} className="text-indigo-400" />}
                      </div>
                    </div>
                    <span className="text-xl font-black text-slate-900">{isReanalyzing ? 'Re-analyzing Image...' : 'Reimagining Space...'}</span>
                    <p className="text-slate-500 font-medium mt-2">Gemini AI is processing your request</p>
                  </div>
                )}
                <RoomViewer 
                  imageUrl={currentImageUrl} 
                  items={filteredItems}
                  selectedItemId={selectedItemId}
                  onSelectItem={setSelectedItemId}
                  filters={filters}
                />
             </div>

             {/* Items List for easier selection */}
             <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm overflow-hidden">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center">
                  <Sliders size={12} className="mr-2" />
                  Detected Components ({items.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedItemId(item.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                        selectedItemId === item.id 
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                      }`}
                    >
                      <span>{item.label}</span>
                      {selectedItemId === item.id && <ChevronRight size={12} />}
                    </button>
                  ))}
                </div>
             </div>
          </div>

          {/* Right Column: Product Details */}
          <div className="lg:col-span-4 flex flex-col h-full">
            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200/60 flex flex-col h-full max-h-[calc(100vh-160px)] sticky top-36 overflow-hidden">
              
              {selectedItem ? (
                <>
                  <div className="p-8 border-b border-slate-50">
                    <div className="flex justify-between items-start mb-3">
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{selectedItem.label}</h2>
                      <div className="flex space-x-1">
                        {selectedItem.tags?.slice(0, 2).map(tag => (
                          <span key={tag} className="px-2 py-1 bg-slate-100 text-slate-500 text-[9px] font-black rounded-lg uppercase tracking-widest">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      {selectedItem.description}
                    </p>
                  </div>

                  {/* Sorting and Filtering UI */}
                  <div className="px-8 py-6 bg-slate-50/50 border-b border-slate-100 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Category</label>
                        <div className="relative group/select">
                          <select 
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer transition-all pr-10"
                          >
                            {categories.map(cat => (
                              <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                            ))}
                          </select>
                          <Filter size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover/select:text-indigo-500 transition-colors" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Sort By</label>
                        <div className="relative group/select">
                          <select 
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer transition-all pr-10"
                          >
                            <option value="relevance">Best Match</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                          </select>
                          <ArrowUpDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover/select:text-indigo-500 transition-colors" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        AI Product Matches
                      </h3>
                      {loadingMatches[selectedItem.id] && (
                        <div className="flex items-center text-indigo-600 text-[10px] font-black uppercase tracking-wider">
                          <Loader2 size={12} className="animate-spin mr-2" />
                          Matching...
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      {selectedItem.matches.length > 0 ? (
                        getProcessedMatches(selectedItem.matches).map((match, idx) => (
                          <motion.div 
                            key={match.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                          >
                            <ProductCard 
                              product={match} 
                              isBestMatch={idx === 0 && sortBy === 'relevance'}
                              onFindSimilar={handleFindSimilar}
                            />
                          </motion.div>
                        ))
                      ) : (
                         loadingMatches[selectedItem.id] ? (
                           <div className="space-y-4">
                             {[0, 1, 2].map(i => (
                               <div key={i} className="h-32 bg-slate-50 rounded-2xl animate-pulse border border-slate-100"></div>
                             ))}
                           </div>
                         ) : (
                           <div className="text-center py-16 px-6 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                             <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 text-slate-300">
                               <Search size={32} />
                             </div>
                             <h4 className="text-lg font-black text-slate-900 mb-2">No product matches found</h4>
                             <p className="text-sm text-slate-500 font-medium max-w-[200px] mx-auto leading-relaxed">
                               Try broadening your search or re-analyzing the image for better results.
                             </p>
                             <button 
                               onClick={handleReanalyze}
                               className="mt-8 px-6 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-100 transition-all active:scale-95"
                             >
                                Re-analyze Image
                             </button>
                           </div>
                         )
                      )}
                    </div>

                    {selectedItem.matches.length > 0 && (
                      <div className="pt-6 text-center">
                         <button className="px-6 py-3 bg-slate-50 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100">
                           Load More Results
                         </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-12 text-center">
                   <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6">
                     <RefreshCw size={40} className="opacity-50" />
                   </div>
                   <h3 className="text-xl font-black text-slate-900 mb-2">Select an item</h3>
                   <p className="text-slate-500 font-medium">Click on any highlighted furniture in the room to see shoppable matches.</p>
                </div>
              )}
              
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Results;
