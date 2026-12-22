import React, { useState } from 'react';
import revaLogoImg from '../assets/reva_logo.png';

export const RevaLogo = ({ className = "h-12 w-12", showText = true, textClass = "text-white" }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-3">
      {/* Official REVA University Logo or Crest */}
      <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
        {!imgError ? (
          <img
            src={revaLogoImg}
            alt="REVA University Logo"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain filter drop-shadow-md"
          />
        ) : (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
            <path
              d="M50 5 L88 20 L88 55 C88 78 50 95 50 95 C50 95 12 78 12 55 L12 20 Z"
              fill="#f37021"
              stroke="#ffffff"
              strokeWidth="3"
            />
            <path
              d="M50 12 L80 24 L80 53 C80 72 50 86 50 86 C50 86 20 72 20 53 L20 24 Z"
              fill="#0b1a30"
            />
            <path
              d="M48 24 Q50 18 53 23 Q55 28 50 34 Q45 28 48 24 Z"
              fill="#fbbf24"
            />
            <rect x="47" y="34" width="6" height="14" rx="2" fill="#e2e8f0" />
            <path
              d="M32 50 Q42 46 50 52 Q58 46 68 50 L68 64 Q58 60 50 66 Q42 60 32 64 Z"
              fill="#ffffff"
            />
            <line x1="50" y1="52" x2="50" y2="66" stroke="#0b1a30" strokeWidth="2" />
            <circle cx="36" cy="38" r="2" fill="#fbbf24" />
            <circle cx="64" cy="38" r="2" fill="#fbbf24" />
            <text
              x="50"
              y="76"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="7"
              fontWeight="bold"
              letterSpacing="1"
            >
              ESTD 2004
            </text>
          </svg>
        )}
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <div className={`font-black text-xl tracking-wider leading-none font-serif ${textClass}`}>
            REVA
          </div>
          <div className="text-[10px] font-semibold tracking-widest uppercase text-reva-400 leading-tight">
            UNIVERSITY
          </div>
          <div className="text-[8px] tracking-wide text-slate-400 uppercase">
            Bengaluru, India
          </div>
        </div>
      )}
    </div>
  );
};

export default RevaLogo;
