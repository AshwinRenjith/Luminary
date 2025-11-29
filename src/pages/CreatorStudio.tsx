import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Scene } from '../components/Scene';
import { GlassInput } from '../components/ui/GlassInput';
import { useUniverseStore } from '../store/useUniverseStore';
import { CONSTELLATION_TEMPLATES } from '../lib/constellations';
import { MUSIC_LIBRARY } from '../lib/music';
import { Constellation } from '../components/Constellation';
import { PageTransition } from '../components/PageTransition';
import { ChevronLeft, Star, Upload, X, Music, Palette, Share2, Copy, Check } from 'lucide-react';
import { THEMES } from '../lib/themes';
import { uploadUniverseSnapshot } from '../lib/share';

type StudioStep = 'name' | 'casting' | 'atmosphere' | 'finale' | 'share';

const STEP_COPY: Record<StudioStep, { eyebrow: string; title: string; description: string }> = {
  name: {
    eyebrow: 'Dedication',
    title: 'Name her universe',
    description: 'Begin with her name or a private title so every panel already feels written for her.',
  },
  casting: {
    eyebrow: 'Story constellation',
    title: 'Cast your stars',
    description: 'Select the constellation size and pour memories into each glowing point.',
  },
  atmosphere: {
    eyebrow: 'Moodcraft',
    title: 'Curate the atmosphere',
    description: 'Pair the right soundtrack and palette so the journey matches her taste.',
  },
  finale: {
    eyebrow: 'Final seal',
    title: 'Write the closing vow',
    description: 'Leave a final message that appears once she unlocks every star.',
  },
  share: {
    eyebrow: 'Send-off',
    title: 'Deliver the keepsake',
    description: 'We encode the entire universe and return a single private link to share.',
  },
};

const STEP_ORDER: StudioStep[] = ['name', 'casting', 'atmosphere', 'finale', 'share'];

export function CreatorStudio() {
  const navigate = useNavigate();
  const [step, setStep] = useState<StudioStep>('name');
  const { 
    recipientName,
    title,
    setRecipientName, 
    templateId, 
    setTemplateId,
    activeStarId,
    setActiveStarId,
    memories,
    addMemory,
    updateMemory,
    setMusicTrack,
    musicTrack,
    setTheme,
    theme,
    finalMessage,
    setFinalMessage,
    resetVoyager,
    getSnapshot
  } = useUniverseStore();
  const currentTheme = THEMES[theme] || THEMES['midnight'];
  const stepMeta = STEP_COPY[step];
  const stepIndex = STEP_ORDER.indexOf(step);
  const [inputValue, setInputValue] = useState('');
  const [copied, setCopied] = useState(false);
  type ShareStatus = 'idle' | 'uploading' | 'ready' | 'error';
  const [shareState, setShareState] = useState<{ status: ShareStatus; id?: string; error?: string }>({ status: 'idle' });

  // Ensure we are not in Voyager mode when entering Creator Studio
  useEffect(() => {
    resetVoyager();
  }, [resetVoyager]);
  
  // Memory Editor State
  const [memoryTitle, setMemoryTitle] = useState('');
  const [memoryBody, setMemoryBody] = useState('');
  const [memoryImage, setMemoryImage] = useState<string | null>(null);

  const shareSignature = useMemo(
    () =>
      JSON.stringify({
        recipientName,
        title,
        theme,
        musicTrack,
        templateId,
        memories,
        finalMessage,
      }),
    [recipientName, title, theme, musicTrack, templateId, memories, finalMessage]
  );

  useEffect(() => {
    setShareState({ status: 'idle' });
  }, [shareSignature]);

  useEffect(() => {
    if (step !== 'share') return;
    if (shareState.status !== 'idle') return;
    const snapshot = getSnapshot();
    if (!snapshot.templateId) return;
    setShareState({ status: 'uploading' });
    uploadUniverseSnapshot(snapshot)
      .then((id) => setShareState({ status: 'ready', id }))
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Failed to share universe';
        setShareState({ status: 'error', error: message });
      });
  }, [step, shareState.status, getSnapshot]);

  // Load existing memory when activeStarId changes
  useEffect(() => {
    if (activeStarId) {
      const existingMemory = memories.find(m => m.id === activeStarId);
      if (existingMemory) {
        setMemoryTitle(existingMemory.title);
        setMemoryBody(existingMemory.description);
        setMemoryImage(existingMemory.mediaUrl || null);
      } else {
        setMemoryTitle('');
        setMemoryBody('');
        setMemoryImage(null);
      }
    }
  }, [activeStarId, memories]);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setRecipientName(inputValue);
      setStep('casting');
    }
  };

  const handleSaveMemory = () => {
    if (!activeStarId || !templateId) return;
    
    const selectedTemplate = CONSTELLATION_TEMPLATES.find(t => t.id === templateId);
    const star = selectedTemplate?.stars.find(s => s.id === activeStarId);
    
    if (!star) return;

    const memoryData = {
      id: activeStarId,
      position: star.position,
      title: memoryTitle,
      description: memoryBody,
      mediaUrl: memoryImage || undefined,
      mediaType: 'image' as const,
    };

    const existingMemory = memories.find(m => m.id === activeStarId);
    if (existingMemory) {
      updateMemory(activeStarId, memoryData);
    } else {
      addMemory(memoryData);
    }
    
    setActiveStarId(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMemoryImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedTemplate = CONSTELLATION_TEMPLATES.find(t => t.id === templateId);

  // Calculate if we should dim the background for better UI readability
  // We don't dim for 'atmosphere' so the user can see the theme changes live
  const shouldDimBackground = step === 'finale' || step === 'share';
  const shareUrl = shareState.id && typeof window !== 'undefined'
    ? `${window.location.origin}/universe/${shareState.id}`
    : '';
  const shareReady = shareState.status === 'ready' && Boolean(shareUrl);
  const shareErrorMessage = shareState.status === 'error' ? shareState.error ?? 'Failed to share' : null;
  const isUploadingShare = shareState.status === 'uploading';
  const handleRetryShareUpload = () => setShareState({ status: 'idle' });

  const handleCopyLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <PageTransition className="w-full h-screen relative overflow-hidden bg-deep-void">
      <div className={`absolute inset-0 transition-all duration-1000 ${shouldDimBackground ? 'opacity-30 blur-sm scale-110' : 'opacity-100 blur-0 scale-100'}`}>
        <Scene>
          {selectedTemplate && <Constellation template={selectedTemplate} />}
        </Scene>
      </div>
      
      <div className="absolute inset-0 z-10 flex flex-col pointer-events-none space-y-4">
        {/* Header / Navigation */}
        <div className="px-6 md:px-12 pt-8 flex justify-between items-start">
          <div>
            {step !== 'name' && (
              <button 
                onClick={() => {
                  if (templateId) {
                    setTemplateId(null as any); // Reset template
                    setActiveStarId(null);
                  } else {
                    setStep('name');
                  }
                }}
                className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2 text-sm tracking-[0.3em] uppercase transition-colors ${currentTheme.textBody} hover:${currentTheme.textHead}`}
              >
                <ChevronLeft size={18} />
                Return
              </button>
            )}
          </div>

          <div className="text-right">
            <p className={`text-[10px] uppercase tracking-[0.5em] ${currentTheme.textMuted}`}>Recipient</p>
            <p className={`text-lg font-[var(--font-display)] ${currentTheme.textHead}`}>
              {recipientName || 'Awaiting name'}
            </p>
          </div>
        </div>

        <div className="ritual-shell space-y-3">
          <p className={`text-[10px] uppercase tracking-[0.6em] ${currentTheme.textMuted}`}>{stepMeta.eyebrow}</p>
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-3xl">
              <h2 className={`text-3xl md:text-5xl font-[var(--font-display)] ${currentTheme.textHead}`}>{stepMeta.title}</h2>
              <p className={`mt-2 text-sm md:text-base leading-relaxed ${currentTheme.textBody}`}>{stepMeta.description}</p>
            </div>
            <div className="min-w-[220px]">
              <div className="flex items-center gap-2">
                {STEP_ORDER.map((label, index) => (
                  <span
                    key={label}
                    className={`timeline-dot flex-1 ${index <= stepIndex ? 'bg-white shadow-[0_0_20px_rgba(255,255,255,0.35)]' : 'bg-white/15'}`}
                  />
                ))}
              </div>
              <p className={`mt-2 text-xs uppercase tracking-[0.4em] text-right ${currentTheme.textMuted}`}>
                {String(stepIndex + 1).padStart(2, '0')} / {STEP_ORDER.length}
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {step === 'name' && (
              <motion.div
                key="step-name"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="pointer-events-auto text-center"
              >
                <h2 className={`text-3xl font-['Cormorant_Garamond'] font-light mb-8 tracking-widest uppercase ${currentTheme.textBody}`}>
                  Who is your universe for?
                </h2>
                <form onSubmit={handleNameSubmit}>
                  <GlassInput
                    autoFocus
                    placeholder="Type a name..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className={`${currentTheme.textHead} border-b-2 ${currentTheme.glass.split(' ')[1]}`}
                  />
                </form>
              </motion.div>
            )}

            {step === 'casting' && !templateId && (
              <motion.div
                key="step-casting-select"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="pointer-events-auto text-center max-w-4xl w-full px-4"
              >
                <h1 className={`text-5xl font-['Cormorant_Garamond'] mb-2 ${currentTheme.textHead}`}>
                  Choose their Constellation
                </h1>
                <p className={`mb-12 font-['Montserrat'] font-light tracking-wide ${currentTheme.textBody}`}>
                  How many memories do you want to share?
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {CONSTELLATION_TEMPLATES.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setTemplateId(template.id)}
                      className={`p-6 transition-all duration-300 group text-left relative overflow-hidden backdrop-blur-md rounded-2xl ${currentTheme.glass} hover:bg-white/10`}
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Star size={48} className={currentTheme.textHead} />
                      </div>
                      <h3 className={`text-2xl font-['Cormorant_Garamond'] mb-2 ${currentTheme.textHead}`}>{template.name}</h3>
                      <p className={`text-sm mb-4 font-['Montserrat'] ${currentTheme.textBody}`}>{template.description}</p>
                      <div className={`text-xs uppercase tracking-widest border-t pt-4 font-['Montserrat'] ${currentTheme.textBody} border-white/10`}>
                        {template.stars.length} Stars
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 'casting' && templateId && (
              <motion.div
                key="step-casting-editor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pointer-events-auto absolute bottom-12 left-0 right-0 text-center flex flex-col items-center gap-4"
              >
                <div className={`inline-block px-8 py-4 backdrop-blur-md rounded-2xl ${currentTheme.glass}`}>
                  <p className={`font-light ${currentTheme.textBody}`}>
                    {memories.length === selectedTemplate?.stars.length 
                      ? "All memories captured. Ready to set the mood?" 
                      : `Click on a star to add a memory (${memories.length}/${selectedTemplate?.stars.length})`
                    }
                  </p>
                </div>

                {memories.length === selectedTemplate?.stars.length && (
                  <button 
                    onClick={() => setStep('atmosphere')}
                    className={`animate-pulse backdrop-blur-md rounded-full px-6 py-3 transition-all duration-300 ${currentTheme.glass} ${currentTheme.textHead} hover:bg-white/10`}
                  >
                    Continue to Atmosphere
                  </button>
                )}
              </motion.div>
            )}

            {step === 'atmosphere' && (
              <motion.div
                key="step-atmosphere"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-auto text-center max-w-4xl w-full px-4"
              >
                <h1 className={`text-5xl font-['Cormorant_Garamond'] mb-2 ${currentTheme.textHead}`}>
                  Set the Atmosphere
                </h1>
                <p className={`mb-12 font-['Montserrat'] font-light tracking-wide ${currentTheme.textBody}`}>
                  Choose the soundtrack and vibe for your universe.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Music Selection */}
                  <div className={`p-6 text-left backdrop-blur-md rounded-2xl ${currentTheme.glass}`}>
                    <div className="flex items-center gap-3 mb-6">
                      <Music className={currentTheme.textHead} />
                      <h3 className={`text-2xl font-['Cormorant_Garamond'] ${currentTheme.textHead}`}>Soundtrack</h3>
                    </div>
                    <div className="space-y-3">
                      {MUSIC_LIBRARY.map((track) => (
                        <button
                          key={track.id}
                          onClick={() => setMusicTrack(track.id)}
                          className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${
                            musicTrack === track.id 
                              ? `bg-white/20 border border-white/40` 
                              : `bg-white/5 border border-transparent hover:bg-white/10`
                          }`}
                        >
                          <div>
                            <div className={`font-['Montserrat'] font-medium ${currentTheme.textHead}`}>{track.title}</div>
                            <div className={`text-xs font-['Montserrat'] ${currentTheme.textBody}`}>{track.artist}</div>
                          </div>
                          {musicTrack === track.id && (
                            <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_currentColor] ${currentTheme.textHead.replace('text-', 'bg-')}`} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Theme Selection */}
                  <div className={`p-6 text-left backdrop-blur-md rounded-2xl ${currentTheme.glass}`}>
                    <div className="flex items-center gap-3 mb-6">
                      <Palette className={currentTheme.textHead} />
                      <h3 className={`text-2xl font-['Cormorant_Garamond'] ${currentTheme.textHead}`}>Cosmic Vibe</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {Object.values(THEMES).map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setTheme(t.id)}
                          className={`relative p-4 rounded-xl border transition-all flex items-center gap-4 overflow-hidden group ${
                            theme === t.id 
                              ? 'border-white bg-white/10 shadow-lg scale-[1.02]' 
                              : 'border-white/10 hover:bg-white/5 hover:border-white/30'
                          }`}
                        >
                          {/* Preview Gradient */}
                          <div className={`absolute inset-0 opacity-40 transition-opacity duration-500 ${t.bgClass} ${theme === t.id ? 'opacity-60' : 'group-hover:opacity-50'}`} />
                          
                          {/* Icon */}
                          <div className={`relative z-10 p-2 rounded-full bg-white/10 backdrop-blur-sm ${theme === t.id ? 'text-white' : 'text-white/60'}`}>
                            <t.Icon size={18} />
                          </div>

                          {/* Text */}
                          <div className="relative z-10 text-left">
                            <div className="text-white font-medium text-sm font-['Cormorant_Garamond'] text-lg tracking-wide">{t.label}</div>
                            <div className="text-white/60 text-[10px] uppercase tracking-wider font-['Montserrat']">{t.description}</div>
                          </div>
                          
                          {/* Active Indicator */}
                          {theme === t.id && (
                            <div className="absolute right-4 z-10 text-white animate-pulse">
                              <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_10px_white]" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-12">
                  <button 
                    onClick={() => setStep('finale')}
                    className={`backdrop-blur-md rounded-full px-6 py-3 transition-all duration-300 ${currentTheme.glass} ${currentTheme.textHead} hover:bg-white/10`}
                    disabled={!musicTrack}
                  >
                    Continue to Finale
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'finale' && (
              <motion.div
                key="step-finale"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-auto text-center max-w-2xl w-full px-4"
              >
                <h1 className={`text-5xl font-['Cormorant_Garamond'] mb-2 ${currentTheme.textHead}`}>
                  The Sun Rise
                </h1>
                <p className={`mb-12 font-['Montserrat'] font-light tracking-wide ${currentTheme.textBody}`}>
                  Leave a final message that will appear when they complete the constellation.
                </p>

                <div className={`p-8 mb-8 backdrop-blur-md rounded-2xl ${currentTheme.glass}`}>
                  <textarea 
                    className={`w-full bg-transparent border-none text-2xl font-['Cormorant_Garamond'] italic text-center placeholder:text-white/20 focus:outline-none min-h-[150px] resize-none ${currentTheme.textHead}`}
                    placeholder="I've loved you since the train station..."
                    value={finalMessage}
                    onChange={(e) => setFinalMessage(e.target.value)}
                    autoFocus
                  />
                </div>

                <button 
                  onClick={() => setStep('share')}
                  className={`text-lg px-12 py-4 cursor-pointer font-['Montserrat'] tracking-widest uppercase backdrop-blur-md rounded-full transition-all duration-300 ${currentTheme.glass} ${currentTheme.textHead} hover:bg-white/10`}
                  disabled={!finalMessage.trim()}
                >
                  Crystallize Universe
                </button>
              </motion.div>
            )}

            {step === 'share' && (
              <motion.div
                key="step-share"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="pointer-events-auto text-center max-w-2xl w-full px-4"
              >
                <div className="mb-8">
                  <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                    <Star className={`w-10 h-10 ${currentTheme.textHead}`} fill="currentColor" />
                  </div>
                  <h1 className={`text-5xl font-['Cormorant_Garamond'] mb-2 ${currentTheme.textHead}`}>
                    Universe Crystallized
                  </h1>
                  <p className={`font-['Montserrat'] font-light tracking-wide ${currentTheme.textBody}`}>
                    {shareReady ? 'Your gift is ready.' : 'Preparing your secure share link...'} Share this link with {recipientName || 'them'}.
                  </p>
                </div>

                <div className={`p-2 flex items-center gap-2 mb-4 max-w-lg mx-auto backdrop-blur-md rounded-2xl ${currentTheme.glass}`}>
                  <div className={`flex-1 px-4 py-2 text-sm truncate font-mono bg-black/20 rounded-lg ${currentTheme.textBody}`}>
                    {shareReady ? shareUrl : 'Generating secure link...'}
                  </div>
                  <button
                    onClick={handleCopyLink}
                    disabled={!shareReady}
                    className={`p-3 rounded-lg transition-colors ${shareReady ? `${currentTheme.textHead} hover:bg-white/10` : 'opacity-40 cursor-not-allowed'}`}
                    title="Copy Link"
                  >
                    {copied ? <Check size={20} className="text-green-400" /> : <Copy size={20} />}
                  </button>
                </div>

                {isUploadingShare && (
                  <p className={`text-sm mb-4 ${currentTheme.textBody}`}>
                    Uploading your constellation memories...
                  </p>
                )}

                {shareErrorMessage && (
                  <div className="mb-4 text-sm text-red-200">
                    <p>{shareErrorMessage}</p>
                    <button
                      className="underline mt-2"
                      onClick={handleRetryShareUpload}
                    >
                      Retry upload
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-4 items-center">
                  <button 
                    onClick={() => {
                      if (!shareUrl) return;
                      const shareData = {
                        title: `A Universe for ${recipientName}`,
                        text: "I created a universe of memories for you.",
                        url: shareUrl,
                      };
                      if (navigator.share && navigator.canShare(shareData)) {
                        navigator.share(shareData);
                      } else {
                        handleCopyLink();
                      }
                    }}
                    disabled={!shareReady}
                    className={`w-full max-w-xs flex items-center justify-center gap-2 backdrop-blur-md rounded-full px-6 py-3 transition-all duration-300 ${shareReady ? `${currentTheme.glass} ${currentTheme.textHead} hover:bg-white/10` : 'opacity-40 cursor-not-allowed'}`}
                  >
                    <Share2 size={18} />
                    Share Universe
                  </button>
                  
                  <button 
                    onClick={() => navigate('/universe/1')}
                    className={`text-sm tracking-widest uppercase transition-colors mt-4 ${currentTheme.textBody} hover:${currentTheme.textHead}`}
                  >
                    Enter Universe Yourself
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Memory Editor Modal */}
        <AnimatePresence>
          {activeStarId && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className={`pointer-events-auto absolute right-0 top-0 bottom-0 w-full md:w-[400px] backdrop-blur-xl border-l p-8 z-50 flex flex-col ${currentTheme.glass}`}
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className={`text-2xl font-serif ${currentTheme.textHead}`}>Star {activeStarId.replace('s', '')}</h3>
                <button 
                  onClick={() => setActiveStarId(null)}
                  className={`transition-colors ${currentTheme.textBody} hover:${currentTheme.textHead}`}
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-6 flex-1 overflow-y-auto">
                {/* Image Upload */}
                <div className="relative group">
                  <div 
                    className={`p-8 border-dashed border-white/20 flex flex-col items-center justify-center min-h-[200px] cursor-pointer hover:bg-white/5 transition-colors overflow-hidden backdrop-blur-md rounded-2xl ${currentTheme.glass} ${memoryImage ? 'border-none' : ''}`}
                    onClick={() => document.getElementById('image-upload')?.click()}
                  >
                    {memoryImage ? (
                      <img src={memoryImage} alt="Memory" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <>
                        <Upload className={`${currentTheme.textBody} mb-2`} />
                        <span className={currentTheme.textBody}>Upload Photo</span>
                      </>
                    )}
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-sm">Change Photo</span>
                    </div>
                  </div>
                  <input 
                    id="image-upload" 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageUpload}
                  />
                </div>
                
                <GlassInput 
                  placeholder="Title (e.g. The Train Station)" 
                  className={`text-lg text-left w-full ${currentTheme.textHead} border-b-2 ${currentTheme.glass.split(' ')[1]}`}
                  value={memoryTitle}
                  onChange={(e) => setMemoryTitle(e.target.value)}
                />
                
                <textarea 
                  className={`w-full rounded-xl p-4 placeholder:text-white/20 focus:outline-none focus:border-white/40 min-h-[150px] resize-none ${currentTheme.glass} ${currentTheme.textBody}`}
                  placeholder="Write your memory here..."
                  value={memoryBody}
                  onChange={(e) => setMemoryBody(e.target.value)}
                />
              </div>

              <div className="pt-6 mt-auto">
                <button 
                  onClick={handleSaveMemory}
                  className={`w-full backdrop-blur-md rounded-full px-6 py-3 transition-all duration-300 ${currentTheme.glass} ${currentTheme.textHead} hover:bg-white/10`}
                >
                  Save Memory
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
