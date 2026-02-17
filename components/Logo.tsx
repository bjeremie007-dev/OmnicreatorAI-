import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 'md', showText = true }) => {
  let width = 32;
  let textSize = "text-xl";

  switch (size) {
    case 'sm': width = 24; textSize = "text-sm"; break;
    case 'md': width = 32; textSize = "text-xl"; break;
    case 'lg': width = 48; textSize = "text-3xl"; break;
    case 'xl': width = 64; textSize = "text-4xl"; break;
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* Abstract Logo Icon */}
        <svg
          width={width}
          height={width}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10"
        >
          {/* Outer Ring */}
          <circle cx="50" cy="50" r="45" stroke="url(#paint0_linear)" strokeWidth="8" />
          
          {/* Inner Triangle/Play Shape */}
          <path d="M35 30L75 50L35 70V30Z" fill="white" />
          
          {/* Orbital Dot */}
          <circle cx="85" cy="20" r="10" fill="#FACC15" />
          
          <defs>
            <linearGradient id="paint0_linear" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#A855F7" />
            </linearGradient>
          </defs>
        </svg>
        
        {/* Glow Effect */}
        <div 
            className="absolute inset-0 bg-blue-500/30 blur-xl rounded-full" 
            style={{ transform: 'scale(1.2)' }}
        ></div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <h1 className={`font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-slate-300 ${textSize} tracking-tight`}>
            OmniCreator
          </h1>
          {size !== 'sm' && (
             <span className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest leading-none">
               AI Studio
             </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;