import React, { useState } from 'react';
import { Sparkles, Loader2, ShieldCheck, LockKeyhole } from 'lucide-react';
import Logo from './Logo';

interface LoginScreenProps {
  onLogin: (provider: 'google' | 'apple' | 'admin') => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleLogin = (provider: 'google' | 'apple' | 'admin') => {
    setIsLoading(provider);
    // Simulate network delay for auth
    setTimeout(() => {
      onLogin(provider);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-700"></div>
      </div>

      <div className="w-full max-w-md p-8 relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="mb-6 rotate-3 transform hover:rotate-0 transition-transform duration-500">
             <Logo size="xl" showText={false} />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">OmniCreator AI</h1>
          <p className="text-slate-400 text-lg">Unleash your creativity with the world's most powerful AI models.</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-white font-semibold mb-6 text-center">Sign in to continue</h2>
          
          <div className="space-y-4">
            {/* Google Button */}
            <button
              onClick={() => handleLogin('google')}
              disabled={!!isLoading}
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-3 transition-all transform active:scale-95 disabled:opacity-70 disabled:scale-100"
            >
              {isLoading === 'google' ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* Apple Button */}
            <button
              onClick={() => handleLogin('apple')}
              disabled={!!isLoading}
              className="w-full bg-black hover:bg-slate-900 text-white font-bold py-3.5 px-4 rounded-xl border border-slate-700 flex items-center justify-center space-x-3 transition-all transform active:scale-95 disabled:opacity-70 disabled:scale-100"
            >
              {isLoading === 'apple' ? (
                <Loader2 className="animate-spin text-white" size={20} />
              ) : (
                <>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 384 512">
                    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 52.3-11.4 69.5-34.3z"/>
                  </svg>
                  <span>Continue with Apple</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-8 text-center space-y-2">
             <div className="flex items-center justify-center space-x-2 text-green-400 text-sm font-medium">
               <ShieldCheck size={16} />
               <span>New accounts get 2 Free Generations</span>
             </div>
             <p className="text-xs text-slate-500">
               By continuing, you agree to our Terms of Service and Content Policy.
             </p>
          </div>
        </div>
        
        {/* Admin / Creator Login */}
        <div className="mt-6 text-center">
           <button 
             onClick={() => handleLogin('admin')}
             className="text-slate-600 hover:text-slate-400 text-xs flex items-center justify-center space-x-1 mx-auto transition-colors"
           >
             <LockKeyhole size={10} />
             <span>Creator Access (Admin)</span>
           </button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;