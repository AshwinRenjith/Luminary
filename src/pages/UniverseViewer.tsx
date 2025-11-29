import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUniverseStore } from '../store/useUniverseStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Scene } from '../components/Scene';
import { Constellation } from '../components/Constellation';
import { CONSTELLATION_TEMPLATES } from '../lib/constellations';
import { ChevronRight, Star, Sparkles, Volume2 } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { THEMES } from '../lib/themes';
import { fetchSharedUniverse } from '../lib/share';

// --- Components ---

function GateView({
  onEnter,
  universeName,
  recipientName,
  themeName,
}: {
  onEnter: () => void;
  universeName: string;
  recipientName: string;
  themeName: string;
}) {
  const { theme } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];
  const initials = recipientName
    ? recipientName
        .split(' ')
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join('')
    : '✦';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black text-white"
    >
      <div className={`absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center opacity-30 ${currentTheme.bgClass}`} />
      <div className="relative z-10 text-center space-y-8 p-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-4 text-left"
        >
          <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-xs tracking-[0.3em] uppercase">
            {initials}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.5em] text-white/60">For</p>
            <p className={`text-xl font-['Cormorant_Garamond'] ${currentTheme.textHead}`}>
              {recipientName || 'Someone special'}
            </p>
          </div>
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          <p className={`tracking-[0.3em] text-sm uppercase mb-4 font-['Montserrat'] ${currentTheme.textBody}`}>A Gift For You</p>
          <h1 className={`text-5xl md:text-7xl font-['Cormorant_Garamond'] ${currentTheme.textHead}`}>
            {universeName || "Untitled Universe"}
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-xs uppercase tracking-[0.5em] text-white/60"
        >
          Theme · {themeName}
        </motion.div>

        <motion.button
          onClick={onEnter}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ delay: 1.5 }}
          className={`group relative px-8 py-4 backdrop-blur-md rounded-full overflow-hidden cursor-pointer ${currentTheme.glass}`}
        >
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          <span className={`relative flex items-center gap-3 font-medium tracking-widest font-['Montserrat'] ${currentTheme.textHead}`}>
            ENTER UNIVERSE
            <ChevronRight className="w-4 h-4" />
          </span>
        </motion.button>

        <p className="text-[10px] uppercase tracking-[0.6em] text-white/50">
          Sound on · best experienced fullscreen
        </p>
      </div>
    </motion.div>
  );
}

function MemoryOverlay({
  memory,
  onClose,
  isLast,
  onNext,
  index,
  total,
}: {
  memory: any;
  onClose: () => void;
  isLast: boolean;
  onNext: () => void;
  index: number;
  total: number;
}) {
  const { theme } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];
  const readableIndex = index >= 0 ? index + 1 : total;
  
  if (!memory) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <div className={`w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl ${currentTheme.glass}`}>
        <div className="flex items-center justify-between px-8 pt-6 text-[10px] uppercase tracking-[0.5em] text-white/60">
          <span>Star {String(readableIndex).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <span>Hold to feel longer</span>
        </div>
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image Side */}
          <div className="relative aspect-square md:aspect-auto h-64 md:h-auto bg-black/20">
            {memory.mediaUrl ? (
              <img src={memory.mediaUrl} alt="Memory" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${currentTheme.textBody}`}>
                <Star className="w-12 h-12 opacity-50" />
              </div>
            )}
          </div>

          {/* Content Side */}
          <div className="p-8 flex flex-col justify-center space-y-6">
            <div>
              <h3 className={`text-xs font-bold tracking-widest uppercase mb-2 opacity-70 ${currentTheme.textHead} font-['Montserrat']`}>Memory Unlocked</h3>
              {memory.title && (
                <p className={`text-sm uppercase tracking-[0.4em] mb-2 ${currentTheme.textMuted}`}>{memory.title}</p>
              )}
              <p className={`text-lg leading-relaxed font-['Cormorant_Garamond'] ${currentTheme.textBody}`}>
                &ldquo;{memory.description}&rdquo;
              </p>
            </div>

            <div className="pt-4">
              <button
                onClick={() => {
                  onClose();
                  onNext();
                }}
                className={`w-full py-3 font-medium tracking-wide rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer bg-white/10 hover:bg-white/20 ${currentTheme.textHead} font-['Montserrat']`}
              >
                {isLast ? "Reveal Finale" : "Continue Orbit"}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function FinaleOverlay({ message, recipientName, onReply }: { message: string; recipientName: string; onReply: () => void }) {
  const { theme } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 text-white p-8 text-center"
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="max-w-3xl space-y-8"
      >
        <Sparkles className={`w-16 h-16 mx-auto animate-pulse ${currentTheme.textHead}`} />
        <h2 className={`text-4xl md:text-6xl font-serif leading-tight ${currentTheme.textHead}`}>
          {message}
        </h2>
        <p className={`tracking-widest text-xs uppercase mt-12 ${currentTheme.textBody}`}>
          {recipientName ? `${recipientName}, this keepsake now belongs to you.` : 'The universe is now yours to keep.'}
        </p>
        <button
          onClick={onReply}
          className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/20 px-8 py-3 tracking-[0.4em] uppercase text-xs text-white/70 hover:text-white"
        >
          Write back
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>
    </motion.div>
  );
}

// --- Main Page ---

export function UniverseViewer() {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    title: universeName, 
    recipientName,
    templateId, 
    memories, 
    theme, 
    finalMessage,
    voyagerProgress,
    setVoyagerProgress,
    isVoyagerActive,
    setVoyagerActive: setIsVoyagerActive,
    activeStarId,
    setActiveStarId,
    hydrateUniverse
  } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];

  const [hasEntered, setHasEntered] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [shareLoading, setShareLoading] = useState(Boolean(params.id));
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareRetryToken, setShareRetryToken] = useState(0);
  const handleReply = () => navigate('/create');

  useEffect(() => {
    if (!params.id) {
      setShareLoading(false);
      setShareError(null);
      return;
    }
    let cancelled = false;
    setShareLoading(true);
    setShareError(null);
    fetchSharedUniverse(params.id)
      .then((record) => {
        if (cancelled) return;
        hydrateUniverse(record.data);
        setHasEntered(false);
        setIsVoyagerActive(false);
        setVoyagerProgress(0);
        setActiveStarId(null);
        setShareLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : 'Failed to load universe';
        setShareError(message);
        setShareLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id, shareRetryToken, hydrateUniverse, setVoyagerProgress, setIsVoyagerActive, setActiveStarId]);
  
  // Get current template (default to trinity if null)
  const selectedShape = templateId || 'trinity';
  const template = CONSTELLATION_TEMPLATES.find(t => t.id === selectedShape) || CONSTELLATION_TEMPLATES[0];
  const totalStars = template.stars.length;
  const handleShareReload = () => setShareRetryToken((token) => token + 1);

  // Handle entering the universe
  const handleEnter = () => {
    setHasEntered(true);
    setIsVoyagerActive(true);
    setVoyagerProgress(0); // Start at the beginning
  };

  // Handle star interaction
  useEffect(() => {
    if (activeStarId && isVoyagerActive) {
      // Check if the clicked star is the current one or a previously unlocked one
      const starIndex = template.stars.findIndex(s => s.id === activeStarId);
      
      if (starIndex !== -1) {
        // If it's the next star (current progress) or an unlocked star
        if (starIndex <= voyagerProgress) {
           setShowMemory(true);
        }
      }
    }
  }, [activeStarId, isVoyagerActive, voyagerProgress, template.stars]);

  // Handle moving to next step
  const handleNext = () => {
    const starIndex = template.stars.findIndex(s => s.id === activeStarId);
    
    // Only advance progress if we just viewed the *current* step's memory
    if (starIndex === voyagerProgress) {
      setVoyagerProgress(voyagerProgress + 1);
    }
    
    setActiveStarId(null); // Deselect star
    setShowMemory(false);
  };

  const currentMemory = memories.find(m => m.id === activeStarId);
  const currentStarIndex = template.stars.findIndex((s) => s.id === activeStarId);
  const isFinale = voyagerProgress >= totalStars;

  return (
    <PageTransition className="relative w-full h-screen bg-black overflow-hidden font-sans">
      
      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <Scene>
          <Constellation template={template} />
        </Scene>
      </div>

      {shareLoading && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 text-white space-y-4">
          <div className="w-10 h-10 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <p className="tracking-[0.3em] text-xs uppercase">Loading universe...</p>
        </div>
      )}

      {!shareLoading && shareError && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 text-center space-y-4 px-6">
          <p className="text-lg font-['Cormorant_Garamond'] text-white">{shareError}</p>
          <button
            onClick={handleShareReload}
            className="px-6 py-3 rounded-full border border-white/20 text-white/80 hover:text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Gate (Intro) */}
      <AnimatePresence>
        {!hasEntered && (
          <GateView 
            onEnter={handleEnter} 
            universeName={universeName} 
            recipientName={recipientName} 
            themeName={currentTheme.label}
          />
        )}
      </AnimatePresence>

      {/* HUD (Heads Up Display) */}
      {hasEntered && !isFinale && (
        <div className="absolute top-0 left-0 w-full px-6 md:px-12 py-8 flex flex-wrap justify-between gap-6 z-10 pointer-events-none">
          <div className="pointer-events-auto rounded-[32px] border border-white/15 bg-white/5 backdrop-blur-xl px-8 py-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)] max-w-md">
            <p className="text-[10px] uppercase tracking-[0.5em] text-white/60">Voyage</p>
            <h2 className={`text-3xl font-['Cormorant_Garamond'] ${currentTheme.textHead}`}>{universeName}</h2>
            <p className={`text-sm mt-1 ${currentTheme.textBody}`}>
              {recipientName ? `Crafted for ${recipientName}` : 'A private keepsake'}
            </p>
            <div className="flex gap-2 mt-4">
              {template.stars.map((_, i) => (
                <span
                  key={`progress-${i}`}
                  className={`timeline-dot flex-1 ${i < voyagerProgress ? 'bg-white' : i === voyagerProgress ? 'bg-white/70' : 'bg-white/20'}`}
                />
              ))}
            </div>
          </div>

          <div className="pointer-events-auto flex flex-wrap gap-4 items-center">
            <div className="rounded-full border border-white/20 px-6 py-3 text-[10px] uppercase tracking-[0.5em] text-white/70">
              {currentTheme.label}
            </div>
            <button className={`p-3 rounded-full border border-white/15 bg-white/5 transition-colors text-white/70 hover:text-white`}>
              <Volume2 className="w-4 h-4" />
            </button>
            <div className={`rounded-full border border-white/15 px-6 py-3 text-xs uppercase tracking-[0.4em] text-white/70`}>
              {voyagerProgress === totalStars ? 'Journey complete' : 'Follow the glowing star'}
            </div>
          </div>
        </div>
      )}

      {/* Guided timeline */}
      {hasEntered && !isFinale && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 text-center pointer-events-none">
          <p className="text-[10px] uppercase tracking-[0.5em] text-white/60">
            Chapter {String(Math.min(voyagerProgress + 1, totalStars)).padStart(2, '0')} of {String(totalStars).padStart(2, '0')}
          </p>
          <div className="flex gap-2 mt-4 w-[320px] md:w-[420px] mx-auto">
            {template.stars.map((_, index) => (
              <span
                key={`orbit-${index}`}
                className={`timeline-dot flex-1 ${index < voyagerProgress ? 'bg-white' : index === voyagerProgress ? 'bg-white/80' : 'bg-white/20'}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Memory Overlay */}
      <AnimatePresence>
        {showMemory && currentMemory && (
          <MemoryOverlay 
            memory={currentMemory} 
            onClose={() => setShowMemory(false)} 
            isLast={voyagerProgress === totalStars - 1}
            onNext={handleNext}
            index={currentStarIndex}
            total={totalStars}
          />
        )}
      </AnimatePresence>

      {/* Finale */}
      <AnimatePresence>
        {isFinale && hasEntered && (
          <FinaleOverlay message={finalMessage} recipientName={recipientName} onReply={handleReply} />
        )}
      </AnimatePresence>

    </PageTransition>
  );
}
