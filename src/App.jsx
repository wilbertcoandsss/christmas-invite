import { useState, useEffect, useRef, useMemo } from 'react';

const CORRECT_PIN = '1107';
// Official MV: 'LUjn3RpkcKY' | Backup Lyrics: 'Ba1Je-EsM-8'
const YOUTUBE_VIDEO_ID = 'LUjn3RpkcKY';

const LOADING_STEPS = [
  { progress: 25, text: 'Opening your special invite...' },
  { progress: 55, text: 'Playing Mistletoe - Justin Bieber 🎵' },
  { progress: 85, text: 'Saving our table at Rosa Osteria Exotica...' },
  { progress: 100, text: 'All for you, Angelina Fellicia ❤️' },
];

export default function App() {
  const [stage, setStage] = useState('pin'); // 'pin' | 'loading' | 'main'
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [shaking, setShaking] = useState(false);

  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Opening something special...');

  const [isPlaying, setIsPlaying] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [hearts, setHearts] = useState([]);

  const playerRef = useRef(null);
  const playerContainerRef = useRef(null);

  // Load YouTube IFrame API sekali saat halaman dibuka
  useEffect(() => {
    const initPlayer = () => {
      if (playerRef.current || !playerContainerRef.current) return;
      playerRef.current = new window.YT.Player(playerContainerRef.current, {
        height: '1',
        width: '1',
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID, // wajib agar loop jalan di YouTube
          playsinline: 1, // mencegah fullscreen otomatis di iPhone
        },
        events: {
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (
              event.data === window.YT.PlayerState.PAUSED ||
              event.data === window.YT.PlayerState.ENDED
            ) {
              setIsPlaying(false);
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, []);

  // Generate salju sekali saja
  const snowflakes = useMemo(() => {
    const flakes = ['❄', '❅', '❆', '•'];
    return Array.from({ length: 35 }, (_, i) => ({
      id: i,
      char: flakes[Math.floor(Math.random() * flakes.length)],
      left: `${Math.random() * 100}vw`,
      fontSize: `${Math.random() * 12 + 8}px`,
      opacity: Math.random() * 0.6 + 0.3,
      duration: `${Math.random() * 8 + 7}s`,
      delay: `${Math.random() * -15}s`,
    }));
  }, []);

  const startMusic = () => {
    if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
      playerRef.current.setVolume(65);
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const toggleMusic = () => {
    if (!playerRef.current || typeof playerRef.current.playVideo !== 'function') return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const startLoadingSequence = () => {
    setStage('loading');
    LOADING_STEPS.forEach((step, idx) => {
      setTimeout(() => {
        setLoadingProgress(step.progress);
        setLoadingText(step.text);
      }, idx * 700);
    });

    setTimeout(() => {
      setStage('main');
    }, 3100);
  };

  const handleDigit = (digit) => {
    if (pin.length >= 4 || stage !== 'pin') return;
    setPinError(false);
    const nextPin = pin + digit;
    setPin(nextPin);

    if (nextPin.length === 4) {
      if (nextPin === CORRECT_PIN) {
        // Panggil langsung saat klik agar tidak diblokir autoplay iOS/Android
        startMusic();
        setTimeout(() => {
          startLoadingSequence();
        }, 180);
      } else {
        setTimeout(() => {
          setPinError(true);
          setShaking(true);
          setTimeout(() => {
            setShaking(false);
            setPin('');
          }, 450);
        }, 180);
      }
    }
  };

  // Support ketik PIN pakai keyboard laptop
  useEffect(() => {
    if (stage !== 'pin') return;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
        setPinError(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pin, stage]);

  const handleRsvp = (e) => {
    setRsvpDone(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const emojis = ['❤️', '🎄', '✨', '🤍', '🎁'];

    const newHearts = Array.from({ length: 16 }, (_, i) => ({
      id: Date.now() + i,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      left: rect.left + Math.random() * rect.width,
      top: rect.top,
      duration: `${1 + Math.random() * 0.8}s`,
    }));

    setHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1800);
  };

  return (
    <div className="min-h-screen relative">
      {/* Hidden YouTube Player */}
      <div className="fixed -left-[9999px] top-0 w-px h-px opacity-0 pointer-events-none overflow-hidden">
        <div ref={playerContainerRef} />
      </div>

      {/* Snowfall Layer */}
      <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
        {snowflakes.map((f) => (
          <span
            key={f.id}
            className="snowflake"
            style={{
              left: f.left,
              fontSize: f.fontSize,
              opacity: f.opacity,
              animationDuration: f.duration,
              animationDelay: f.delay,
            }}
          >
            {f.char}
          </span>
        ))}
      </div>

      {/* Floating Hearts on RSVP */}
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart text-xl"
          style={{ left: h.left, top: h.top, animationDuration: h.duration }}
        >
          {h.emoji}
        </span>
      ))}

      {/* ==================== 1. PIN SCREEN ==================== */}
      {stage === 'pin' && (
        <section className="fixed inset-0 z-30 flex items-center justify-center p-5 bg-gradient-to-b from-[#0d261c] via-[#133829] to-[#2a0a0d]">
          <div
            className={`w-full max-w-sm bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-7 shadow-2xl text-center ${
              shaking ? 'animate-shake' : ''
            }`}
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-600/20 border border-red-400/40 mb-4 text-2xl shadow-inner">
              🎄
            </div>

            <p className="font-script text-3xl text-red-300 mb-1">Special Invitation</p>
            <h1 className="font-serif text-xl font-bold text-white tracking-wide">
              For Angelina Fellicia
            </h1>
            <p className="text-xs text-emerald-100/80 mt-2 mb-6">
              Enter the 4-digit PIN of our special day (DDMM) ❤️
            </p>

            {/* PIN Dots */}
            <div className="flex justify-center gap-4 mb-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                    idx < pin.length
                      ? 'bg-red-400 border-red-300 scale-110 shadow-[0_0_12px_rgba(248,113,113,0.8)]'
                      : 'border-white/50'
                  }`}
                />
              ))}
            </div>

            {/* Error Message */}
            <p
              className={`h-5 text-xs text-red-300 font-medium mb-4 transition-opacity duration-200 ${
                pinError ? 'opacity-100' : 'opacity-0'
              }`}
            >
              Wait, did you really forget our day, babe? :(
            </p>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  onClick={() => handleDigit(num)}
                  className="h-14 rounded-2xl bg-white/10 hover:bg-white/25 active:scale-90 border border-white/15 text-white text-xl font-semibold flex items-center justify-center transition duration-150 cursor-pointer select-none"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => {
                  setPin('');
                  setPinError(false);
                }}
                className="h-14 rounded-2xl bg-white/10 hover:bg-white/25 active:scale-90 border border-white/15 text-red-200 text-xs font-semibold flex items-center justify-center transition cursor-pointer"
              >
                CLR
              </button>
              <button
                onClick={() => handleDigit('0')}
                className="h-14 rounded-2xl bg-white/10 hover:bg-white/25 active:scale-90 border border-white/15 text-white text-xl font-semibold flex items-center justify-center transition cursor-pointer"
              >
                0
              </button>
              <button
                onClick={() => {
                  setPin((prev) => prev.slice(0, -1));
                  setPinError(false);
                }}
                className="h-14 rounded-2xl bg-white/10 hover:bg-white/25 active:scale-90 border border-white/15 text-white text-base font-semibold flex items-center justify-center transition cursor-pointer"
              >
                ⌫
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ==================== 2. LOADING SCREEN ==================== */}
      {stage === 'loading' && (
        <section className="fixed inset-0 z-20 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#7f1d1d] via-[#450a0a] to-[#0f291e] animate-fade-up">
          <div className="relative flex flex-col items-center text-center max-w-xs w-full">
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shadow-[0_0_40px_rgba(248,113,113,0.35)]">
                <span className="text-5xl animate-bounce-slow">🎁</span>
              </div>
              <span className="absolute -top-2 -right-2 text-2xl">✨</span>
            </div>

            <p className="font-script text-4xl text-amber-200 mb-2">Merry Christmas</p>
            <p className="text-sm text-white/90 font-medium h-6 transition-all duration-300">
              {loadingText}
            </p>

            <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden mt-5 border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-white to-red-400 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
          </div>
        </section>
      )}

      {/* ==================== 3. MAIN INVITATION ==================== */}
      {stage === 'main' && (
        <main className="min-h-screen relative bg-gradient-to-b from-[#0f291e] via-[#15392a] to-[#3b0d11] py-10 px-4 flex items-center justify-center">
          {/* Floating Music Control */}
          <button
            onClick={toggleMusic}
            className="fixed top-4 right-4 z-50 flex items-center gap-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-3.5 py-2 rounded-full shadow-lg transition cursor-pointer"
            title="Play / Pause Music"
          >
            <span
              className="inline-block text-base animate-spin-slow"
              style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
            >
              💿
            </span>
            <div className="text-left leading-tight hidden sm:block">
              <p className="text-[11px] font-semibold text-white">Mistletoe</p>
              <p className="text-[10px] text-emerald-200">Justin Bieber</p>
            </div>
            <span className="text-xs font-bold text-red-200">
              {isPlaying ? '❚❚' : '▶'}
            </span>
          </button>

          {/* Invitation Card */}
          <article className="relative w-full max-w-lg bg-[#fffdf9] text-[#1f2937] rounded-[2rem] shadow-[0_25px_70px_rgba(0,0,0,0.45)] overflow-hidden border-4 border-white/90 animate-fade-up">
            {/* Top Banner */}
            <div className="relative bg-gradient-to-r from-[#991b1b] via-[#b91c1c] to-[#14532d] px-6 pt-10 pb-12 text-center text-white overflow-hidden">
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
              <p className="relative text-xs uppercase tracking-[0.28em] text-amber-200 font-semibold mb-2">
                Christmas Early Brunch
              </p>
              <h1 className="relative font-script text-5xl sm:text-6xl text-white drop-shadow-sm">
                Merry Christmas
              </h1>
              <p className="relative font-serif text-lg sm:text-xl italic text-red-100 mt-1">
                Dearest Angelina Fellicia ❤️
              </p>
            </div>

            {/* Card Body */}
            <div className="px-6 sm:px-9 py-8 -mt-6 bg-[#fffdf9] rounded-t-[2rem] relative">
              <div className="flex items-center justify-center gap-3 mb-5">
                <span className="h-px w-12 bg-red-200" />
                <span className="text-lg">🎄✨🎅</span>
                <span className="h-px w-12 bg-emerald-200" />
              </div>

              <p className="text-center text-sm sm:text-base text-gray-600 leading-relaxed mb-7">
                This Christmas feels different—and a whole lot warmer—because I get to celebrate it with you. Come spend a sweet, cozy morning with me over a special{' '}
                <span className="font-semibold text-red-700">Early Brunch</span>.
              </p>

              <div className="space-y-4 mb-7">
                {/* Time */}
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-red-50/80 border border-red-100">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-red-700 text-white flex items-center justify-center text-lg shadow-sm">
                    🕦
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-red-800">Time</p>
                    <p className="font-serif text-base font-bold text-gray-900">24th Dec 2026, 11:30 AM (Early Brunch)</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Don&apos;t be late, babe—my heart (and stomach) are already excited
                    </p>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-100">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-800 text-white flex items-center justify-center text-lg shadow-sm">
                    📍
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Location</p>
                    <p className="font-serif text-base font-bold text-gray-900">Rosa Osteria Exotica</p>
                    <a
                      href="https://maps.app.goo.gl/A86xBdZPNXFGcPrB9"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 rounded-full shadow-sm transition"
                    >
                      <span>Open Google Maps</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>

                {/* Dress Code */}
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-gray-200 text-gray-800 flex items-center justify-center text-lg shadow-sm">
                    🤍
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Dress Code</p>
                    <p className="font-serif text-base font-bold text-gray-900">
                      White &amp;{' '}
                      <span className="line-through decoration-red-600 decoration-2 text-gray-400 font-normal">
                        look your prettiest
                      </span>
                    </p>
                    <p className="text-xs text-red-700 italic mt-1 leading-relaxed">
                      *actually, scratch that—you don&apos;t even need to try, you&apos;re already gorgeous every single day ✨
                    </p>
                  </div>
                </div>
              </div>

              {/* RSVP Button */}
              <div className="text-center">
                <button
                  onClick={handleRsvp}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#b91c1c] to-[#15803d] hover:from-[#991b1b] hover:to-[#166534] text-white font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl active:scale-[0.98] transition cursor-pointer"
                >
                  {rsvpDone ? 'Confirmed! See You at 11:30 ❤️' : "Yes, I'd Love To! ❤️"}
                </button>

                {rsvpDone && (
                  <p className="mt-4 text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 animate-fade-up">
                    Yay! Can&apos;t wait to see you, SAYANGNYAA AKUUU! You&apos;re honestly my favorite Christmas gift this year 🎁❤️
                  </p>
                )}
              </div>

              {/* Footer */}
              <div className="mt-8 pt-5 border-t border-gray-100 text-center">
                <p className="text-[11px] uppercase tracking-widest text-gray-400">
                  With Love • Your Gendut aka Sayang hehe
                </p>
              </div>
            </div>
          </article>
        </main>
      )}
    </div>
  );
}