import { Wind, Sparkles, Heart } from 'lucide-react';

export const THEMES = {
  dawn: {
    id: 'dawn',
    label: "First Light",
    description: "For new beginnings and gentle affection.",
    bgClass: "bg-[conic-gradient(at_top,_var(--tw-gradient-stops))] from-slate-900 via-purple-900 to-rose-900",
    glass: "bg-rose-500/10 border-rose-200/20 shadow-[0_8px_32px_0_rgba(255,228,230,0.1)]",
    surface: "bg-white/10 border-white/15",
    surfaceMuted: "bg-white/5 border-white/10",
    textHead: "text-rose-100",
    textBody: "text-rose-200/80",
    textMuted: "text-rose-100/60",
    starColor: "#fef3c7", // amber-100
    starGlow: "#fde68a", // amber-200
    lineColor: "#fda4af", // rose-300
    accent: "from-rose-400 to-orange-300",
    fogColor: '#4c1d95', // purple-900
    haloColor: 'rgba(255, 190, 200, 0.35)',
    Icon: Wind
  },
  midnight: {
    id: 'midnight',
    label: "Eternal Midnight",
    description: "For deep, established, infinite love.",
    bgClass: "bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-teal-950 via-slate-950 to-black",
    glass: "bg-cyan-500/5 border-cyan-200/20 shadow-[0_8px_32px_0_rgba(34,211,238,0.1)]",
    surface: "bg-white/10 border-white/10",
    surfaceMuted: "bg-white/5 border-white/10",
    textHead: "text-cyan-50",
    textBody: "text-slate-300",
    textMuted: "text-slate-300/70",
    starColor: "#a5f3fc", // cyan-200
    starGlow: "#22d3ee", // cyan-400
    lineColor: "#67e8f9", // cyan-300
    accent: "from-cyan-400 to-blue-500",
    fogColor: '#020617', // slate-950
    haloColor: 'rgba(79, 209, 255, 0.35)',
    Icon: Sparkles
  },
  vintage: {
    id: 'vintage',
    label: "Vintage Soul",
    description: "For nostalgia, longing, and 'happy tears'.",
    bgClass: "bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-900/30 via-fuchsia-950 to-slate-950",
    glass: "bg-amber-500/5 border-amber-100/20 shadow-[0_8px_32px_0_rgba(251,191,36,0.1)] sepia-[0.2]",
    surface: "bg-white/10 border-white/15",
    surfaceMuted: "bg-white/5 border-white/10",
    textHead: "text-amber-50",
    textBody: "text-stone-300",
    textMuted: "text-stone-300/70",
    starColor: "#ffedd5", // orange-100
    starGlow: "#fb923c", // orange-400
    lineColor: "#fdba74", // orange-300
    accent: "from-amber-300 to-orange-500",
    fogColor: '#0f172a', // slate-900 (Darker to match edges)
    haloColor: 'rgba(255, 196, 140, 0.4)',
    Icon: Heart
  }
} as const;

export type ThemeId = keyof typeof THEMES;
