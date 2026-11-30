import React, { useState, useEffect } from 'react';
import { ExternalLink, Tag, Heart, Check, Search, Copy, ArrowRight } from 'lucide-react';
import { ProductMatch } from '../types';
import { auth, db } from '../firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';

interface ProductCardProps {
  product: ProductMatch;
  isBestMatch?: boolean;
  onFindSimilar?: (product: ProductMatch) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, isBestMatch, onFindSimilar }) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedDocId, setSavedDocId] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const checkSavedStatus = async () => {
      if (!auth.currentUser) return;
      
      try {
        const q = query(
          collection(db, 'saved_products'), 
          where('userId', '==', auth.currentUser.uid),
          where('productUrl', '==', product.productUrl)
        );
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setIsSaved(true);
          setSavedDocId(querySnapshot.docs[0].id);
        }
      } catch (error) {
        console.error("Error checking saved status", error);
      }
    };

    checkSavedStatus();
  }, [product.productUrl]);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!auth.currentUser) {
      alert("Please sign in to save products to your collection.");
      return;
    }

    setIsSaving(true);
    try {
      if (isSaved && savedDocId) {
        await deleteDoc(doc(db, 'saved_products', savedDocId));
        setIsSaved(false);
        setSavedDocId(null);
      } else {
        const docRef = await addDoc(collection(db, 'saved_products'), {
          ...product,
          userId: auth.currentUser.uid,
          savedAt: Date.now()
        });
        setIsSaved(true);
        setSavedDocId(docRef.id);
      }
    } catch (error) {
      console.error("Error toggling product save", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(product.productUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy URL", err);
    }
  };

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [product.imageUrl]);

  const handleImageError = () => {
    setImageError(true);
  };

  const displayImageUrl = imageError || !product.imageUrl 
    ? `https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop` // High quality furniture placeholder
    : product.imageUrl;

  return (
    <div className="group flex bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
      <div className="w-28 h-28 sm:w-40 sm:h-40 flex-shrink-0 relative bg-slate-50 overflow-hidden">
         <img 
            src={displayImageUrl}
            alt={product.name}
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
            referrerPolicy="no-referrer"
         />
         {isBestMatch && (
           <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-lg shadow-emerald-200 z-10">
             BEST MATCH
           </div>
         )}
         <button 
           onClick={handleSave}
           disabled={isSaving}
           className={`absolute top-2 right-2 p-2 rounded-xl shadow-lg transition-all z-10 ${
             isSaved ? 'bg-rose-500 text-white' : 'bg-white/90 backdrop-blur-md text-slate-400 hover:text-rose-500'
           }`}
           title={isSaved ? "Saved to Collection" : "Save to Collection"}
         >
           {isSaved ? <Heart size={14} fill="currentColor" /> : <Heart size={14} className={isSaving ? 'animate-pulse' : ''} />}
         </button>
      </div>
      
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between">
            <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors flex items-center">
              {product.name}
              {product.inStock !== false && (
                <span className="ml-2 w-2 h-2 bg-emerald-500 rounded-full inline-block" title="In Stock" />
              )}
            </h4>
            <button 
              onClick={handleCopy}
              className={`p-1.5 rounded-lg transition-all ${isCopied ? 'text-emerald-500 bg-emerald-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'}`}
              title="Copy Product URL"
            >
              {isCopied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
          <div className="flex items-center mt-2 space-x-2">
            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
              {product.merchant}
            </span>
            <span className="text-[10px] font-bold text-slate-400">
              {Math.round(product.similarityScore * 100)}% Match
            </span>
          </div>
        </div>

        <div className="flex justify-between items-end mt-3">
          <div className="flex flex-col">
            {product.salePrice ? (
               <>
                 <span className="text-[10px] text-slate-400 line-through font-medium">${product.price.toFixed(2)}</span>
                 <span className="text-base font-black text-rose-600 tracking-tight">${product.salePrice.toFixed(2)}</span>
               </>
            ) : (
              <span className="text-base font-black text-slate-900 tracking-tight">${product.price.toFixed(2)}</span>
            )}
            <a 
              href={product.productUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 mt-1 flex items-center"
            >
              Go to Store <ArrowRight size={10} className="ml-1" />
            </a>
          </div>
          
          <div className="flex items-center space-x-2">
            {product.otherRetailers && product.otherRetailers.length > 0 && (
              <div className="group/retailers relative">
                <div className="px-2 py-1 bg-slate-100 rounded-lg text-[9px] font-black text-slate-500 cursor-help hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                  +{product.otherRetailers.length} PRICES
                </div>
                <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-xl shadow-2xl border border-slate-100 p-3 opacity-0 invisible group-hover/retailers:opacity-100 group-hover/retailers:visible transition-all z-50">
                  <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Price Comparison</h5>
                  <div className="space-y-2">
                    {product.otherRetailers.map((r, i) => (
                      <a 
                        key={i} 
                        href={r.productUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex justify-between items-center hover:bg-slate-50 p-1 rounded-lg transition-colors"
                      >
                        <span className="text-[10px] font-bold text-slate-600 truncate mr-2">{r.merchant}</span>
                        <span className="text-[10px] font-black text-slate-900">${r.price.toFixed(2)}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {onFindSimilar && (
              <button 
                onClick={() => onFindSimilar(product)}
                className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all active:scale-95 group/similar"
              >
                <Search size={14} className="group-hover/similar:scale-110 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Find Similar</span>
              </button>
            )}

            <a 
              href={product.productUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center w-10 h-10 rounded-2xl bg-slate-900 text-white hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-90"
              title="View on Store"
            >
              <ExternalLink size={16} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
