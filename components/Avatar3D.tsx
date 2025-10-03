'use client';

import React from 'react';

interface Avatar3DProps {
  outfit?: {
    id: number;
    name: string;
    type: string;
    color: string;
    price: string;
  } | null;
  rotation: number;
  scale: number;
  measurements?: any;
}

export const Avatar3D: React.FC<Avatar3DProps> = ({ 
  outfit, 
  rotation, 
  scale, 
  measurements 
}) => {
  const baseColor = outfit ? outfit.color : '#E0E0E0';
  
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-gray-100 to-gray-200 rounded-xl">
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
          
          {/* Head */}
          <ellipse cx="150" cy="80" rx="35" ry="40" fill="url(#bodyGrad)" />
          
          {/* Eyes */}
          <ellipse cx="140" cy="75" rx="4" ry="6" fill="#000" opacity="0.8" />
          <ellipse cx="160" cy="75" rx="4" ry="6" fill="#000" opacity="0.8" />
          
          {/* Smile */}
          <path d="M 140 90 Q 150 95 160 90" stroke="#000" strokeWidth="2" fill="none" opacity="0.6" />
          
          {/* Torso */}
          <rect x="110" y="110" width="80" height="120" rx="10" fill={outfit ? 'url(#shirtGrad)' : 'url(#bodyGrad)'} />
          
          {/* Outfit Details */}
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
          
          {/* Arms */}
          <path d="M 110 130 Q 70 150 75 190 L 85 185 Q 90 160 110 150" fill={outfit ? 'url(#shirtGrad)' : 'url(#bodyGrad)'} />
          <path d="M 190 130 Q 230 150 225 190 L 215 185 Q 210 160 190 150" fill={outfit ? 'url(#shirtGrad)' : 'url(#bodyGrad)'} />
          
          {/* Legs */}
          <rect x="120" y="230" width="25" height="130" rx="5" fill="#2C3E50" />
          <rect x="155" y="230" width="25" height="130" rx="5" fill="#2C3E50" />
          
          {/* Shoes */}
          <ellipse cx="132.5" cy="370" rx="15" ry="8" fill="#1A1A1A" />
          <ellipse cx="167.5" cy="370" rx="15" ry="8" fill="#1A1A1A" />
          
          {/* Measurement Indicator */}
          {measurements && (
            <g opacity="0.3">
              <line x1="90" y1="110" x2="90" y2="230" stroke="#E74C3C" strokeWidth="2" strokeDasharray="5,5" />
              <text x="75" y="170" fill="#E74C3C" fontSize="12" fontWeight="bold">
                {measurements.chest}cm
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};