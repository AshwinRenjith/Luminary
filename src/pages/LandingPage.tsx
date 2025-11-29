import { Scene } from '../components/Scene';
import { useNavigate } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition';
import { useUniverseStore } from '../store/useUniverseStore';

export function LandingPage() {
  const navigate = useNavigate();
  const resetUniverse = useUniverseStore((state) => state.resetUniverse);

  const beginNewJourney = () => {
    resetUniverse();
    navigate('/create');
  };

  return (
    <PageTransition className="relative min-h-screen overflow-x-hidden bg-deep-void">
      <Scene />

      <div className="relative z-10 flex flex-col min-h-screen text-white">
        <header className="ritual-shell pt-10 pb-6 flex flex-wrap items-center justify-between gap-6 text-[10px] tracking-[0.5em] uppercase text-white/60">
          <span>Luminary Atelier</span>
          <span>Designed for the women you adore</span>
        </header>

        <main className="flex-1 flex items-center">
          <div className="ritual-shell grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center w-full py-8">
            <div className="space-y-5">
              <p className="text-xs uppercase tracking-[0.6em] text-white/60">Celestial couture messaging</p>
              <div>
                <h1 className="text-5xl md:text-7xl leading-[1.1] font-[var(--font-display)] text-white drop-shadow-[0_10px_60px_rgba(0,0,0,0.45)]">
                  Gift a universe that feels handcrafted, intimate, and impossibly romantic.
                </h1>
                <p className="text-base md:text-lg text-white/70 mt-4 max-w-2xl">
                  Luminary turns the stories you share into constellations, holographic star maps, and guided rituals she can revisit whenever she needs to feel adored.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 pt-2">
                <button onClick={beginNewJourney} className="celestial-cta">
                  Seal this message
                </button>
                <button
                  onClick={() => navigate('/create')}
                  className="glass-button px-8 py-3 tracking-[0.3em]"
                >
                  Preview experience
                </button>
              </div>
              <div className="flex flex-wrap gap-6 text-white/70 text-xs md:text-sm pt-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-white/40">Average tears sparked</p>
                  <p className="text-3xl font-[var(--font-display)]">3.4</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-white/40">Universes gifted</p>
                  <p className="text-3xl font-[var(--font-display)]">2,184</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-white/40">Avg. time spent</p>
                  <p className="text-3xl font-[var(--font-display)]">7m 12s</p>
                </div>
              </div>
            </div>

            <div className="celestial-card space-y-6 relative">
              <div className="absolute -left-10 -top-10 w-32 h-32 rounded-full halo-ring opacity-50" />
              <p className="text-xs uppercase tracking-[0.5em] text-white/60">The Ritual</p>
              <div className="space-y-5">
                {["Name her universe", "Cast your shared stars", "Choose the aura", "Seal the finale"].map((step, index) => (
                  <div key={step} className="flex items-start gap-4">
                    <div className="mt-2 h-8 w-px bg-white/15" />
                    <div>
                      <p className="text-sm uppercase tracking-[0.4em] text-white/50">Step {index + 1}</p>
                      <p className="text-xl text-white/90 font-[var(--font-display)]">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 text-sm text-white/70">
                Every motion, light leak, and piece of copy has been tuned with women-led feedback circles so the experience feels couture, not gimmicky.
              </div>
            </div>
          </div>
        </main>

        <footer className="ritual-shell pb-10 flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-[0.4em] text-white/50">
          <span>Handcrafted for celebrations that deserve goosebumps.</span>
          <span>Sound on · Fullscreen recommended</span>
        </footer>
      </div>
    </PageTransition>
  );
}
