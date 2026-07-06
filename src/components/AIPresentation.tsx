import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { Sparkles, Mic, Volume2, ShieldCheck, X } from "lucide-react";
import { sounds } from "../lib/sounds";

interface AIPresentationProps {
  onComplete: (consent: boolean) => void;
}

export default function AIPresentation({ onComplete }: AIPresentationProps) {
  const [stage, setStage] = useState<'video' | 'consent'>('video');
  const [videoFinished, setVideoFinished] = useState(false);

  useEffect(() => {
    if (stage === 'video') {
      sounds.playIntro();
      const timer = setTimeout(() => {
        sounds.playSlide();
        setVideoFinished(true);
        setStage('consent');
      }, 5500); // Intro sequence duration
      return () => clearTimeout(timer);
    }
  }, [stage]);

  const handleComplete = (consent: boolean) => {
    sounds.playClick();
    onComplete(consent);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-brand-ink overflow-hidden flex items-center justify-center">
      <AnimatePresence mode="wait">
        {stage === 'video' && (
          <motion.div 
            key="video"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 1 }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {/* Cinematic Intro Content */}
            <div className="absolute inset-0 z-0">
               <div className="absolute inset-0 bg-gradient-to-t from-brand-ink via-transparent to-brand-ink z-10" />
               <motion.div 
                initial={{ opacity: 0, scale: 1.2 }}
                animate={{ opacity: 0.3, scale: 1 }}
                transition={{ duration: 4, ease: "easeOut" }}
                className="w-full h-full"
               >
                 <img 
                  src="https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=2000" 
                  alt="Cinematic Background" 
                  className="w-full h-full object-cover grayscale"
                  referrerPolicy="no-referrer"
                 />
               </motion.div>
            </div>

            <div className="relative z-20 text-center space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 1 }}
              >
                <span className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.5em] mb-4 block">Intelligence Core Synchronizing</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.5, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif text-5xl md:text-8xl text-brand-paper italic tracking-tighter"
              >
                Christian P. Moises
              </motion.h1>

              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 2, duration: 2, ease: "easeInOut" }}
                className="h-px bg-brand-accent/30 max-w-md mx-auto"
              />

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.5, duration: 1 }}
                className="text-[10px] text-brand-paper/40 uppercase tracking-widest pt-4"
              >
                Creative Direction & Neural Engineering
              </motion.div>
            </div>

            {/* Neural lines effect */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
               {[...Array(5)].map((_, i) => (
                 <motion.div
                  key={i}
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 3 + i, 
                    delay: i * 0.5,
                    ease: "linear"
                  }}
                  className="absolute h-px w-64 bg-gradient-to-r from-transparent via-brand-accent to-transparent"
                  style={{ top: `${20 + (i * 15)}%`, left: 0 }}
                 />
               ))}
            </div>
          </motion.div>
        )}

        {stage === 'consent' && (
          <motion.div 
            key="consent"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-xl w-full mx-6 p-8 md:p-12 bg-white/20 sm:bg-white/10 sm:backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/20 relative overflow-hidden"
          >
            {/* Background glass effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-[2rem] bg-brand-accent text-brand-ink flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(197,160,89,0.3)] animate-pulse">
                 <Sparkles className="w-12 h-12" />
              </div>
              
              <h2 className="font-serif text-3xl md:text-5xl text-brand-paper mb-4 italic">Concierge Protocol</h2>
              <p className="text-brand-paper/60 text-sm md:text-lg leading-relaxed mb-10 max-w-sm">
                Initialize the Advanced Neural Interface for a guided tour of Moises' creative ecosystem?
              </p>

              <div className="flex flex-col sm:flex-row gap-4 w-full">
                <motion.button 
                  whileHover={{ scale: 1.05, backgroundColor: "rgb(197, 160, 89)", color: "#000" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleComplete(true)}
                  className="flex-1 px-8 py-5 bg-transparent text-brand-accent border border-brand-accent/50 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Engage AI
                </motion.button>
                
                <motion.button 
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.1)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleComplete(false)}
                  className="flex-1 px-8 py-5 bg-white/5 text-brand-paper/60 rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-3 border border-white/10 transition-all"
                >
                  <X className="w-4 h-4" />
                  Standard View
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
