import React, { useRef, useState, useEffect } from 'react';
import { DetectedItem } from '../types';
import { Maximize2 } from 'lucide-react';

interface RoomViewerProps {
  imageUrl: string;
  items: DetectedItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
  filters?: {
    brightness: number;
    contrast: number;
    saturation: number;
  };
}

const RoomViewer: React.FC<RoomViewerProps> = ({ imageUrl, items, selectedItemId, onSelectItem, filters }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const filterStyle = filters ? {
    filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`
  } : {};

  // Helper to convert 0-1000 scale to percentage
  const getStyle = (box: number[]) => {
    // [ymin, xmin, ymax, xmax]
    const [ymin, xmin, ymax, xmax] = box;
    return {
      top: `${(ymin / 1000) * 100}%`,
      left: `${(xmin / 1000) * 100}%`,
      height: `${((ymax - ymin) / 1000) * 100}%`,
      width: `${((xmax - xmin) / 1000) * 100}%`,
    };
  };

  return (
    <div className="relative w-full bg-slate-900 rounded-xl overflow-hidden shadow-2xl group select-none">
      {/* Loading Skeleton */}
      {!imageLoaded && (
        <div className="absolute inset-0 flex items-center justify-center text-white/50 z-0">
          <div className="animate-pulse">Loading Room...</div>
        </div>
      )}

      <div className="relative" ref={containerRef}>
        <img
          src={imageUrl}
          alt="Room Analysis"
          style={filterStyle}
          className={`w-full h-auto object-contain transition-all duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Overlay Layer */}
        {imageLoaded && (
          <div className="absolute inset-0">
            {items.map((item) => {
              const isSelected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectItem(item.id);
                  }}
                  style={getStyle(item.box_2d)}
                  className={`absolute border-2 transition-all duration-200 cursor-pointer flex items-center justify-center group/box
                    ${isSelected 
                      ? 'border-white bg-white/20 shadow-[0_0_15px_rgba(255,255,255,0.5)] z-20' 
                      : 'border-white/40 hover:border-white/80 hover:bg-white/10 z-10'
                    }`}
                >
                  {/* Dot in center */}
                  <div className={`w-3 h-3 rounded-full shadow-md transition-transform duration-200
                     ${isSelected ? 'bg-indigo-600 scale-125' : 'bg-white scale-0 group-hover/box:scale-100'}
                  `} />
                  
                  {/* Label tooltip */}
                  <div className={`absolute -top-8 left-1/2 -translate-x-1/2 px-3 py-1 bg-slate-900/90 text-white text-xs rounded-full whitespace-nowrap opacity-0 transition-opacity duration-200 pointer-events-none backdrop-blur-sm
                    ${isSelected ? 'opacity-100' : 'group-hover/box:opacity-100'}
                  `}>
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Control Overlay */}
      <div className="absolute bottom-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg backdrop-blur-sm transition-colors">
          <Maximize2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default RoomViewer;
