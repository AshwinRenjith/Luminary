export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string; // In a real app, these would be URLs to audio files
  bpm: number;
}

export const MUSIC_LIBRARY: MusicTrack[] = [
  {
    id: 'lofi-rain',
    title: 'Midnight Rain',
    artist: 'Luminary Originals',
    url: '/audio/rain.mp3',
    bpm: 80,
  },
  {
    id: 'piano-dreams',
    title: 'Piano Dreams',
    artist: 'Starlight',
    url: '/audio/piano.mp3',
    bpm: 60,
  },
  {
    id: 'deep-space',
    title: 'Deep Space Signal',
    artist: 'Voyager',
    url: '/audio/space.mp3',
    bpm: 90,
  },
  {
    id: 'warm-memories',
    title: 'Warm Memories',
    artist: 'Nostalgia',
    url: '/audio/warm.mp3',
    bpm: 75,
  },
];
