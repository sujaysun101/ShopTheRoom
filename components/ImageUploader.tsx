import React, { useState, useCallback, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, Camera, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  isProcessing: boolean;
  processingStep?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, isProcessing, processingStep }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const processFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file (JPEG, PNG, etc.)");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setError("File too large. Please select an image under 5MB for faster processing.");
      return;
    }

    // Simulate upload progress
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 50);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      setTimeout(() => {
        onImageSelected(result);
        setUploadProgress(0);
      }, 600);
    };
    reader.onerror = () => {
      setError("Failed to read the file. Please try again.");
      setUploadProgress(0);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please check your browser permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg');
        setPreview(base64);
        onImageSelected(base64);
        stopCamera();
      }
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onImageSelected]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (isProcessing && preview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] w-full max-w-2xl mx-auto p-8 bg-white rounded-3xl shadow-2xl border border-slate-100 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0">
           <img src={preview} alt="Processing" className="w-full h-full object-cover opacity-20 blur-sm" />
           <div className="absolute inset-0 bg-indigo-900/10"></div>
           <div className="absolute inset-0 w-full h-2 bg-indigo-500/50 blur-md shadow-[0_0_20px_rgba(99,102,241,0.8)] animate-scan"></div>
        </div>

        <div className="relative z-10 bg-white/90 backdrop-blur-md p-10 rounded-3xl shadow-xl border border-white/50 w-full max-w-md">
          <RefreshCw className="w-12 h-12 text-indigo-600 animate-spin mb-6 mx-auto" />
          <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">AI Analysis in Progress</h3>
          <p className="text-slate-500 font-medium animate-pulse mb-6">{processingStep || 'Analyzing your room with AI...'}</p>
          
          {/* Skeleton Loader Simulation */}
          <div className="space-y-3 w-full">
            <div className="h-4 bg-slate-200 rounded-full w-3/4 mx-auto animate-pulse"></div>
            <div className="h-4 bg-slate-200 rounded-full w-1/2 mx-auto animate-pulse"></div>
          </div>

          <div className="mt-8 flex justify-center space-x-2">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isCameraActive) {
    return (
      <div className="w-full max-w-2xl mx-auto bg-black rounded-3xl overflow-hidden shadow-2xl relative aspect-[4/3]">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center space-x-8 z-30">
          <button 
            onClick={stopCamera}
            className="p-4 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition-colors"
          >
            <X size={24} />
          </button>
          
          <button 
            onClick={capturePhoto}
            className="w-20 h-20 bg-white rounded-full border-4 border-white/30 flex items-center justify-center hover:scale-105 transition-transform active:scale-95"
          >
            <div className="w-16 h-16 bg-white border-2 border-slate-900 rounded-full"></div>
          </button>
          
          <div className="w-12"></div> {/* Spacer */}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center"
        >
          <X size={18} className="mr-2 flex-shrink-0" />
          {error}
        </motion.div>
      )}

      <div 
        className={`relative group border-2 border-dashed rounded-[2.5rem] p-12 transition-all duration-500 ease-out text-center cursor-pointer overflow-hidden bg-white
          ${dragActive ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01] shadow-2xl shadow-indigo-100' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50/50'}
          ${uploadProgress > 0 ? 'pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          id="file-upload" 
          className="hidden"
          onChange={handleChange}
          accept="image/*"
        />

        <div className="relative z-10 flex flex-col items-center justify-center space-y-6">
          {uploadProgress > 0 ? (
            <div className="w-full max-w-xs space-y-4">
              <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="absolute top-0 left-0 h-full bg-indigo-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm font-black text-indigo-600 uppercase tracking-widest">Uploading {uploadProgress}%</p>
            </div>
          ) : (
            <>
              <div className="relative">
                <div className="p-6 rounded-3xl bg-slate-50 transition-all duration-500 group-hover:bg-indigo-50 group-hover:scale-110 group-hover:rotate-3">
                  <UploadCloud size={48} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                </div>
                <div className="absolute -bottom-2 -right-2 p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200">
                  <ImageIcon size={16} />
                </div>
              </div>
              
              <div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">
                  Drop your room photo
                </h3>
                <p className="text-slate-500 font-medium max-w-xs mx-auto">
                  Drag and drop an image here, or click to browse your files.
                </p>
              </div>

              <button 
                className="px-8 py-3 bg-white border-2 border-slate-900 text-slate-900 rounded-2xl font-bold hover:bg-slate-900 hover:text-white transition-all"
              >
                Select File
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="h-px flex-1 bg-slate-200"></div>
        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">OR</span>
        <div className="h-px flex-1 bg-slate-200"></div>
      </div>

      <button 
        onClick={startCamera}
        className="w-full py-5 bg-slate-900 text-white rounded-[2rem] font-bold text-lg flex items-center justify-center space-x-3 hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-200 transition-all active:scale-[0.98]"
      >
        <Camera size={24} />
        <span>Take a Photo</span>
      </button>
    </div>
  );
};

export default ImageUploader;
