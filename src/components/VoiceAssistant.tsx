import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, MicOff, Sparkles, X, Loader2 } from "lucide-react";
import { sounds } from "../lib/sounds";
import { askJarvis, isAIAvailable } from "../lib/openRouterAI";

interface VoiceAssistantProps {
  userName?: string;
  autoStart?: boolean;
  onNavigate?: (id: string) => void;
  onSetTheme?: (theme: any) => void;
  onContact?: () => void;
}

type JarvisState = 'idle' | 'listening' | 'thinking' | 'speaking';

export default function VoiceAssistant({
  autoStart = false,
  onNavigate,
  onSetTheme,
  onContact,
}: VoiceAssistantProps) {
  const [isOpen, setIsOpen] = useState(autoStart);
  const [state, setState] = useState<JarvisState>('idle');
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [aiMode, setAiMode] = useState<'ai' | 'local'>('local');
  const [micBlocked, setMicBlocked] = useState(false);

  // ── All mutable state lives in refs so callbacks never go stale ──
  const stateRef = useRef<JarvisState>('idle');
  const isOpenRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const isRecRunning = useRef(false);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  // Use refs (not state) for greeting flags — immune to StrictMode double-fire
  const hasGreeted = useRef(false);
  const greetingInProgress = useRef(false);

  const setJarvisState = useCallback((s: JarvisState) => {
    stateRef.current = s;
    setState(s);
  }, []);

  useEffect(() => { isOpenRef.current = isOpen; }, [isOpen]);
  useEffect(() => { setAiMode(isAIAvailable() ? 'ai' : 'local'); }, []);

  // ── Clear timers helper ──
  const clearTimers = useCallback(() => {
    if (silenceTimer.current) { clearTimeout(silenceTimer.current); silenceTimer.current = null; }
    if (restartTimer.current) { clearTimeout(restartTimer.current); restartTimer.current = null; }
  }, []);

  // ── Stop recognition ──
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isRecRunning.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
    }
  }, []);

  // ── Start recognition ──
  const startListening = useCallback(() => {
    if (!isOpenRef.current) return;
    if (stateRef.current === 'thinking' || stateRef.current === 'speaking') return;
    if (isRecRunning.current) return;
    const rec = recognitionRef.current;
    if (!rec) return;
    try {
      rec.start();
    } catch (_) {}
  }, []);

  // ── Execute portfolio actions ──
  const executeAction = useCallback((action: { type: string; param?: string }) => {
    if (action.type === 'navigate') {
      if (action.param === 'contact') { onContact?.(); sounds.playPop(); }
      else { onNavigate?.(action.param || 'work'); sounds.playSlide(); }
    } else if (action.type === 'theme') {
      onSetTheme?.(action.param || 'dark'); sounds.playClick();
    } else if (action.type === 'contact') {
      onContact?.(); sounds.playPop();
    }
  }, [onNavigate, onSetTheme, onContact]);

  // ── Speak response ──
  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) {
      setJarvisState('listening');
      startListening();
      return;
    }

    window.speechSynthesis.cancel();
    // Stop mic BEFORE speaking — prevents echo/feedback loop
    stopListening();
    setJarvisState('speaking');

    // Mobile speakers bleed into mic more — needs longer cooldown
    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    const postSpeechDelay = isMobile ? 1800 : 900;

    const doSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      const utt = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utt;

      const voice =
        voices.find(v => v.localService && /en[-_]gb/i.test(v.lang) && /male/i.test(v.name)) ||
        voices.find(v => v.localService && /en[-_]gb/i.test(v.lang)) ||
        voices.find(v => v.localService && /en[-_]us/i.test(v.lang)) ||
        voices.find(v => v.localService && /en/i.test(v.lang)) ||
        voices.find(v => /en/i.test(v.lang)) ||
        voices[0];

      if (voice) { utt.voice = voice; utt.lang = voice.lang; }
      utt.pitch = 1.0;
      utt.rate  = 1.05;
      utt.volume = 1.0;

      utt.onend = () => {
        utteranceRef.current = null;
        if (!isOpenRef.current) return;
        setJarvisState('listening');
        // Wait for speaker reverb to die out before opening mic
        restartTimer.current = setTimeout(startListening, postSpeechDelay);
      };

      utt.onerror = (e: any) => {
        if (e.error === 'interrupted') return;
        utteranceRef.current = null;
        if (!isOpenRef.current) return;
        setJarvisState('listening');
        restartTimer.current = setTimeout(startListening, postSpeechDelay);
      };

      window.speechSynthesis.speak(utt);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      const handler = () => {
        window.speechSynthesis.removeEventListener('voiceschanged', handler);
        doSpeak();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handler);
    } else {
      setTimeout(doSpeak, 80);
    }
  }, [setJarvisState, startListening, stopListening]);

  // ── Process speech through AI ──
  const processSpeech = useCallback(async (text: string, isGreeting = false) => {
    clearTimers();
    stopListening();
    setJarvisState('thinking');

    try {
      const result = await askJarvis(text, isGreeting);
      setResponse(result.text);
      setAiMode(result.source);
      if (result.action) setTimeout(() => executeAction(result.action!), 200);
      speak(result.text);
    } catch (err) {
      console.error("JARVIS error:", err);
      speak("Something went wrong. Try again.");
    }
  }, [clearTimers, stopListening, setJarvisState, executeAction, speak]);

  // ── Build recognition instance ──
  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setMicBlocked(true); return; }

    const rec = new SR();
    rec.continuous = false;         // Single utterance — more reliable on mobile
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onstart = () => {
      isRecRunning.current = true;
      setJarvisState('listening');
    };

    rec.onresult = (event: any) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript.trim();
        if (event.results[i].isFinal) final = t;
        else interim = t;
      }

      if (interim) setTranscript(interim);

      if (final && final.length > 0) {
        setTranscript(final);
        clearTimers();

        // Interrupt if JARVIS is speaking
        if (stateRef.current === 'speaking') {
          window.speechSynthesis.cancel();
          utteranceRef.current = null;
        }

        // Debounce: wait briefly before sending to AI
        silenceTimer.current = setTimeout(() => {
          if (stateRef.current !== 'thinking') {
            processSpeech(final);
          }
        }, 350);
      }
    };

    rec.onspeechend = () => {
      // Recognition heard the end of speech — stop so onend fires
      try { rec.stop(); } catch (_) {}
    };

    rec.onend = () => {
      isRecRunning.current = false;
      if (!isOpenRef.current) return;

      // If we're still in listening state and no final result came → restart
      if (stateRef.current === 'listening') {
        restartTimer.current = setTimeout(() => {
          if (stateRef.current === 'listening' && isOpenRef.current) {
            try { rec.start(); } catch (_) {}
          }
        }, 200);
      }
    };

    rec.onerror = (e: any) => {
      isRecRunning.current = false;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setMicBlocked(true);
        return;
      }
      // For aborted/no-speech → just restart if still open and listening
      if (!isOpenRef.current) return;
      if (stateRef.current === 'listening') {
        restartTimer.current = setTimeout(() => {
          if (stateRef.current === 'listening' && isOpenRef.current) {
            try { rec.start(); } catch (_) {}
          }
        }, 400);
      }
    };

    return () => {
      try { rec.stop(); } catch (_) {}
      recognitionRef.current = null;
    };
  }, []); // build once only

  // ── Open / close panel ──
  useEffect(() => {
    if (isOpen) {
      if (!hasGreeted.current && !greetingInProgress.current) {
        // Lock immediately — prevents StrictMode double-fire
        greetingInProgress.current = true;
        hasGreeted.current = true;
        processSpeech(
          "Greet the visitor to Christian's portfolio. Warm, witty, under 20 words.",
          true
        ).finally(() => { greetingInProgress.current = false; });
      } else if (hasGreeted.current) {
        setJarvisState('listening');
        restartTimer.current = setTimeout(startListening, 400);
      }
    } else {
      // Close: stop everything
      clearTimers();
      stopListening();
      window.speechSynthesis?.cancel();
      utteranceRef.current = null;
      setJarvisState('idle');
      setTranscript('');
    }
  }, [isOpen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // ── Mic button tap: toggle listening / interrupt speaking ──
  const handleMicTap = useCallback(() => {
    sounds.playClick();
    if (state === 'speaking') {
      // Interrupt JARVIS
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      setJarvisState('listening');
      restartTimer.current = setTimeout(startListening, 200);
      return;
    }
    if (state === 'listening') {
      stopListening();
      setJarvisState('idle');
      return;
    }
    if (state === 'idle') {
      setJarvisState('listening');
      startListening();
    }
  }, [state, setJarvisState, startListening, stopListening]);

  // ── Waveform bars ──
  const WaveBars = ({ count, animate: anim }: { count: number; animate: boolean }) => (
    <div className="flex justify-center items-end gap-[3px] h-10">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-brand-accent"
          animate={anim ? { height: ['20%', '90%', '20%'] } : { height: '20%' }}
          transition={{ repeat: Infinity, duration: 0.45 + i * 0.04, delay: i * 0.06, ease: 'easeInOut' }}
          style={{ minHeight: 4 }}
        />
      ))}
    </div>
  );

  const micColor = state === 'listening'
    ? 'bg-red-500 shadow-red-500/40'
    : state === 'speaking'
    ? 'bg-orange-500 shadow-orange-500/40'
    : 'bg-brand-accent shadow-brand-accent/30';

  return (
    <>
      {/* ── Floating trigger button ── */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => { sounds.playPop(); setIsOpen(true); }}
        className="fixed bottom-8 right-8 z-40 bg-brand-ink text-brand-paper px-5 py-4 rounded-full shadow-2xl flex items-center gap-3 border border-brand-accent/20 animate-glitch-in [animation-delay:1.2s]"
      >
        <Sparkles className="w-5 h-5 text-brand-accent" />
        <span className="text-xs font-bold uppercase tracking-widest">JARVIS</span>
      </motion.button>

      {/* ── JARVIS Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed bottom-28 right-4 sm:right-8 z-50 w-[min(calc(100vw-2rem),22rem)] bg-brand-ink rounded-3xl shadow-2xl border border-brand-accent/20 overflow-hidden text-brand-paper"
          >
            {/* Subtle grid texture */}
            <div className="absolute inset-0 bg-grid opacity-[0.06] pointer-events-none" />

            {/* Animated border when listening */}
            {state === 'listening' && (
              <motion.div
                className="absolute inset-0 rounded-3xl border border-brand-accent/30 pointer-events-none"
                animate={{ opacity: [0.2, 0.6, 0.2] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            )}

            <div className="relative p-6">
              {/* Header row */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  {/* State indicator dot */}
                  <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                    state === 'listening' ? 'bg-green-400 animate-pulse'
                    : state === 'speaking' ? 'bg-brand-accent animate-ping'
                    : state === 'thinking' ? 'bg-yellow-400 animate-pulse'
                    : 'bg-brand-accent/30'
                  }`} />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-paper/50">
                    {state === 'listening' ? 'Listening'
                     : state === 'speaking'  ? 'Speaking'
                     : state === 'thinking'  ? 'Thinking'
                     : 'J.A.R.V.I.S.'}
                  </span>
                  {/* AI badge */}
                  <span className={`text-[8px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                    aiMode === 'ai'
                      ? 'border-emerald-500/40 text-emerald-400'
                      : 'border-brand-paper/10 text-brand-paper/25'
                  }`}>
                    {aiMode === 'ai' ? '⚡ AI' : 'Local'}
                  </span>
                </div>
                <button
                  onClick={() => { sounds.playPop(); setIsOpen(false); }}
                  className="text-brand-paper/30 hover:text-brand-paper/80 transition-colors p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* ── Main display area ── */}
              <div className="min-h-[110px] flex flex-col justify-center items-center text-center mb-6 px-1">
                <AnimatePresence mode="wait">

                  {/* LISTENING */}
                  {state === 'listening' && (
                    <motion.div
                      key="listening"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="w-full space-y-3"
                    >
                      <WaveBars count={9} animate />
                      {transcript
                        ? <p className="text-sm text-brand-paper/70 italic leading-relaxed">"{transcript}"</p>
                        : <p className="text-xs text-brand-paper/30 uppercase tracking-widest">Speak now</p>
                      }
                    </motion.div>
                  )}

                  {/* THINKING */}
                  {state === 'thinking' && (
                    <motion.div
                      key="thinking"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-3"
                    >
                      <Loader2 className="w-8 h-8 text-brand-accent animate-spin mx-auto" />
                      {transcript && (
                        <p className="text-xs text-brand-paper/30 italic">"{transcript}"</p>
                      )}
                    </motion.div>
                  )}

                  {/* SPEAKING */}
                  {state === 'speaking' && (
                    <motion.div
                      key="speaking"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="w-full space-y-3"
                    >
                      <WaveBars count={11} animate />
                      <p className="text-sm font-serif italic leading-relaxed text-brand-paper/90 line-clamp-3">
                        "{response}"
                      </p>
                      <p className="text-[9px] text-brand-paper/25 uppercase tracking-widest">
                        tap mic to interrupt
                      </p>
                    </motion.div>
                  )}

                  {/* IDLE */}
                  {state === 'idle' && (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-2"
                    >
                      <p className="text-sm font-serif text-brand-paper/70 leading-relaxed">
                        {micBlocked
                          ? "Mic access denied. Enable it in browser settings."
                          : response || "Tap the mic and speak."
                        }
                      </p>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* ── Mic button ── */}
              <div className="flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleMicTap}
                  disabled={state === 'thinking' || micBlocked}
                  className={`relative w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 disabled:opacity-40 ${micColor}`}
                >
                  {/* Ripple when listening */}
                  {state === 'listening' && (
                    <>
                      <motion.div
                        className="absolute inset-0 rounded-full bg-red-500"
                        animate={{ scale: [1, 1.6], opacity: [0.4, 0] }}
                        transition={{ repeat: Infinity, duration: 1.4, ease: 'easeOut' }}
                      />
                      <motion.div
                        className="absolute inset-0 rounded-full bg-red-500"
                        animate={{ scale: [1, 1.9], opacity: [0.2, 0] }}
                        transition={{ repeat: Infinity, duration: 1.4, delay: 0.3, ease: 'easeOut' }}
                      />
                    </>
                  )}
                  {state === 'listening'
                    ? <MicOff className="relative z-10 w-6 h-6 text-white" />
                    : state === 'speaking'
                    ? <X className="relative z-10 w-6 h-6 text-white" />
                    : <Mic className="relative z-10 w-6 h-6 text-brand-ink" />
                  }
                </motion.button>
              </div>

              {/* Footer */}
              <p className="text-center text-[8px] text-brand-paper/15 mt-4 uppercase tracking-widest">
                {aiMode === 'ai' ? 'Real AI · OpenRouter' : 'Local Engine'}
                {micBlocked && ' · Mic Blocked'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
