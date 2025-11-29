import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Memory {
  id: string;
  position: [number, number, number];
  title: string;
  description: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio';
  audioUrl?: string;
}

export interface UniverseSnapshot {
  recipientName: string;
  title: string;
  theme: 'dawn' | 'midnight' | 'vintage';
  musicTrack: string | null;
  templateId: string | null;
  memories: Memory[];
  finalMessage: string;
}

const initialUniverse: UniverseSnapshot = {
  recipientName: '',
  title: '',
  theme: 'midnight',
  musicTrack: null,
  templateId: null,
  memories: [],
  finalMessage: '',
};

interface UniverseState extends UniverseSnapshot {
  activeStarId: string | null;
  visualQuality: 'low' | 'medium' | 'high';
  
  // Voyager State (Recipient View)
  voyagerProgress: number; // Index of the last unlocked star (0 = none, 1 = first star, etc.)
  isVoyagerActive: boolean; // True if the recipient has clicked "Enter"

  setRecipientName: (name: string) => void;
  setTitle: (title: string) => void;
  setTheme: (theme: UniverseState['theme']) => void;
  setTemplateId: (id: string) => void;
  setActiveStarId: (id: string | null) => void;
  setMusicTrack: (track: string) => void;
  setFinalMessage: (message: string) => void;
  setVisualQuality: (quality: UniverseState['visualQuality']) => void;
  addMemory: (memory: Memory) => void;
  removeMemory: (id: string) => void;
  updateMemory: (id: string, updates: Partial<Memory>) => void;
  hydrateUniverse: (snapshot: UniverseSnapshot) => void;
  getSnapshot: () => UniverseSnapshot;
  resetUniverse: () => void;
  
  // Voyager Actions
  setVoyagerProgress: (progress: number) => void;
  setVoyagerActive: (isActive: boolean) => void;
  resetVoyager: () => void;
}

export const useUniverseStore = create<UniverseState>()(
  persist(
    (set, get) => ({
      ...initialUniverse,
      activeStarId: null,
      visualQuality: 'high',
      
      voyagerProgress: 0,
      isVoyagerActive: false,

      setRecipientName: (name) => set({ recipientName: name, title: `For ${name}` }),
      setTitle: (title) => set({ title }),
      setTheme: (theme) => set({ theme }),
      setTemplateId: (id) => set({ templateId: id }),
      setActiveStarId: (id) => set({ activeStarId: id }),
      setMusicTrack: (track) => set({ musicTrack: track }),
      setFinalMessage: (message) => set({ finalMessage: message }),
      setVisualQuality: (quality) => set({ visualQuality: quality }),
      addMemory: (memory) => set((state) => ({ memories: [...state.memories, memory] })),
      removeMemory: (id) => set((state) => ({ memories: state.memories.filter((m) => m.id !== id) })),
      updateMemory: (id, updates) => set((state) => ({
        memories: state.memories.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      })),
      hydrateUniverse: (snapshot) => set(() => ({
        ...snapshot,
        memories: snapshot.memories ?? [],
        activeStarId: null,
        voyagerProgress: 0,
        isVoyagerActive: false,
      })),
      getSnapshot: () => {
        const { recipientName, title, theme, musicTrack, templateId, memories, finalMessage } = get();
        return {
          recipientName,
          title,
          theme,
          musicTrack,
          templateId,
          memories,
          finalMessage,
        };
      },
      resetUniverse: () => set(() => ({
        ...initialUniverse,
        activeStarId: null,
        voyagerProgress: 0,
        isVoyagerActive: false,
      })),
      
      setVoyagerProgress: (progress) => set({ voyagerProgress: progress }),
      setVoyagerActive: (isActive) => set({ isVoyagerActive: isActive }),
      resetVoyager: () => set({ voyagerProgress: 0, isVoyagerActive: false }),
    }),
    {
      name: 'luminary-storage',
    }
  )
);
