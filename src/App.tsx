/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Github, Twitter, Instagram, Mail, ChevronRight, Sparkles, Cpu, Trophy, Smartphone, Code, Sun, Moon, Cloud, Monitor, ExternalLink, Film, GraduationCap, Clapperboard, X, QrCode, Palette, Image, Play } from "lucide-react";
import { useState, useEffect } from "react";
import VoiceAssistant from "./components/VoiceAssistant";
import AIPresentation from "./components/AIPresentation";
import { sounds } from "./lib/sounds";

type Theme = 'light' | 'dark' | 'nord' | 'terminal';

const BackgroundSystem = () => {
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
  const blobCount = isMobile ? 3 : 6;
  const particleCount = isMobile ? 0 : 8;
  const blurSize = isMobile ? 'blur-[40px]' : 'blur-[80px]';

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute inset-0 bg-grid opacity-[0.02]" />

      {/* Scanning ray — lightweight, keep on all devices */}
      <motion.div 
        animate={{ y: ["0%", "100%", "0%"] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-accent/20 to-transparent blur-sm"
      />

      {/* Ambient blobs — reduced count & blur on mobile */}
      {[...Array(blobCount)].map((_, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full bg-brand-accent/5 ${blurSize}`}
          initial={{ 
            x: Math.random() * 100 + "%", 
            y: Math.random() * 100 + "%",
            scale: Math.random() * 0.5 + 0.5 
          }}
          animate={{
            x: [Math.random() * 100 + "%", Math.random() * 100 + "%"],
            y: [Math.random() * 100 + "%", Math.random() * 100 + "%"],
            opacity: [0.05, 0.12, 0.05]
          }}
          transition={{
            duration: 30 + Math.random() * 15,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            width: isMobile ? 150 + Math.random() * 200 : 300 + Math.random() * 400,
            height: isMobile ? 150 + Math.random() * 200 : 300 + Math.random() * 400,
            willChange: 'transform, opacity',
          }}
        />
      ))}

      {/* Particles — desktop only */}
      {[...Array(particleCount)].map((_, i) => (
        <motion.div
          key={`p-${i}`}
          className="absolute w-1 h-1 bg-brand-accent/30 rounded-full"
          initial={{ x: Math.random() * 100 + "%", y: "100%", opacity: 0 }}
          animate={{ y: "-10%", opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 8 + Math.random() * 10,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "linear"
          }}
        />
      ))}
      
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-paper/10 to-brand-paper pointer-events-none" />
    </div>
  );
};

export default function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [aiConsent, setAiConsent] = useState(false);
  const [isInteractionReady, setIsInteractionReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hasStartedIntro, setHasStartedIntro] = useState(false);
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[0] | null>(null);
  const [activeFilmTab, setActiveFilmTab] = useState<'trailer' | 'final'>('trailer');
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<{ title: string; type: 'image' | 'video'; driveId: string; category: string; color: string } | null>(null);

  const creativeWorks = [
    {
      title: "Infographics Design",
      type: 'image' as const,
      driveId: '1yQ_M63NEpO0-d4Ay8vj5QxSbBBmykqw2',
      category: "Graphic Design",
      color: 'rose',
      description: "Professional infographics layout showcasing visual communication and data presentation skills.",
    },
    {
      title: "Infographics — Making Of",
      type: 'video' as const,
      driveId: '1C1E5Tb6ro_V3wNaIdbI-5gyUvNgUAyZc',
      category: "Video Editing",
      color: 'cyan',
      description: "Behind-the-scenes editing workflow and creation process for the infographics project.",
    },
    {
      title: "3D Hand Motion Edit",
      type: 'video' as const,
      driveId: '1ICFezMEySAgOTaj2KmrGrkNlZqfbiaO0',
      category: "3D / Motion Graphics",
      color: 'indigo',
      description: "Advanced 3D hand motion graphics and visual effects editing showcase.",
    },
    {
      title: "Smart Plant Monitoring System",
      type: 'image' as const,
      driveId: '1Uumc0RCJ19G4LsQAPXj1RirWIlzHPk-Q',
      category: "System UI Design",
      color: 'emerald',
      description: "An intelligent plant monitoring system recommending seasonal planting with day-by-day guides and step-by-step growing instructions.",
    },
    {
      title: "Anti-Plastic Awareness",
      type: 'image' as const,
      driveId: '1POWZTNZkAeVtYYLg1NWc2RUEJw4oW6l3',
      category: "Advocacy / Infographics",
      color: 'amber',
      description: "Environmental advocacy infographics campaign — proper waste disposal and anti-plastic pollution awareness.",
    },
    {
      title: "Mobile Navigation App — Live Demo",
      type: 'video' as const,
      driveId: '1iF-M9jVGP0QfEQD_Ulcp15um1uazkAwh',
      category: "Mobile App / Backend Demo",
      color: 'blue',
      description: "Full walkthrough of the AI-powered Mobile Navigation Assistant — showcasing the live Android app UI, real-time route analysis, and the Python Django backend integration with LLM responses.",
    },
    {
      title: "Alight Motion — Layer & Text Edit",
      type: 'video' as const,
      driveId: '1bNNgmq2dC3VZY6kHUfzu-x5_D04OE9Zn',
      category: "Motion Design / Alight Motion",
      color: 'pink',
      description: "Professional motion edit using Alight Motion for animated moving text and PicsArt for multi-layer object manipulation — blending visual design and video editing into a single polished output.",
    },
    {
      title: "Alight Motion — Hand-Drawn VFX",
      type: 'video' as const,
      driveId: '1A6W8JD0SsUwOuCBbW0MoYNRfJAY3Pz1N',
      category: "Motion Design / Digital Art",
      color: 'purple',
      description: "Advanced Alight Motion edit featuring original hand-drawn objects created in Ibis Paint X — custom digital illustrations layered into the video to enhance visual storytelling and creative depth.",
    },
  ];

  useEffect(() => {
    // Check if user has already seen the intro in this session
    const seen = sessionStorage.getItem('moises_intro_seen');
    if (seen) {
      setShowIntro(false);
      setAiConsent(sessionStorage.getItem('moises_ai_consent') === 'true');
      setIsInteractionReady(true);
      setHasStartedIntro(true);
    }
  }, []);

  const handlePresentationComplete = (consent: boolean) => {
    setAiConsent(consent);
    setShowIntro(false);
    sessionStorage.setItem('moises_intro_seen', 'true');
    sessionStorage.setItem('moises_ai_consent', String(consent));
    setHasStartedIntro(true);

    // Staggered UI Activation Sequence
    setTimeout(() => { sounds.playGlitch(); }, 400);
    setTimeout(() => { sounds.playGlitch(); }, 900);
    setTimeout(() => { sounds.playGlitch(); }, 1400);
    setTimeout(() => {
      setIsInteractionReady(true);
      sounds.playPop();
    }, 2200);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentYear = new Date().getFullYear();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const socialLinks = [
    { icon: <Github className="w-4 h-4" />, label: "GitHub", href: "https://github.com/moiseschr22" },
    { icon: <Twitter className="w-4 h-4" />, label: "Twitter", href: "#", comingSoon: true },
    { icon: <Instagram className="w-4 h-4" />, label: "Instagram", href: "#", comingSoon: true },
    { icon: <Mail className="w-4 h-4" />, label: "Email", href: "mailto:moiseschr22@gmail.com" },
  ];

  const projects = [
    {
      year: "2026",
      title: "Mobile Navigation Assistant",
      category: "Java / Python Django / AI",
      featured: true,
      videoId: '1iF-M9jVGP0QfEQD_Ulcp15um1uazkAwh',
      description: "A full-stack AI-powered mobile navigation assistant. The Android app is built natively in Java, featuring a clean real-time UI for route input and live navigation feedback. The Python Django backend serves a REST API connected to large language models (LLM), enabling intelligent natural language route analysis, smart suggestions, and context-aware responses. The demo video shows the complete live app UI and the backend code in action.",
      tech: ["Java", "Python", "Django", "AI / LLM", "Android", "REST API"],
      link: "https://github.com/moia-dev",
    },
    {
      year: "2026",
      title: "THE LEGACY OF BLOOD ANCESTOR",
      category: "Film / Editing",
      description: "Championship-winning short film at Film Festival 2026. Christian served as editor and assistant director, crafting a cinematic narrative that took the top prize among regional and national entries.",
      tech: ["Film Editing", "Assistant Direction", "Color Grading", "Sound Design"],
      link: "https://www.facebook.com",
    },
    {
      year: "2026",
      title: "Bayawan City NORSU Graduate",
      category: "Academic",
      description: "Completed a Bachelor's degree at Negros Oriental State University — Bayawan City Campus in 2026, graduating with honors in Information Technology while simultaneously pursuing film and creative work.",
      tech: ["Information Technology", "Software Development", "Research"],
      link: null,
    },
    {
      year: "2024",
      title: "Digital Narrative Series",
      category: "Assistant Direction",
      description: "A multi-episode digital narrative series produced in 2024. Christian contributed as assistant director, managing on-set coordination and post-production workflow across the series.",
      tech: ["Direction", "Production", "Editing", "Storytelling"],
      link: null,
    },
    {
      year: "2025",
      title: "Automated Attendance System",
      category: "Django / Android / QR Code",
      description: "A full-stack automated attendance system where each student's QR code is auto-generated from their student number. Features auto-registration, name label printing, Android mobile scanning, and server tunneling via ngrok or cloudflared for internet or local connectivity. Includes a real-time automated dashboard for complete attendance records.",
      tech: ["QR Code", "Django", "Android", "ngrok", "Cloudflared", "Auto-Register", "Dashboard"],
      link: null,
    },
  ];

  const awards = [
    { title: "THE LEGACY OF BLOOD ANCESTOR", event: "Film Festival 2026", icon: <Trophy className="w-6 h-6" /> },
    { title: "Best Editor Award", event: "Film Fiesta 2026", icon: <Sparkles className="w-6 h-6" /> },
    { title: "Tech Innovation", event: "Development 2025", icon: <Code className="w-6 h-6" /> },
  ];

  const themes: { id: Theme; icon: any; label: string }[] = [
    { id: 'light', icon: <Sun className="w-3 h-3" />, label: 'Classic' },
    { id: 'dark', icon: <Moon className="w-3 h-3" />, label: 'Midnight' },
    { id: 'nord', icon: <Cloud className="w-3 h-3" />, label: 'Nordic' },
    { id: 'terminal', icon: <Monitor className="w-3 h-3" />, label: 'Dev' },
  ];

  return (
    <main className="min-h-screen bg-brand-paper/95 text-brand-ink selection:bg-brand-ink selection:text-brand-paper font-sans transition-colors duration-500 ease-in-out relative overflow-x-hidden">
      <div className="tech-noise opacity-[0.03]" />
      <BackgroundSystem />
      
      <AnimatePresence>
        {showIntro && (
          <AIPresentation onComplete={handlePresentationComplete} />
        )}
      </AnimatePresence>

      <div className={!isInteractionReady ? 'pointer-events-none' : ''}>
        {isInteractionReady && (
          <VoiceAssistant 
            userName="Christian P. Moises" 
            autoStart={aiConsent} 
            onNavigate={scrollTo}
            onSetTheme={setTheme}
            onContact={() => setIsContactOpen(true)}
          />
        )}
      </div>
      
      <div 
        className={`grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] min-h-screen ${showIntro ? 'opacity-0' : 'opacity-100 transition-opacity duration-1000'} ${!isInteractionReady ? 'pointer-events-none' : ''}`}
      >
        
        {/* Left Side: Hero Area */}
        <section className={`relative flex flex-col justify-between p-8 lg:p-16 border-r border-brand-ink/5 bg-brand-paper/80 sm:bg-brand-paper/40 sm:backdrop-blur-3xl z-10 ${hasStartedIntro && !isInteractionReady ? 'animate-glitch-in' : ''} ${!hasStartedIntro ? 'opacity-0' : ''}`}>
          <nav className="flex justify-between items-center mb-24">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-muted flex items-center gap-2"
            >
              <span>Moises &copy; {currentYear}</span>
              <div className="w-1 h-1 bg-brand-accent rounded-full" />
            </motion.div>
            
            <div className="flex items-center gap-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-1 p-1 bg-brand-ink/5 rounded-full"
              >
                {themes.map((t) => (
                  <button
                    key={t.id}
                    id={`theme-btn-${t.id}`}
                    onMouseEnter={() => sounds.playNavigation(themes.indexOf(t))}
                    onClick={() => { sounds.playClick(); setTheme(t.id); }}
                    className={`p-2 rounded-full transition-all ${theme === t.id ? 'bg-brand-ink text-brand-paper shadow-lg' : 'hover:bg-brand-ink/10 text-brand-muted'}`}
                    title={t.label}
                  >
                    {t.icon}
                  </button>
                ))}
              </motion.div>

              <motion.ul 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="hidden md:flex gap-8"
              >
                <li><button onMouseEnter={() => sounds.playNavigation(0)} onClick={() => { sounds.playSlide(); scrollTo('work'); }} className="text-xs uppercase tracking-widest hover:text-brand-accent transition-colors font-bold">Work</button></li>
                <li><button onMouseEnter={() => sounds.playNavigation(1)} onClick={() => { sounds.playSlide(); scrollTo('films'); }} className="text-xs uppercase tracking-widest hover:text-brand-accent transition-colors font-bold">Films</button></li>
                <li><button onMouseEnter={() => sounds.playNavigation(2)} onClick={() => { sounds.playSlide(); scrollTo('creative'); }} className="text-xs uppercase tracking-widest hover:text-brand-accent transition-colors font-bold">Creative</button></li>
                <li><button onMouseEnter={() => sounds.playNavigation(3)} onClick={() => { sounds.playSlide(); scrollTo('about'); }} className="text-xs uppercase tracking-widest hover:text-brand-accent transition-colors font-bold">About</button></li>
                <li><button onMouseEnter={() => sounds.playNavigation(4)} onClick={() => { sounds.playPop(); setIsContactOpen(true); }} className="text-xs uppercase tracking-widest hover:text-brand-accent transition-colors font-bold">Contact</button></li>
              </motion.ul>
            </div>
          </nav>

          <div id="about" className="max-w-2xl">
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif text-[clamp(3.5rem,10vw,8rem)] leading-[0.85] tracking-tight mb-12 relative"
            >
              <span className="relative inline-block">
                Christian P. 
              </span>
              <br />
              <span className="italic font-light text-brand-accent hover:tracking-widest transition-all duration-700 cursor-default relative group">
                <span className="animate-color-shift inline-block">M</span>oises
                <motion.span 
                  className="absolute inset-0 text-white/20 -z-10 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:translate-y-1 transition-all"
                  aria-hidden="true"
                >
                  Moises
                </motion.span>
                <motion.span 
                  className="absolute inset-0 text-brand-accent/30 -z-10 opacity-0 group-hover:opacity-100 group-hover:-translate-x-1 group-hover:-translate-y-1 transition-all"
                  aria-hidden="true"
                >
                  Moises
                </motion.span>
              </span>
            </motion.h1>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 1 }}
              className="space-y-6"
            >
              <p className="text-lg lg:text-xl text-brand-muted max-w-md font-sans leading-relaxed">
                Award-winning Editor, Assistant Director & Programmer. A 2026 graduate of <span className="text-brand-ink font-medium">NORSU Bayawan City</span>, 
                bridging the gap between cinematic storytelling and technical innovation.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-y border-brand-ink/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent">
                     <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-brand-muted">Film Mastery</p>
                    <p className="text-sm font-medium italic">2026 Champion</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-brand-ink/5 flex items-center justify-center text-brand-ink">
                     <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-brand-muted">Technical Skill</p>
                    <p className="text-sm font-medium italic">Java & Django</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <footer id="contact" className="mt-24 lg:mt-0 pt-8 border-t border-brand-ink/5 flex flex-wrap gap-12 items-end justify-between">
            <div className="flex gap-6">
              {socialLinks.map((social, i) => (
                <motion.a 
                  key={social.label}
                  id={`social-${social.label.toLowerCase()}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  href={(social as any).comingSoon ? undefined : social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  onMouseEnter={() => sounds.playHover()}
                  onClick={(e) => {
                    if ((social as any).comingSoon) {
                      e.preventDefault();
                      showToast(`${social.label} coming soon!`);
                    }
                    sounds.playPop();
                  }}
                  className={`p-3 rounded-full border border-brand-ink/10 hover:bg-brand-ink hover:text-brand-paper transition-all group ${(social as any).comingSoon ? 'cursor-not-allowed opacity-50' : ''}`}
                  title={(social as any).comingSoon ? `${social.label} — Coming Soon` : social.label}
                >
                  {social.icon}
                </motion.a>
              ))}
            </div>

          </footer>
        </section>

        {/* Right Side: Showcase */}
        <section id="work" className={`bg-brand-paper/80 sm:bg-brand-paper/30 sm:backdrop-blur-2xl flex flex-col border-t lg:border-t-0 p-0 overflow-y-auto max-h-screen no-scrollbar relative z-10 ${hasStartedIntro && !isInteractionReady ? 'animate-glitch-in [animation-delay:0.8s]' : ''} ${!hasStartedIntro ? 'opacity-0' : ''}`}>
          <div className="absolute inset-0 bg-grid pointer-events-none" />
          
          {/* Featured Hero Image — Film Champion Portrait */}
          <motion.div 
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="aspect-[4/3] lg:aspect-auto lg:h-[50vh] bg-black relative overflow-hidden border-b border-brand-ink/5 group"
          >
            <img 
              src="/film-champion.jpg" 
              alt="Christian P. Moises — Film Festival Champion holding trophy and Best Cinematography certificate" 
              className="w-full h-full object-cover object-center transition-all duration-1000 ease-in-out brightness-90 group-hover:brightness-100 group-hover:scale-105"
            />
            {/* Gold vignette overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between">
              <div>
                <p className="text-[9px] uppercase tracking-[0.3em] text-brand-accent font-bold mb-1">Film Festival 2026</p>
                <div className="bg-brand-accent text-brand-ink px-4 py-2 text-[10px] uppercase font-bold tracking-[0.2em] shadow-xl inline-block">
                  🏆 Champion · Best Film
                </div>
              </div>
              <p className="text-white/50 text-[9px] uppercase tracking-widest font-mono hidden sm:block">Best Cinematography</p>
            </div>
          </motion.div>

          <div className="p-8 lg:p-12 flex-1 relative z-10">
            <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-muted mb-8">Selected Narrative</h2>
            <div className="space-y-6">

              {/* ── Card 1: Mobile Navigation Assistant ── */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                onMouseEnter={() => sounds.playNavigation(0)}
                onClick={() => { sounds.playClick(); setSelectedProject(projects[0] as any); }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer border border-brand-ink/10 hover:border-brand-accent/40 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-500/5 to-brand-accent/10 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 right-0 w-48 h-48 bg-brand-accent/10 rounded-full blur-[80px] group-hover:bg-brand-accent/25 transition-all duration-700" />
                <div className="relative z-10 p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-brand-ink/10 flex items-center justify-center text-brand-accent group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(197,160,89,0.3)] transition-all duration-500">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-brand-muted border border-brand-ink/10 rounded-full px-3 py-1 group-hover:border-brand-accent/40 group-hover:text-brand-accent transition-all">2026</span>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-brand-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                  </div>
                  <h3 className="text-2xl font-serif italic tracking-tight mb-2 group-hover:text-brand-accent transition-colors duration-300">Mobile Navigation Assistant</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted mb-5">Java / Python Django / AI</p>
                  <p className="text-sm text-brand-muted leading-relaxed mb-6 max-w-md">AI-powered mobile navigation with Java for Android and a Python Django backend integrated with large language models.</p>
                  <div className="flex flex-wrap gap-2">
                    {["Java", "Django", "AI / LLM", "Android"].map(t => (
                      <span key={t} className="text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-brand-ink/10 text-brand-muted group-hover:border-brand-accent/30 transition-colors">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* ── Card 2: THE LEGACY OF BLOOD ANCESTOR ── */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                onMouseEnter={() => sounds.playNavigation(1)}
                onClick={() => { sounds.playClick(); setSelectedProject(projects[1] as any); }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer bg-brand-ink text-brand-paper border border-brand-ink/10 hover:border-brand-accent/50 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 via-transparent to-red-900/10" />
                <div className="absolute bottom-0 left-0 w-56 h-56 bg-brand-accent/8 rounded-full blur-[100px] group-hover:bg-brand-accent/15 transition-all duration-700" />
                <div className="relative z-10 p-8">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-ink group-hover:scale-110 transition-all duration-500 shadow-[0_0_0px_rgba(197,160,89,0)] group-hover:shadow-[0_0_25px_rgba(197,160,89,0.4)]">
                        <Film className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-brand-paper/40 border border-brand-paper/10 rounded-full px-3 py-1">2026</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest bg-brand-accent text-brand-ink px-3 py-1 rounded-full">🏆 Champion</span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-brand-paper/30 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                  </div>
                  <h3 className="text-2xl font-serif italic tracking-tight mb-2 text-brand-paper group-hover:text-brand-accent transition-colors duration-300">THE LEGACY OF BLOOD ANCESTOR</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-paper/40 mb-5">Film / Editing</p>
                  <p className="text-sm text-brand-paper/50 leading-relaxed mb-6 max-w-md">Championship-winning short film at Film Festival 2026. Editor and assistant director — top prize among regional and national entries.</p>
                  <div className="flex flex-wrap gap-2">
                    {["Film Editing", "Direction", "Color Grading", "Sound Design"].map(t => (
                      <span key={t} className="text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-brand-paper/15 text-brand-paper/50">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* ── Card 3: Bayawan City NORSU Graduate ── */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                onMouseEnter={() => sounds.playNavigation(2)}
                onClick={() => { sounds.playClick(); setSelectedProject(projects[2] as any); }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer border border-brand-ink/10 hover:border-brand-accent/40 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 via-transparent to-brand-accent/3 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 left-1/2 w-40 h-40 bg-brand-accent/10 rounded-full blur-[60px] group-hover:bg-brand-accent/20 transition-all duration-700" />
                <div className="relative z-10 p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-ink group-hover:scale-110 transition-all duration-500">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-brand-muted border border-brand-ink/10 rounded-full px-3 py-1 group-hover:border-brand-accent/40 group-hover:text-brand-accent transition-all">2024</span>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-brand-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                  </div>
                  <h3 className="text-2xl font-serif italic tracking-tight mb-2 group-hover:text-brand-accent transition-colors duration-300">Bayawan City NORSU Graduate</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted mb-5">Academic</p>
                  <p className="text-sm text-brand-muted leading-relaxed mb-6 max-w-md">Bachelor's degree at Negros Oriental State University — Bayawan City Campus, graduating with honors in Information Technology.</p>
                  <div className="flex flex-wrap gap-2">
                    {["Information Technology", "Software Dev", "Research"].map(t => (
                      <span key={t} className="text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-brand-ink/10 text-brand-muted group-hover:border-brand-accent/30 transition-colors">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* ── Card 4: Digital Narrative Series ── */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                onMouseEnter={() => sounds.playNavigation(3)}
                onClick={() => { sounds.playClick(); setSelectedProject(projects[3] as any); }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer border border-brand-ink/10 hover:border-brand-accent/40 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 via-transparent to-brand-accent/3 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 right-0 w-44 h-44 bg-brand-accent/10 rounded-full blur-[70px] group-hover:bg-brand-accent/20 transition-all duration-700" />
                <div className="relative z-10 p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-ink group-hover:scale-110 transition-all duration-500">
                        <Clapperboard className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono text-brand-muted border border-brand-ink/10 rounded-full px-3 py-1 group-hover:border-brand-accent/40 group-hover:text-brand-accent transition-all">2024</span>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-brand-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                  </div>
                  <h3 className="text-2xl font-serif italic tracking-tight mb-2 group-hover:text-brand-accent transition-colors duration-300">Digital Narrative Series</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted mb-5">Assistant Direction</p>
                  <p className="text-sm text-brand-muted leading-relaxed mb-6 max-w-md">Multi-episode digital narrative series. On-set coordination and post-production workflow management across the full series.</p>
                  <div className="flex flex-wrap gap-2">
                    {["Direction", "Production", "Editing", "Storytelling"].map(t => (
                      <span key={t} className="text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-brand-ink/10 text-brand-muted group-hover:border-brand-accent/30 transition-colors">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* ── Card 5: Automated Attendance System ── */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                onMouseEnter={() => sounds.playNavigation(4)}
                onClick={() => { sounds.playClick(); setSelectedProject(projects[4] as any); }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer border border-brand-ink/10 hover:border-brand-accent/40 transition-all duration-500"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 via-transparent to-brand-accent/3 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 right-0 w-48 h-48 bg-brand-accent/10 rounded-full blur-[80px] group-hover:bg-brand-accent/25 transition-all duration-700" />
                <div className="relative z-10 p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-ink group-hover:scale-110 transition-all duration-500">
                        <QrCode className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-brand-muted border border-brand-ink/10 rounded-full px-3 py-1 group-hover:border-brand-accent/40 group-hover:text-brand-accent transition-all">2025</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest bg-brand-accent/10 text-brand-accent border border-brand-accent/20 px-3 py-1 rounded-full">🔗 Live System</span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-brand-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                  </div>
                  <h3 className="text-2xl font-serif italic tracking-tight mb-2 group-hover:text-brand-accent transition-colors duration-300">Automated Attendance System</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-muted mb-5">Django / Android / QR Code</p>
                  <p className="text-sm text-brand-muted leading-relaxed mb-6 max-w-md">QR-based attendance with auto-registration, name label printing, Android mobile scanner, and ngrok/cloudflared server tunneling for real-time dashboard access.</p>
                  <div className="flex flex-wrap gap-2">
                    {["QR Code", "Django", "Android", "ngrok", "Cloudflared", "Auto-Register"].map(t => (
                      <span key={t} className="text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-brand-ink/10 text-brand-muted group-hover:border-brand-accent/30 transition-colors">{t}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

            </div>

            <motion.button 
              id="view-all-work"
              whileHover={{ x: 5 }}
              onClick={() => { sounds.playGlitch(); showToast("Full project gallery launching soon — stay tuned! 🚀"); }}
              className="mt-12 group flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-brand-ink active:scale-95 transition-transform"
            >
              View all work 
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>

            {/* ── Film Works Video Gallery ── */}
            <div id="films" className="mt-24">
              <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-muted mb-1">Film Works</h2>
              <p className="text-xs text-brand-muted/60 mb-8">Championship-winning films — watch inline</p>

              {/* Tab Switcher */}
              <div className="flex gap-2 mb-5">
                <button
                  id="film-tab-trailer"
                  onClick={() => { sounds.playClick(); setActiveFilmTab('trailer'); }}
                  className={`px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    activeFilmTab === 'trailer'
                      ? 'bg-brand-accent text-brand-ink shadow-lg'
                      : 'border border-brand-ink/10 text-brand-muted hover:border-brand-accent/40 hover:text-brand-ink'
                  }`}
                >
                  🎬 Trailer
                </button>
                <button
                  id="film-tab-final"
                  onClick={() => { sounds.playClick(); setActiveFilmTab('final'); }}
                  className={`px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    activeFilmTab === 'final'
                      ? 'bg-brand-accent text-brand-ink shadow-lg'
                      : 'border border-brand-ink/10 text-brand-muted hover:border-brand-accent/40 hover:text-brand-ink'
                  }`}
                >
                  🏆 Championship Film
                </button>
              </div>

              {/* Video Player */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFilmTab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                  className="relative rounded-2xl overflow-hidden border border-brand-accent/20 shadow-2xl group"
                  style={{ aspectRatio: '16/9' }}
                >
                  {/* Glow overlay */}
                  <div className="absolute inset-0 rounded-2xl ring-1 ring-brand-accent/20 z-10 pointer-events-none" />
                  <motion.div
                    animate={{ opacity: [0.05, 0.15, 0.05] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-br from-brand-accent/10 to-transparent z-10 pointer-events-none"
                  />

                  <iframe
                    src={
                      activeFilmTab === 'trailer'
                        ? 'https://drive.google.com/file/d/1dDPeORhmqXaYK_3d1YyVQ-zlfOebtxw8/preview'
                        : 'https://drive.google.com/file/d/1Ta4KeR3x2R9j8_zUWKNlVMREHUmIQeZv/preview'
                    }
                    className="w-full h-full"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                    title={
                      activeFilmTab === 'trailer'
                        ? 'The Legacy of Blood Ancestor — Official Trailer'
                        : 'The Legacy of Blood Ancestor — Film Festival 2026 Champion'
                    }
                  />

                  {/* Bottom label overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent z-20 pointer-events-none">
                    <p className="text-[9px] uppercase tracking-[0.25em] text-brand-accent font-bold mb-0.5">
                      {activeFilmTab === 'trailer' ? 'Official Trailer' : 'Film Festival 2026 — Champion'}
                    </p>
                    <p className="text-white font-bold text-sm uppercase tracking-widest drop-shadow-lg">
                      {activeFilmTab === 'trailer' ? 'The Legacy of Blood Ancestor' : '🏆 Best Film · Best Editor · Champion'}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Film tags */}
              <div className="mt-4 flex flex-wrap gap-2">
                {['Film Festival 2026', '🏆 Champion', 'Best Film', 'Best Editor', 'Color Grading', 'Sound Design'].map(tag => (
                  <span key={tag} className="text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-brand-accent/20 text-brand-muted">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* ── Creative Portfolio Gallery ── */}
            <div id="creative" className="mt-24">
              <div className="flex items-center gap-3 mb-1">
                <Palette className="w-4 h-4 text-brand-accent" />
                <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-muted">Creative Portfolio</h2>
              </div>
              <p className="text-xs text-brand-muted/60 mb-8">Designs, motion graphics & system concepts — click to view</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {creativeWorks.map((item, i) => (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.08 }}
                      onMouseEnter={() => sounds.playNavigation(i)}
                      onClick={() => { sounds.playClick(); setSelectedGalleryItem(item); }}
                      className="group relative rounded-2xl overflow-hidden cursor-pointer border border-brand-ink/10 hover:border-brand-accent/40 transition-all duration-500"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 via-transparent to-brand-accent/3 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-[60px] group-hover:bg-brand-accent/20 transition-all duration-700" />

                      {/* Thumbnail */}
                      <div className="relative w-full aspect-video overflow-hidden">
                        <img
                          src={`https://lh3.googleusercontent.com/d/${item.driveId}=s800`}
                          alt={item.title}
                          className="w-full h-full object-cover brightness-90 group-hover:brightness-100 group-hover:scale-105 transition-all duration-700"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                        {/* Type badge */}
                        <div className="absolute top-3 right-3 z-10">
                          <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/90 border border-white/10">
                            {item.type === 'video' ? <Play className="w-3 h-3" /> : <Image className="w-3 h-3" />}
                            {item.type === 'video' ? 'Video' : 'Image'}
                          </span>
                        </div>

                        {/* Bottom label */}
                        <div className="absolute bottom-3 left-3 right-3 z-10">
                          <p className="text-[9px] uppercase tracking-[0.2em] font-bold text-brand-accent mb-0.5">{item.category}</p>
                          <h3 className="text-white font-bold text-sm tracking-wide drop-shadow-lg">{item.title}</h3>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="relative z-10 p-5">
                        <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">{item.description}</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>

            {/* Awards Gallery Section */}
            <div id="awards" className="mt-24">
              <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-muted mb-8">Honors & Awards</h2>

              {/* Awards Display Photo */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="relative rounded-2xl overflow-hidden mb-8 group cursor-pointer"
                style={{ aspectRatio: '16/9' }}
              >
                <img
                  src="/awards-display.jpg"
                  alt="All trophies and certificates from Film Festival 2026 displayed on steps"
                  className="w-full h-full object-cover object-center brightness-90 group-hover:brightness-100 group-hover:scale-105 transition-all duration-700 ease-in-out"
                />
                {/* Gold gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-brand-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-5 left-5">
                  <p className="text-[9px] uppercase tracking-[0.25em] text-brand-accent font-bold mb-1">Film Festival 2026</p>
                  <p className="text-white font-bold text-sm uppercase tracking-widest">4 Trophies · Multiple Certificates</p>
                </div>
                <div className="absolute top-4 right-4 bg-brand-accent text-brand-ink text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                  Champion
                </div>
              </motion.div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {awards.map((award, i) => (
                    <motion.div 
                      key={award.title}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      onMouseEnter={() => sounds.playPop()}
                      whileHover={{ 
                        y: -10, 
                        boxShadow: "0 20px 50px rgba(197, 160, 89, 0.3)",
                        borderColor: "rgba(197, 160, 89, 0.4)"
                      }}
                      className="relative bg-white/10 sm:bg-white/5 rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between group overflow-hidden border border-white/10 sm:backdrop-blur-3xl shadow-2xl transition-all duration-500 min-h-[200px]"
                    >
                      <motion.div 
                        animate={{ opacity: [0.1, 0.3, 0.1] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="absolute inset-0 bg-brand-accent/5 -z-10 group-hover:bg-brand-accent/10 transition-colors" 
                      />
                      <div className="w-14 h-14 rounded-2xl border border-brand-accent/20 bg-brand-accent/5 flex items-center justify-center text-brand-accent group-hover:bg-brand-accent group-hover:text-brand-ink group-hover:scale-110 transition-all duration-500 shadow-[0_0_30px_rgba(197,160,89,0)] group-hover:shadow-[0_0_30px_rgba(197,160,89,0.5)]">
                      {award.icon}
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-brand-ink mb-1 break-words">{award.title}</h4>
                      <p className="text-[10px] text-brand-muted">{award.event}</p>
                    </div>
                    {/* Decorative pattern */}
                    <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-brand-accent/5 rounded-full blur-xl group-hover:bg-brand-accent/20 transition-colors" />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Mobile Assistant Highlight */}
            <div className="mt-24 p-8 lg:p-12 bg-brand-ink text-brand-paper rounded-[2rem] overflow-hidden relative group">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                   <Smartphone className="w-5 h-5 text-brand-accent" />
                   <span className="text-[10px] font-bold uppercase tracking-[0.3em]">AI R&D Project</span>
                </div>
                <h3 className="text-3xl font-serif italic mb-4">Mobile Navigation AI</h3>
                <p className="text-brand-paper/60 text-sm max-w-sm mb-8 leading-relaxed">
                  A sophisticated navigation assistant built with Java for Android and a Python Django backend integrated with Gemini for intelligent route analysis.
                </p>
                <div className="flex gap-4">
                  <div className="px-3 py-1 rounded-full border border-brand-paper/20 text-[9px] uppercase tracking-wider">Java Native</div>
                  <div className="px-3 py-1 rounded-full border border-brand-paper/20 text-[9px] uppercase tracking-wider">Django</div>
                  <div className="px-3 py-1 rounded-full border border-brand-paper/20 text-[9px] uppercase tracking-wider">LLM</div>
                </div>
              </div>
              
              {/* Background graphic */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-[100px] group-hover:bg-brand-accent/20 transition-all duration-1000" />
            </div>
          </div>
        </section>

      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12 contact-overlay sm:backdrop-blur-md"
          >
            <motion.button 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={() => { sounds.playFade(); setIsContactOpen(false); }}
              className="absolute top-8 right-8 text-brand-paper hover:text-brand-accent p-2"
            >
              <Sparkles className="w-8 h-8 rotate-45" />
            </motion.button>

            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="max-w-4xl w-full p-8 sm:p-12 rounded-[3rem] contact-card sm:backdrop-blur-xl border border-white/10"
            >
              <h2 className="font-serif text-5xl md:text-8xl mb-12 italic tracking-tighter">Let's build <br /> something great.</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-paper/40 mb-2 font-sans">Contact Details</p>
                    <a href="mailto:moiseschr22@gmail.com" className="text-xl sm:text-2xl md:text-4xl font-serif hover:text-brand-accent transition-colors block break-all">moiseschr22@gmail.com</a>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-paper/40 mb-2 font-sans">Based In</p>
                    <p className="text-2xl md:text-4xl font-serif">Bayawan City, PH</p>
                  </div>
                </div>

                <div className="flex flex-col justify-end gap-6 border-t md:border-t-0 md:border-l border-brand-paper/10 pt-12 md:pt-0 md:pl-12">
                   {socialLinks.map((social) => (
                     <a key={social.label} href={social.href} className="flex items-center justify-between group">
                       <span className="text-sm uppercase tracking-widest font-bold group-hover:text-brand-accent transition-colors">{social.label}</span>
                       <ArrowUpRight className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                     </a>
                   ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { sounds.playFade(); setSelectedProject(null); }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12 contact-overlay sm:backdrop-blur-md"
          >
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.97 }}
              onClick={e => e.stopPropagation()}
              className="max-w-2xl w-full p-8 sm:p-12 rounded-[3rem] contact-card border border-white/10 relative"
            >
              <button
                onClick={() => { sounds.playFade(); setSelectedProject(null); }}
                className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors p-2"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <span className="text-[10px] font-mono text-brand-accent border border-brand-accent/30 rounded px-2 py-1">{selectedProject.year}</span>
                <span className="text-[10px] uppercase tracking-widest text-white/50">{selectedProject.category}</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-5xl italic tracking-tight text-white mb-4 leading-tight">
                {selectedProject.title}
              </h2>

              {/* Video embed — only shown when project has a videoId */}
              {(selectedProject as any).videoId && (
                <div className="mb-6 rounded-xl overflow-hidden border border-white/10" style={{ aspectRatio: '16/9' }}>
                  <iframe
                    src={`https://drive.google.com/file/d/${(selectedProject as any).videoId}/preview`}
                    className="w-full h-full"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                    title={`${selectedProject.title} — Demo`}
                  />
                </div>
              )}

              <p className="text-white/70 text-sm sm:text-base leading-relaxed mb-8">
                {(selectedProject as any).description}
              </p>

              <div className="flex flex-wrap gap-2 mb-10">
                {(selectedProject as any).tech?.map((t: string) => (
                  <span key={t} className="text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full border border-white/15 text-white/60">
                    {t}
                  </span>
                ))}
              </div>

              {(selectedProject as any).link ? (
                <a
                  href={(selectedProject as any).link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sounds.playPop()}
                  className="inline-flex items-center gap-2 bg-brand-accent text-brand-ink font-bold text-xs uppercase tracking-widest px-6 py-3 rounded-full hover:opacity-90 transition-opacity"
                >
                  View Project <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <span className="text-white/40 text-xs uppercase tracking-widest">
                  No external link available
                </span>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Creative Gallery Lightbox Modal */}
      <AnimatePresence>
        {selectedGalleryItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => { sounds.playFade(); setSelectedGalleryItem(null); }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 contact-overlay sm:backdrop-blur-md"
          >
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.97 }}
              onClick={e => e.stopPropagation()}
              className="max-w-4xl w-full rounded-[2rem] overflow-hidden contact-card border border-white/10 relative"
            >
              <button
                onClick={() => { sounds.playFade(); setSelectedGalleryItem(null); }}
                className="absolute top-4 right-4 z-30 text-white/40 hover:text-white transition-colors p-2 bg-black/30 rounded-full backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Embed */}
              <div className="relative w-full" style={{ aspectRatio: selectedGalleryItem.type === 'video' ? '16/9' : '4/3' }}>
                <iframe
                  src={`https://drive.google.com/file/d/${selectedGalleryItem.driveId}/preview`}
                  className="w-full h-full"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  title={selectedGalleryItem.title}
                />
              </div>

              {/* Info bar */}
              <div className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-brand-accent/30 text-brand-accent">
                    {selectedGalleryItem.type === 'video' ? <Play className="w-3 h-3" /> : <Image className="w-3 h-3" />}
                    {selectedGalleryItem.type}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-brand-paper/40">{selectedGalleryItem.category}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl italic tracking-tight text-brand-paper">{selectedGalleryItem.title}</h2>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] px-6 py-4 bg-brand-ink text-brand-paper rounded-2xl shadow-2xl border border-brand-accent/30 text-sm font-medium flex items-center gap-3 max-w-sm"
          >
            <ExternalLink className="w-4 h-4 text-brand-accent flex-shrink-0" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
