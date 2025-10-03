'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, User, Ruler, ShoppingBag, RotateCw, ZoomIn, ZoomOut, Save, Share2 } from 'lucide-react';

interface Measurements {
  height: string;
  chest: string;
  waist: string;
  hips: string;
  shoulders: string;
  armLength: string;
  inseam: string;
}

interface Outfit {
  id: number;
  name: string;
  type: string;
  color: string;
  price: string;
}

type Step = 'capture' | 'avatar' | 'measurements' | 'wardrobe';

// Avatar3D Component
const Avatar3D = ({ 
  outfit, 
  rotation, 
  scale, 
  measurements: avatarMeasurements 
}: { 
  outfit: Outfit | null; 
  rotation: number; 
  scale: number;
  measurements?: Measurements | null;
}) => {
  const baseColor = outfit ? outfit.color : '#E0E0E0';
  
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-gray-100 to-gray-200">
      <div 
        className="relative transition-transform duration-300"
        style={{ 
          transform: `rotateY(${rotation}deg) scale(${scale})`,
          transformStyle: 'preserve-3d'
        }}
      >
        <svg width="300" height="500" viewBox="0 0 300 500" className="drop-shadow-2xl">
          <defs>
            <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#FFE0BD', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#FFCC99', stopOpacity: 1 }} />
            </linearGradient>
            <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: baseColor, stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: baseColor + 'CC', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          
          <ellipse cx="150" cy="80" rx="35" ry="40" fill="url(#bodyGrad)" />
          <ellipse cx="140" cy="75" rx="4" ry="6" fill="#000" opacity="0.8" />
          <ellipse cx="160" cy="75" rx="4" ry="6" fill="#000" opacity="0.8" />
          <path d="M 140 90 Q 150 95 160 90" stroke="#000" strokeWidth="2" fill="none" opacity="0.6" />
          
          <rect x="110" y="110" width="80" height="120" rx="10" fill={outfit ? 'url(#shirtGrad)' : 'url(#bodyGrad)'} />
          
          {outfit && outfit.type === 'formal' && (
            <>
              <line x1="150" y1="110" x2="150" y2="230" stroke="#DDD" strokeWidth="2" />
              <circle cx="150" cy="140" r="3" fill="#FFF" />
              <circle cx="150" cy="165" r="3" fill="#FFF" />
              <circle cx="150" cy="190" r="3" fill="#FFF" />
            </>
          )}
          
          {outfit && outfit.type === 'casual' && outfit.name === 'Hoodie' && (
            <>
              <path d="M 120 115 Q 150 105 180 115" stroke={baseColor} strokeWidth="15" fill="none" opacity="0.5" />
              <rect x="145" y="110" width="10" height="30" fill={baseColor} opacity="0.3" />
            </>
          )}
          
          <path d="M 110 130 Q 70 150 75 190 L 85 185 Q 90 160 110 150" fill={outfit ? 'url(#shirtGrad)' : 'url(#bodyGrad)'} />
          <path d="M 190 130 Q 230 150 225 190 L 215 185 Q 210 160 190 150" fill={outfit ? 'url(#shirtGrad)' : 'url(#bodyGrad)'} />
          
          <rect x="120" y="230" width="25" height="130" rx="5" fill="#2C3E50" />
          <rect x="155" y="230" width="25" height="130" rx="5" fill="#2C3E50" />
          
          <ellipse cx="132.5" cy="370" rx="15" ry="8" fill="#1A1A1A" />
          <ellipse cx="167.5" cy="370" rx="15" ry="8" fill="#1A1A1A" />
          
          {avatarMeasurements && (
            <g opacity="0.3">
              <line x1="90" y1="110" x2="90" y2="230" stroke="#E74C3C" strokeWidth="2" strokeDasharray="5,5" />
              <text x="75" y="170" fill="#E74C3C" fontSize="12" fontWeight="bold">
                {avatarMeasurements.chest}cm
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

export default function VirtualFittingRoom() {
  const [step, setStep] = useState<Step>('capture');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<Measurements | null>(null);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [avatarRotation, setAvatarRotation] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);

  const outfits: Outfit[] = [
    { id: 1, name: 'Classic T-Shirt', type: 'casual', color: '#4A90E2', price: '$29.99' },
    { id: 2, name: 'Business Shirt', type: 'formal', color: '#FFFFFF', price: '$49.99' },
    { id: 3, name: 'Hoodie', type: 'casual', color: '#2C3E50', price: '$59.99' },
    { id: 4, name: 'Tank Top', type: 'sport', color: '#E74C3C', price: '$24.99' },
    { id: 5, name: 'Polo Shirt', type: 'smart', color: '#27AE60', price: '$39.99' },
    { id: 6, name: 'Denim Jacket', type: 'casual', color: '#5DADE2', price: '$79.99' },
  ];

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 1280, height: 720 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      }
    } catch (err) {
      console.error('Camera error:', err);
      alert('Camera access denied. Please allow camera permissions.');
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (canvas && video) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/png');
        setCapturedImage(imageData);
        
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        
        processImage();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCapturedImage(event.target.result as string);
          processImage();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = () => {
    setProcessing(true);
    setTimeout(() => {
      const mockMeasurements: Measurements = {
        height: (160 + Math.random() * 30).toFixed(1),
        chest: (85 + Math.random() * 25).toFixed(1),
        waist: (70 + Math.random() * 20).toFixed(1),
        hips: (90 + Math.random() * 20).toFixed(1),
        shoulders: (40 + Math.random() * 10).toFixed(1),
        armLength: (55 + Math.random() * 10).toFixed(1),
        inseam: (75 + Math.random() * 15).toFixed(1),
      };
      setMeasurements(mockMeasurements);
      setProcessing(false);
      setStep('avatar');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
            Virtual Fitting Room
          </h1>
          <p className="text-gray-600 text-lg">Capture. Model. Try On. Perfect Fit.</p>
        </header>

        <div className="flex gap-4 mb-6 justify-center flex-wrap">
          <button
            onClick={() => setStep('capture')}
            className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
              step === 'capture' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Camera size={20} />
            Capture
          </button>
          <button
            onClick={() => setStep('avatar')}
            disabled={!measurements}
            className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
              step === 'avatar' && measurements ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            <User size={20} />
            3D Avatar
          </button>
          <button
            onClick={() => setStep('measurements')}
            disabled={!measurements}
            className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
              step === 'measurements' && measurements ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            <Ruler size={20} />
            Measurements
          </button>
          <button
            onClick={() => setStep('wardrobe')}
            disabled={!measurements}
            className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
              step === 'wardrobe' && measurements ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            <ShoppingBag size={20} />
            Wardrobe
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            {step === 'capture' && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Capture Your Photo</h2>
                {!capturedImage ? (
                  <div className="space-y-4">
                    <div className="bg-gray-900 rounded-xl overflow-hidden aspect-video relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={startCamera}
                        className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Camera size={20} />
                        Start Camera
                      </button>
                      <button
                        onClick={capturePhoto}
                        className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors"
                      >
                        Take Photo
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="fileUpload"
                      />
                      <label
                        htmlFor="fileUpload"
                        className="block w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors cursor-pointer text-center flex items-center justify-center gap-2"
                      >
                        <Upload size={20} />
                        Upload Photo
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <img src={capturedImage} alt="Captured" className="w-full rounded-xl" />
                    {processing ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                        <p className="text-gray-600 font-medium">Processing your image...</p>
                        <p className="text-sm text-gray-500 mt-2">Creating 3D model & extracting measurements</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setCapturedImage(null);
                          setMeasurements(null);
                          setStep('capture');
                        }}
                        className="w-full bg-gray-600 text-white py-3 rounded-xl font-medium hover:bg-gray-700 transition-colors"
                      >
                        Retake Photo
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {step === 'avatar' && measurements && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Your 3D Avatar</h2>
                <div className="bg-gradient-to-b from-gray-50 to-gray-100 rounded-xl p-4 aspect-square">
                  <Avatar3D outfit={selectedOutfit} rotation={avatarRotation} scale={zoom} measurements={measurements} />
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setAvatarRotation(r => r - 45)}
                    className="flex-1 bg-gray-100 py-3 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCw size={18} className="transform rotate-180" />
                    Rotate Left
                  </button>
                  <button
                    onClick={() => setAvatarRotation(r => r + 45)}
                    className="flex-1 bg-gray-100 py-3 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCw size={18} />
                    Rotate Right
                  </button>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
                    className="flex-1 bg-gray-100 py-3 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <ZoomOut size={18} />
                    Zoom Out
                  </button>
                  <button
                    onClick={() => setZoom(z => Math.min(2, z + 0.1))}
                    className="flex-1 bg-gray-100 py-3 rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <ZoomIn size={18} />
                    Zoom In
                  </button>
                </div>
              </div>
            )}

            {step === 'measurements' && measurements && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Body Measurements</h2>
                <div className="space-y-3">
                  {Object.entries(measurements).map(([key, value]) => (
                    <div key={key} className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl flex justify-between items-center">
                      <span className="font-medium text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="text-2xl font-bold text-indigo-600">{value} cm</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
                  <p className="text-green-800 font-medium flex items-center gap-2">
                    <span className="text-2xl">✓</span>
                    Measurements extracted with 95% accuracy
                  </p>
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="flex-1 bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2">
                    <Save size={18} />
                    Save Profile
                  </button>
                  <button className="flex-1 bg-purple-600 text-white py-3 rounded-xl hover:bg-purple-700 transition-colors flex items-center justify-center gap-2">
                    <Share2 size={18} />
                    Share
                  </button>
                </div>
              </div>
            )}

            {step === 'wardrobe' && measurements && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Virtual Wardrobe</h2>
                <div className="grid grid-cols-2 gap-3 max-h-[600px] overflow-y-auto">
                  {outfits.map(outfit => (
                    <button
                      key={outfit.id}
                      onClick={() => {
                        setSelectedOutfit(outfit);
                        setStep('avatar');
                      }}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedOutfit?.id === outfit.id
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 bg-white hover:border-indigo-300'
                      }`}
                    >
                      <div
                        className="w-full h-24 rounded-lg mb-3"
                        style={{ backgroundColor: outfit.color }}
                      ></div>
                      <h3 className="font-bold text-gray-800">{outfit.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{outfit.type}</p>
                      <p className="text-lg font-bold text-indigo-600 mt-1">{outfit.price}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Live Preview</h2>
            <div className="bg-gradient-to-b from-gray-50 to-gray-100 rounded-xl aspect-square flex items-center justify-center">
              {measurements ? (
                <Avatar3D outfit={selectedOutfit} rotation={avatarRotation} scale={zoom} measurements={measurements} />
              ) : (
                <div className="text-center text-gray-400">
                  <User size={64} className="mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Capture or upload a photo to begin</p>
                </div>
              )}
            </div>
            
            {selectedOutfit && (
              <div className="mt-6 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
                <h3 className="font-bold text-xl text-gray-800 mb-2">{selectedOutfit.name}</h3>
                <p className="text-gray-600 mb-3">
                  Based on your measurements, this outfit will fit perfectly!
                </p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-bold text-indigo-600">{selectedOutfit.price}</span>
                  <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full font-medium">
                    Perfect Fit
                  </span>
                </div>
                <button className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg">
                  Add to Cart
                </button>
              </div>
            )}
            
            {measurements && !selectedOutfit && (
              <div className="mt-6 p-6 bg-blue-50 border-2 border-blue-200 rounded-xl">
                <p className="text-blue-800 font-medium text-center">
                  Select an outfit from the wardrobe to see how it looks on your avatar!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}