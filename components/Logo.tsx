import React from 'react';
import { ShoppingBag } from 'lucide-react';

const Logo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`flex items-center ${className}`}>
      <div className="relative">
        <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200 rotate-3 group-hover:rotate-0 transition-transform">
          <ShoppingBag className="text-white" size={24} />
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></div>
      </div>
      <span className="ml-3 text-2xl font-black tracking-tighter text-slate-900">
        SHOP<span className="text-indigo-600">THE</span>ROOM
      </span>
    </div>
  );
};

export default Logo;
