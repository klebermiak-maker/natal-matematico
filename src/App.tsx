import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Maximize2,
  Minimize2,
  Play,
  Shuffle,
  Star,
  Volume2,
  VolumeX,
  Wand2,
  ArrowRight,
  Camera,
} from 'lucide-react';
import { PHASES, getOfflineProblemForPhase } from './data/offlineProblems';
import { fetchDynamicProblem, fetchWiseElfHint } from './services/aiService';
import { audioEngine } from './services/audioEngine';
import { SantaWorkshop3D } from './components/SantaWorkshop3D';
import { CreationWorkshopModal } from './components/CreationWorkshopModal';
import { CertificateModal } from './components/CertificateModal';
import { ElfAvatar } from './components/ElfAvatars';
import { IceClockTimer } from './components/IceClockTimer';
import { CameraPreset, GameProgress, MathProblem } from './types/game';

const QUESTION_TIMER_SECONDS = 60;

const STORAGE_KEY = 'noel_missao_matematica_v1';

const INITIAL_PROGRESS: GameProgress = {
  studentName: '',
  currentPhaseId: 1,
  unlockedPhaseId: 1,
  starsByPhase: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
  christmasCoins: 0,
  totalCorrect: 0,
  totalAttempts: 0,
  customProblemsSolved: 0,
};

const DOCK_STAR_PARTICLES = [
  { top: '6%', left: '5%', size: 13, dur: '2.6s', delay: '0s' },
  { top: '12%', left: '19%', size: 10, dur: '3.2s', delay: '0.4s' },
  { top: '7%', left: '37%', size: 12, dur: '2.9s', delay: '0.9s' },
  { top: '11%', left: '56%', size: 14, dur: '2.5s', delay: '0.2s' },
  { top: '8%', left: '76%', size: 11, dur: '3.0s', delay: '0.7s' },
  { top: '10%', left: '93%', size: 13, dur: '2.8s', delay: '1.1s' },
  { top: '32%', left: '3%', size: 11, dur: '3.1s', delay: '0.5s' },
  { top: '34%', left: '96%', size: 12, dur: '2.7s', delay: '1.3s' },
  { top: '56%', left: '2.5%', size: 12, dur: '2.9s', delay: '1.0s' },
  { top: '58%', left: '96.5%', size: 13, dur: '2.6s', delay: '0.3s' },
  { top: '76%', left: '4%', size: 10, dur: '3.3s', delay: '0.8s' },
  { top: '74%', left: '94%', size: 11, dur: '3.0s', delay: '0.4s' },
  { top: '90%', left: '14%', size: 13, dur: '2.8s', delay: '0.6s' },
  { top: '89%', left: '36%', size: 11, dur: '2.6s', delay: '1.4s' },
  { top: '88%', left: '61%', size: 14, dur: '2.9s', delay: '0.1s' },
  { top: '91%', left: '84%', size: 12, dur: '2.7s', delay: '1.2s' },
];

const DOCK_SNOWFLAKES = [
  { left: '4%', size: 3, dur: '5.8s', delay: '-1.2s', drift: '14px', opacity: 0.45 },
  { left: '10%', size: 4, dur: '7.2s', delay: '-4.1s', drift: '-12px', opacity: 0.5 },
  { left: '16%', size: 2.5, dur: '6.1s', delay: '-2.6s', drift: '18px', opacity: 0.4 },
  { left: '23%', size: 4.5, dur: '8.0s', delay: '-0.8s', drift: '-16px', opacity: 0.55 },
  { left: '29%', size: 3, dur: '5.4s', delay: '-3.5s', drift: '10px', opacity: 0.42 },
  { left: '35%', size: 3.5, dur: '6.9s', delay: '-5.2s', drift: '20px', opacity: 0.48 },
  { left: '42%', size: 2.5, dur: '5.9s', delay: '-1.9s', drift: '-14px', opacity: 0.38 },
  { left: '48%', size: 4, dur: '7.6s', delay: '-6.0s', drift: '12px', opacity: 0.52 },
  { left: '54%', size: 3, dur: '6.3s', delay: '-2.2s', drift: '-18px', opacity: 0.44 },
  { left: '61%', size: 4.5, dur: '8.2s', delay: '-4.7s', drift: '16px', opacity: 0.54 },
  { left: '67%', size: 2.5, dur: '5.5s', delay: '-0.4s', drift: '-10px', opacity: 0.4 },
  { left: '73%', size: 3.5, dur: '7.1s', delay: '-3.8s', drift: '14px', opacity: 0.48 },
  { left: '79%', size: 4, dur: '6.6s', delay: '-5.5s', drift: '-15px', opacity: 0.5 },
  { left: '85%', size: 3, dur: '5.7s', delay: '-1.5s', drift: '12px', opacity: 0.42 },
  { left: '91%', size: 4.5, dur: '7.8s', delay: '-2.9s', drift: '-12px', opacity: 0.52 },
  { left: '96%', size: 3, dur: '6.2s', delay: '-4.3s', drift: '10px', opacity: 0.45 },
];

const ICE_CRACK_SHARDS = [
  { top: '2%', left: '8%', size: 15, rot: '-18deg', dx: '4px', dy: '5px', dur: '0.95s', delay: '0s' },
  { top: '1%', left: '34%', size: 13, rot: '12deg', dx: '-3px', dy: '6px', dur: '1.1s', delay: '0.25s' },
  { top: '2%', left: '66%', size: 14, rot: '-10deg', dx: '3px', dy: '5px', dur: '0.9s', delay: '0.5s' },
  { top: '3%', left: '91%', size: 16, rot: '22deg', dx: '-5px', dy: '5px', dur: '1.05s', delay: '0.15s' },
  { top: '26%', left: '1%', size: 14, rot: '78deg', dx: '6px', dy: '-2px', dur: '1.0s', delay: '0.35s' },
  { top: '54%', left: '0.5%', size: 15, rot: '88deg', dx: '6px', dy: '3px', dur: '0.92s', delay: '0.65s' },
  { top: '28%', left: '96.5%', size: 14, rot: '-76deg', dx: '-6px', dy: '2px', dur: '1.08s', delay: '0.2s' },
  { top: '62%', left: '96%', size: 15, rot: '-84deg', dx: '-6px', dy: '-3px', dur: '0.88s', delay: '0.45s' },
  { top: '94%', left: '10%', size: 15, rot: '160deg', dx: '4px', dy: '-5px', dur: '1.02s', delay: '0.3s' },
  { top: '95%', left: '42%', size: 13, rot: '-170deg', dx: '-3px', dy: '-6px', dur: '0.94s', delay: '0.55s' },
  { top: '94%', left: '72%', size: 14, rot: '172deg', dx: '3px', dy: '-5px', dur: '1.12s', delay: '0.1s' },
  { top: '93%', left: '91%', size: 16, rot: '-155deg', dx: '-5px', dy: '-5px', dur: '0.96s', delay: '0.4s' },
];

export default function App() {
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [progress, setProgress] = useState<GameProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage error
    }
    return INITIAL_PROGRESS;
  });

  const [currentProblem, setCurrentProblem] = useState<MathProblem>(() =>
    getOfflineProblemForPhase(1)
  );
  const [isLoadingProblem, setIsLoadingProblem] = useState<boolean>(false);
  const [usedOfflineIds, setUsedOfflineIds] = useState<string[]>([]);
  const [phaseCorrectCount, setPhaseCorrectCount] = useState<number>(0);
  const [phaseAnsweredCount, setPhaseAnsweredCount] = useState<number>(0);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnsweredCorrectly, setIsAnsweredCorrectly] = useState<boolean>(false);
  const [celebrating3D, setCelebrating3D] = useState<boolean>(false);

  const [isTimerEnabled, setIsTimerEnabled] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_TIMER_SECONDS);
  const [isTimeExpired, setIsTimeExpired] = useState<boolean>(false);

  const [wiseElfHint, setWiseElfHint] = useState<string | null>(null);
  const [isLoadingHint, setIsLoadingHint] = useState<boolean>(false);

  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(false);

  const [isWorkshopOpen, setIsWorkshopOpen] = useState<boolean>(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);
  const dockRef = useRef<HTMLDivElement | null>(null);

  const handleDockMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const requestGameFullscreen = () => {
    const docEl = document.documentElement;
    if (!document.fullscreenElement && typeof docEl.requestFullscreen === 'function') {
      docEl.requestFullscreen().catch(() => {
        // Ignore if browser or iframe policy restricts fullscreen
      });
    }
  };

  const handleToggleFullscreen = () => {
    audioEngine.playClick();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      requestGameFullscreen();
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage error
    }
  }, [progress]);

  const activePhase = PHASES.find((p) => p.id === progress.currentPhaseId) || PHASES[0];

  const loadNewProblem = useCallback(
    async (phaseId: number, studentName: string) => {
      setIsLoadingProblem(true);
      setSelectedOption(null);
      setIsAnsweredCorrectly(false);
      setIsTimeExpired(false);
      setTimeLeft(QUESTION_TIMER_SECONDS);
      setWiseElfHint(null);

      const problem = await fetchDynamicProblem(phaseId, studentName, usedOfflineIds);
      setCurrentProblem(problem);
      setUsedOfflineIds((prev) => [...prev.slice(-8), problem.id.split('-').slice(0, 2).join('-')]);
      setIsLoadingProblem(false);
    },
    [usedOfflineIds]
  );

  const handleToggleTimer = () => {
    if (!isTimerEnabled) {
      audioEngine.playIceActivate();
      setIsTimerEnabled(true);
      if (selectedOption === null && !isTimeExpired) {
        setTimeLeft(QUESTION_TIMER_SECONDS);
      }
    } else {
      audioEngine.playClick();
      setIsTimerEnabled(false);
    }
  };

  // Optional 60-second festive ice clock countdown per question
  useEffect(() => {
    if (
      !hasStarted ||
      !isTimerEnabled ||
      isLoadingProblem ||
      selectedOption !== null ||
      isTimeExpired ||
      isWorkshopOpen ||
      isCertificateOpen
    ) {
      return;
    }

    if (timeLeft <= 0) return;

    const timerId = window.setTimeout(() => {
      const next = Math.max(0, timeLeft - 1);
      setTimeLeft(next);
      if (next > 0 && next <= 5) {
        audioEngine.playIceTick();
      }
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [
    hasStarted,
    isTimerEnabled,
    isLoadingProblem,
    selectedOption,
    isTimeExpired,
    isWorkshopOpen,
    isCertificateOpen,
    timeLeft,
  ]);

  // Handle time expiration cleanly (locks single attempt & shows correct answer + Wise Elf strategy)
  useEffect(() => {
    if (
      !hasStarted ||
      !isTimerEnabled ||
      timeLeft !== 0 ||
      isTimeExpired ||
      selectedOption !== null ||
      isLoadingProblem
    ) {
      return;
    }

    setIsTimeExpired(true);
    setIsAnsweredCorrectly(false);
    audioEngine.playGentleWrong();

    const newPhaseAnswered = phaseAnsweredCount + 1;
    setPhaseAnsweredCount(newPhaseAnswered);
    const isPhaseDone = newPhaseAnswered >= activePhase.targetQuestions;

    setProgress((prev) => {
      const nextUnlocked = isPhaseDone
        ? Math.min(10, Math.max(prev.unlockedPhaseId, activePhase.id + 1))
        : prev.unlockedPhaseId;
      return {
        ...prev,
        unlockedPhaseId: nextUnlocked,
        totalAttempts: prev.totalAttempts + 1,
      };
    });

    setWiseElfHint(
      `O relógio de gelo terminou! A resposta correta era ${currentProblem.respostaCorreta}. ${
        currentProblem.estrategiaMental ||
        'Na próxima questão, tente separar centenas, dezenas e unidades!'
      }`
    );
  }, [
    hasStarted,
    isTimerEnabled,
    timeLeft,
    isTimeExpired,
    selectedOption,
    isLoadingProblem,
    phaseAnsweredCount,
    activePhase.id,
    activePhase.targetQuestions,
    currentProblem.respostaCorreta,
    currentProblem.estrategiaMental,
  ]);

  // Keyboard shortcut 'H' to collapse/expand question panel (Cinema / Zen 3D view)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'h') {
        setIsDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleStartGame = () => {
    setHasStarted(true);
    requestGameFullscreen();
    audioEngine.playSuccessChime();
    audioEngine.startBackgroundMusic();
    setIsMusicMuted(false);
    loadNewProblem(progress.currentPhaseId, 'Ajudante do Noel');
  };

  const handleToggleAudio = () => {
    if (isMusicMuted) {
      audioEngine.setMuted(false);
      audioEngine.startBackgroundMusic();
      setIsMusicMuted(false);
    } else {
      audioEngine.setMuted(true);
      setIsMusicMuted(true);
    }
  };

  const handleSelectPhase = (phaseId: number) => {
    audioEngine.playClick();
    setProgress((prev) => ({
      ...prev,
      currentPhaseId: phaseId,
      unlockedPhaseId: Math.max(prev.unlockedPhaseId, phaseId),
    }));
    setPhaseCorrectCount(0);
    setPhaseAnsweredCount(0);
    if (phaseId === 5) {
      setCameraPreset('elves');
    } else if (phaseId === 6 || phaseId === 10) {
      setCameraPreset('sleigh');
    } else if (phaseId === 7 || phaseId === 9) {
      setCameraPreset('conveyors');
    } else {
      setCameraPreset('overview');
    }
    loadNewProblem(phaseId, 'Ajudante do Noel');
  };

  const triggerConfetti = (isPhaseDone: boolean) => {
    confetti({
      particleCount: isPhaseDone ? 95 : 45,
      spread: isPhaseDone ? 80 : 55,
      origin: { y: 0.7 },
      colors: ['#facc15', '#ef4444', '#22c55e', '#38bdf8'],
    });
  };

  const handleRequestHint = async (wrongChoice?: number | null) => {
    setIsLoadingHint(true);
    const result = await fetchWiseElfHint({
      enunciado: currentProblem.enunciado,
      num1: currentProblem.num1,
      num2: currentProblem.num2,
      operacao: currentProblem.operacao,
      chosenAnswer: wrongChoice,
      phaseName: activePhase.title,
    });
    setWiseElfHint(result.hint);
    setIsLoadingHint(false);
  };

  const handleAnswerClick = async (option: number) => {
    if (selectedOption !== null || isTimeExpired || isLoadingProblem) return;
    setSelectedOption(option);

    const newPhaseAnswered = phaseAnsweredCount + 1;
    setPhaseAnsweredCount(newPhaseAnswered);
    const isPhaseDone = newPhaseAnswered >= activePhase.targetQuestions;

    if (option === currentProblem.respostaCorreta) {
      setIsAnsweredCorrectly(true);
      setCelebrating3D(true);
      setTimeout(() => setCelebrating3D(false), 2800);

      const newPhaseCorrect = phaseCorrectCount + 1;
      setPhaseCorrectCount(newPhaseCorrect);
      const isPerfectPhase = isPhaseDone && newPhaseCorrect >= activePhase.targetQuestions;

      audioEngine.playChristmasBells();
      if (isPerfectPhase) {
        setTimeout(() => {
          audioEngine.playPhaseFanfare();
          audioEngine.playElfApplauseCelebration();
        }, 280);
      } else if (isPhaseDone) {
        setTimeout(() => audioEngine.playPhaseFanfare(), 320);
      }
      triggerConfetti(isPhaseDone);
      if (isPerfectPhase) {
        setTimeout(() => triggerConfetti(true), 420);
      }

      setProgress((prev) => {
        const currentStars = prev.starsByPhase[activePhase.id] || 0;
        const updatedStars = Math.min(3, Math.max(currentStars, newPhaseCorrect));
        const nextUnlocked = isPhaseDone
          ? Math.min(10, Math.max(prev.unlockedPhaseId, activePhase.id + 1))
          : prev.unlockedPhaseId;

        return {
          ...prev,
          starsByPhase: {
            ...prev.starsByPhase,
            [activePhase.id]: updatedStars,
          },
          unlockedPhaseId: nextUnlocked,
          christmasCoins: prev.christmasCoins + (isPhaseDone ? 50 : 20),
          totalCorrect: prev.totalCorrect + 1,
          totalAttempts: prev.totalAttempts + 1,
        };
      });

      setWiseElfHint(
        isPerfectPhase
          ? 'Incrível! Você acertou todas as questões da fase e os duendes Tico e Teco estão aplaudindo de pé!'
          : currentProblem.estrategiaMental ||
              'Resposta exata! Os duendes Tico e Teco já carregaram os presentes no trenó!'
      );
    } else {
      setIsAnsweredCorrectly(false);
      audioEngine.playGentleWrong();
      setProgress((prev) => {
        const nextUnlocked = isPhaseDone
          ? Math.min(10, Math.max(prev.unlockedPhaseId, activePhase.id + 1))
          : prev.unlockedPhaseId;
        return {
          ...prev,
          unlockedPhaseId: nextUnlocked,
          totalAttempts: prev.totalAttempts + 1,
        };
      });
      await handleRequestHint(option);
    }
  };

  const handleNextStep = () => {
    audioEngine.playClick();
    if (phaseAnsweredCount >= activePhase.targetQuestions) {
      if (activePhase.id < 10) {
        handleSelectPhase(activePhase.id + 1);
      } else {
        setIsCertificateOpen(true);
      }
    } else {
      loadNewProblem(activePhase.id, 'Ajudante do Noel');
    }
  };

  const handleResetGame = () => {
    const fresh: GameProgress = {
      ...INITIAL_PROGRESS,
    };
    setProgress(fresh);
    setPhaseCorrectCount(0);
    setPhaseAnsweredCount(0);
    setIsCertificateOpen(false);
    loadNewProblem(1, 'Ajudante do Noel');
  };

  // Decompose current problem numbers into Centenas, Dezenas, Unidades for visual badge readout
  const c1 = Math.floor(currentProblem.num1 / 100) * 100;
  const d1 = Math.floor((currentProblem.num1 % 100) / 10) * 10;
  const u1 = currentProblem.num1 % 10;

  const c2 = Math.floor(currentProblem.num2 / 100) * 100;
  const d2 = Math.floor((currentProblem.num2 % 100) / 10) * 10;
  const u2 = currentProblem.num2 % 10;

  const totalStarsEarned = (Object.values(progress.starsByPhase) as number[]).reduce((a, b) => a + b, 0);
  const isTimerUrgent =
    hasStarted &&
    isTimerEnabled &&
    !isLoadingProblem &&
    selectedOption === null &&
    !isTimeExpired &&
    timeLeft > 0 &&
    timeLeft <= 10;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 1. Dedicated 3D Scene Canvas Container (100% Unobstructed Center) */}
      <SantaWorkshop3D
        num1={currentProblem.num1}
        num2={currentProblem.num2}
        operacao={currentProblem.operacao}
        celebrating={celebrating3D}
        cameraPreset={cameraPreset}
        phaseId={activePhase.id}
      />

      {/* 1.5 Subtle Fluid Northern Lights (Aurora Borealis) across the upper winter sky */}
      <div
        aria-hidden="true"
        className="aurora-borealis-layer pointer-events-none fixed inset-x-0 top-0 h-[46vh] z-10 overflow-hidden"
      >
        <div className="aurora-ribbon aurora-ribbon-1" />
        <div className="aurora-ribbon aurora-ribbon-2" />
        <div className="aurora-ribbon aurora-ribbon-3" />
        <div className="aurora-curtain-shimmer" />
      </div>

      {/* 2. Top Bar Contract: 1-row, 3-zone header (No backdrop-blur over WebGL) */}
      <header className="relative z-20 flex items-center justify-between gap-8 px-5 py-3 bg-slate-950/92 border-b border-slate-800">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#oficina"
          onClick={(e) => {
            e.preventDefault();
            setCameraPreset('overview');
          }}
          className="text-base sm:text-lg font-extrabold font-display tracking-tight text-amber-400 whitespace-nowrap shrink-0"
        >
          A Fábrica Mágica do Noel
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-300">
          <button
            type="button"
            onClick={() => handleSelectPhase(1)}
            className={`py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activePhase.id <= 3 ? 'text-amber-400 border-b-2 border-amber-400' : 'text-slate-300 hover:text-white'
            }`}
          >
            Fases 1–3: Base
          </button>
          <button
            type="button"
            onClick={() => handleSelectPhase(4)}
            className={`py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activePhase.id >= 4 && activePhase.id <= 6
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Fases 4–6: Problemas
          </button>
          <button
            type="button"
            onClick={() => handleSelectPhase(7)}
            className={`py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activePhase.id >= 7
                ? 'text-amber-400 border-b-2 border-amber-400'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Fases 7–10: Cálculo 999
          </button>
          <button
            type="button"
            onClick={() => setIsWorkshopOpen(true)}
            className="text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Oficina de Criação
          </button>
          <button
            type="button"
            onClick={() => setIsCertificateOpen(true)}
            className="text-sky-400 hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Certificado ({totalStarsEarned}/30★)
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleToggleAudio}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isMusicMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-400" />
                <span>Som Mudo</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>Música Ativa</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 3. Instant Access Welcome Screen Overlay (Zero Login, Zero Password) */}
      {!hasStarted && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/88 p-4">
          <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-6 sm:p-8 shadow-2xl text-center space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-amber-400">
                3º Ano do Ensino Fundamental · BNCC EF03MA05 & EF03MA06
              </p>
              <h1
                className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                A Fábrica Mágica do Noel: Missão Matemática
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto leading-relaxed">
                Ajude os duendes Tico e Teco a organizar as esteiras de presentes 3D e carregar o trenó do Papai Noel com cálculo mental até 999!
              </p>
            </div>

            <div className="max-w-md mx-auto">
              <button
                type="button"
                onClick={handleStartGame}
                className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-xl shadow-lg transition-transform active:scale-98 cursor-pointer"
              >
                <Play className="w-6 h-6 fill-slate-950" />
                <span>JOGAR AGORA</span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-center gap-2">
              <span>10 Fases Progressivas</span>
              <span aria-hidden="true">·</span>
              <span>Narração por Voz (pt-BR)</span>
              <span aria-hidden="true">·</span>
              <span>Tutor Duende Sábio com IA</span>
              <span aria-hidden="true">·</span>
              <span>Zero Login</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Right-Centered Question Panel (Vertically centered on the right, full visibility in fullscreen) */}
      {hasStarted && (
        <>
          {isDockCollapsed && (
            <button
              type="button"
              onClick={() => setIsDockCollapsed(false)}
              className="fixed right-3 top-1/2 -translate-y-1/2 z-30 flex items-center gap-1.5 bg-slate-950/95 border border-amber-400/60 rounded-xl px-3.5 py-2.5 text-xs font-bold text-amber-300 hover:text-amber-200 shadow-2xl transition-colors cursor-pointer whitespace-nowrap"
              title="Atalho: tecla H"
            >
              <ChevronLeft className="w-4 h-4 text-amber-400" />
              <span>Mostrar Pergunta (H)</span>
            </button>
          )}

          <div
            className="fixed right-4 top-1/2 z-30 w-[min(510px,92vw)] max-h-[calc(100vh-80px)] transition-transform duration-200 ease-out"
            style={{
              transform: isDockCollapsed
                ? 'translate(calc(100% + 28px), -50%)'
                : 'translate(0, -50%)',
            }}
          >
            {/* Top Status & Quick Fullscreen/Hide Bar */}
            <div className="flex items-center justify-between gap-2 px-1 mb-1">
              <div className="flex items-center gap-1.5 bg-slate-950/95 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 truncate">
                <span className="font-semibold text-amber-400 truncate">{activePhase.title}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-emerald-400 shrink-0">
                  {progress.christmasCoins} moedas
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-amber-300 shrink-0">
                  {Math.min(phaseAnsweredCount, activePhase.targetQuestions)}/{activePhase.targetQuestions}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="flex items-center gap-1 bg-slate-950/95 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title={isFullscreen ? 'Sair da Tela Cheia' : 'Abrir em Tela Cheia'}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden sm:inline">Sair</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="hidden sm:inline">Tela Cheia</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsDockCollapsed(true)}
                  className="flex items-center gap-1 bg-slate-950/95 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Ver Oficina 3D (Atalho: tecla H)"
                >
                  <span className="hidden sm:inline">Oficina 3D</span>
                  <ChevronRight className="w-4 h-4 text-sky-400" />
                </button>
              </div>
            </div>

            {/* Main Right-Centered Question Card Surface */}
            <div
              ref={dockRef}
              onMouseMove={handleDockMouseMove}
              className={`group rounded-2xl rounded-tl-none bg-slate-950/95 p-4 sm:p-5 shadow-2xl space-y-3.5 dock-magic-border max-h-[calc(100vh-128px)] overflow-y-auto ${
                isFullscreen ? 'dock-fullscreen-highlight' : ''
              } ${isTimerUrgent ? 'dock-ice-cracking' : ''}`}
            >
              {/* Interactive Golden Starlight Cursor Halo, Twinkling Gold Particles, Falling Snowflakes & Cracking Ice Edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none !absolute inset-0 rounded-[inherit] overflow-hidden !z-0"
              >
                {isTimerUrgent && (
                  <div className="absolute inset-0 dock-ice-frost-rim rounded-[inherit]">
                    {/* Top-Left Ice Fracture Web */}
                    <svg
                      viewBox="0 0 110 110"
                      className="absolute top-0 left-0 w-24 h-24 text-sky-200"
                      fill="none"
                    >
                      <path
                        d="M0 0 L28 16 L46 8 M28 16 L22 42 L44 54 M22 42 L6 64 M0 28 L16 32"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.15s', '--crack-delay': '0s' } as React.CSSProperties}
                      />
                      <path
                        d="M14 0 L34 26 L64 22 M34 26 L48 42"
                        stroke="#f0f9ff"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.35s', '--crack-delay': '0.2s' } as React.CSSProperties}
                      />
                    </svg>

                    {/* Top-Right Ice Fracture Web */}
                    <svg
                      viewBox="0 0 110 110"
                      className="absolute top-0 right-0 w-24 h-24 text-sky-200"
                      fill="none"
                    >
                      <path
                        d="M110 0 L80 18 L60 10 M80 18 L88 46 L66 56 M88 46 L104 70 M110 30 L92 34"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.25s', '--crack-delay': '0.15s' } as React.CSSProperties}
                      />
                      <path
                        d="M92 0 L72 28 L48 24 M72 28 L60 44"
                        stroke="#f0f9ff"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.1s', '--crack-delay': '0.4s' } as React.CSSProperties}
                      />
                    </svg>

                    {/* Bottom-Left Ice Fracture Web */}
                    <svg
                      viewBox="0 0 110 110"
                      className="absolute bottom-0 left-0 w-24 h-24 text-sky-200"
                      fill="none"
                    >
                      <path
                        d="M0 110 L26 92 L50 98 M26 92 L18 66 L42 54 M18 66 L4 44 M0 82 L15 76"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.2s', '--crack-delay': '0.3s' } as React.CSSProperties}
                      />
                      <path
                        d="M16 110 L36 82 L62 86"
                        stroke="#f0f9ff"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.3s', '--crack-delay': '0.1s' } as React.CSSProperties}
                      />
                    </svg>

                    {/* Bottom-Right Ice Fracture Web */}
                    <svg
                      viewBox="0 0 110 110"
                      className="absolute bottom-0 right-0 w-24 h-24 text-sky-200"
                      fill="none"
                    >
                      <path
                        d="M110 110 L82 90 L58 98 M82 90 L90 64 L66 52 M90 64 L104 40 M110 80 L94 74"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.08s', '--crack-delay': '0.22s' } as React.CSSProperties}
                      />
                      <path
                        d="M94 110 L74 82 L46 88"
                        stroke="#f0f9ff"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="ice-crack-path"
                        style={{ '--crack-dur': '1.28s', '--crack-delay': '0.45s' } as React.CSSProperties}
                      />
                    </svg>

                    {/* Cracking / Splintering Faceted Ice Crystal Shards around perimeter */}
                    {ICE_CRACK_SHARDS.map((shard, idx) => (
                      <svg
                        key={`ice-shard-${idx}`}
                        viewBox="0 0 24 24"
                        width={shard.size}
                        height={shard.size}
                        className="absolute ice-crystal-shard"
                        style={
                          {
                            top: shard.top,
                            left: shard.left,
                            '--shard-rot': shard.rot,
                            '--shard-dx': shard.dx,
                            '--shard-dy': shard.dy,
                            '--shard-dur': shard.dur,
                            '--shard-delay': shard.delay,
                          } as React.CSSProperties
                        }
                      >
                        <polygon
                          points="12,1 18,9 14,23 6,15"
                          fill="#e0f2fe"
                          fillOpacity="0.92"
                          stroke="#38bdf8"
                          strokeWidth="1.1"
                        />
                        <polyline
                          points="12,1 12,13 18,9"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="0.9"
                        />
                      </svg>
                    ))}
                  </div>
                )}

                <div className="absolute inset-0 dock-starlight-cursor" />
                {DOCK_STAR_PARTICLES.map((p, idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 24 24"
                    width={p.size}
                    height={p.size}
                    className="absolute dock-star-particle text-amber-300 opacity-35 group-hover:opacity-100"
                    style={
                      {
                        top: p.top,
                        left: p.left,
                        '--twinkle-dur': p.dur,
                        '--twinkle-delay': p.delay,
                      } as React.CSSProperties
                    }
                  >
                    <path
                      fill="currentColor"
                      d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z"
                    />
                  </svg>
                ))}
                {DOCK_SNOWFLAKES.map((flake, idx) => (
                  <span
                    key={`flake-${idx}`}
                    className="dock-snowflake"
                    style={
                      {
                        left: flake.left,
                        width: `${flake.size}px`,
                        height: `${flake.size}px`,
                        '--snow-dur': flake.dur,
                        '--snow-delay': flake.delay,
                        '--snow-drift': flake.drift,
                        '--snow-opacity': flake.opacity,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>

              {/* Compact Phase Selector & Camera Bar */}
              <div className="!mt-0 space-y-2 pb-2.5 border-b border-slate-800/90 text-xs">
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {PHASES.map((p) => {
                    const active = p.id === activePhase.id;
                    const stars = progress.starsByPhase[p.id] || 0;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPhase(p.id)}
                        className={`px-2 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        F{p.id} {stars > 0 ? `${stars}★` : ''}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsWorkshopOpen(true)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950 border border-emerald-700 text-emerald-300 hover:bg-emerald-900 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Criar Problema</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCertificateOpen(true)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-950 border border-sky-700 text-sky-300 hover:bg-sky-900 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Certificado</span>
                    </button>
                  </div>

                  {/* 3D Camera Preset Switcher */}
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    <Camera className="w-3.5 h-3.5 text-slate-400 ml-1" />
                    {(
                      [
                        { id: 'overview', label: 'Geral' },
                        { id: 'conveyors', label: 'Esteiras' },
                        { id: 'sleigh', label: 'Trenó' },
                        { id: 'elves', label: 'Duendes' },
                      ] as { id: CameraPreset; label: string }[]
                    ).map((cam) => (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => setCameraPreset(cam.id)}
                        className={`px-2 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          cameraPreset === cam.id
                            ? 'bg-sky-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Animated Elf Avatars (Tico & Teco) + Decomposition Readout */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 shrink-0">
                  <ElfAvatar
                    name="Tico"
                    value={currentProblem.num1}
                    celebrating={celebrating3D}
                    onClick={() => {
                      audioEngine.playClick();
                      setCameraPreset('elves');
                    }}
                  />
                  <span className="font-mono-num text-lg font-extrabold text-amber-400">
                    {currentProblem.operacao}
                  </span>
                  <ElfAvatar
                    name="Teco"
                    value={currentProblem.num2}
                    celebrating={celebrating3D}
                    onClick={() => {
                      audioEngine.playClick();
                      setCameraPreset('elves');
                    }}
                  />
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => audioEngine.speakText(currentProblem.enunciado)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Ler a pergunta em voz alta (Português)"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Ouvir</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      loadNewProblem(activePhase.id, 'Ajudante do Noel');
                    }}
                    disabled={isLoadingProblem || selectedOption !== null || isTimeExpired}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                    title="Embaralhar e sortear outra pergunta"
                  >
                    <Shuffle className={`w-4 h-4 ${isLoadingProblem ? 'animate-spin' : ''}`} />
                    <span>Embaralhar</span>
                  </button>
                </div>
              </div>

              {/* Optional Festive 60-Second Ice Clock Timer */}
              <IceClockTimer
                enabled={isTimerEnabled}
                secondsLeft={timeLeft}
                totalSeconds={QUESTION_TIMER_SECONDS}
                isFrozen={selectedOption !== null || isLoadingProblem}
                isExpired={isTimeExpired}
                onToggle={handleToggleTimer}
              />

              {/* Centered, Highly Visible Question Statement */}
              <div className="space-y-1.5 rounded-xl bg-slate-900/75 border border-slate-800 p-3.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                  <span>{activePhase.bnccCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>1 tentativa por questão</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num text-amber-300">
                    ({c1}+{d1}+{u1}) {currentProblem.operacao} ({c2}+{d2}+{u2})
                  </span>
                </div>

                {isLoadingProblem ? (
                  <p className="text-base sm:text-lg font-medium text-amber-300 py-2">
                    Embaralhando o próximo desafio natalino...
                  </p>
                ) : (
                  <p className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                    {currentProblem.enunciado}
                  </p>
                )}
              </div>

              {/* 4 Shuffled Answer Alternatives (Strictly 1 Attempt per Question) */}
              <div className="grid grid-cols-2 gap-2.5">
                {currentProblem.alternativas.map((option) => {
                  const hasAttempted = selectedOption !== null || isTimeExpired;
                  const isSelected = selectedOption === option;
                  const isCorrect = option === currentProblem.respostaCorreta;

                  let btnClass =
                    'bg-slate-900 border-slate-700 text-white hover:border-amber-400 hover:bg-slate-800';
                  let statusLabel: string | null = null;

                  if (hasAttempted && isCorrect) {
                    btnClass = 'bg-emerald-600 border-emerald-400 text-white';
                    statusLabel = isSelected ? 'Acertou!' : 'Correta';
                  } else if (hasAttempted && isSelected && !isCorrect) {
                    btnClass = 'bg-rose-700 border-rose-400 text-white';
                    statusLabel = 'Sua tentativa';
                  } else if (hasAttempted) {
                    btnClass = 'bg-slate-900/60 border-slate-800 text-slate-500';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isLoadingProblem || hasAttempted}
                      onClick={() => handleAnswerClick(option)}
                      className={`py-3 px-4 rounded-xl border-2 font-mono-num text-2xl font-extrabold transition-all cursor-pointer disabled:cursor-default flex flex-col items-center justify-center ${btnClass}`}
                    >
                      <span>{option}</span>
                      {statusLabel && (
                        <span className="text-[11px] font-sans font-semibold tracking-wide mt-0.5 opacity-95">
                          {statusLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Primary Action Row: Wise Elf AI Tutor (before attempt) OR Next Challenge (after 1 attempt or timeout) */}
              {selectedOption === null && !isTimeExpired ? (
                <button
                  type="button"
                  disabled={isLoadingHint || isLoadingProblem}
                  onClick={() => handleRequestHint(null)}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border-2 border-amber-400/60 text-amber-300 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  <span>{isLoadingHint ? 'Duende Sábio pensando...' : 'Pedir Dica ao Duende Sábio (IA)'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap ${
                    isAnsweredCorrectly
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  <span>
                    {phaseAnsweredCount >= activePhase.targetQuestions
                      ? activePhase.id < 10
                        ? 'Avançar para Próxima Fase'
                        : 'Abrir Certificado Oficial'
                      : 'Próxima Pergunta Embaralhada'}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}

              {/* Wise Elf AI Tutor Banner ("Ajuda do Duende Sábio") with Voice Narration */}
              {wiseElfHint && (
                <div className="flex items-start justify-between gap-3 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-xs sm:text-sm">
                  <div className="flex items-start gap-2 text-slate-100">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      <strong className="text-amber-400">Duende Sábio:</strong> {wiseElfHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => audioEngine.speakText(wiseElfHint)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold shrink-0 cursor-pointer"
                    title="Ouvir a dica do Duende Sábio"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Ouvir</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 5. Bonus Creation Workshop Modal (BNCC EF03MA06 - Elaborar Problemas) */}
      <CreationWorkshopModal
        isOpen={isWorkshopOpen}
        onClose={() => setIsWorkshopOpen(false)}
        studentName={progress.studentName}
        onUseProblemInScene={(customProb) => {
          setCurrentProblem(customProb);
          setSelectedOption(null);
          setIsAnsweredCorrectly(false);
          setIsTimeExpired(false);
          setTimeLeft(QUESTION_TIMER_SECONDS);
          setWiseElfHint(customProb.estrategiaMental || null);
        }}
        onRewardCustomSolve={() => {
          setCelebrating3D(true);
          setTimeout(() => setCelebrating3D(false), 2800);
          triggerConfetti(false);
          setProgress((prev) => ({
            ...prev,
            christmasCoins: prev.christmasCoins + 30,
            customProblemsSolved: prev.customProblemsSolved + 1,
          }));
        }}
      />

      {/* 6. Digital Certificate of Official Santa Helper Modal */}
      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        progress={progress}
        onResetGame={handleResetGame}
      />
    </div>
  );
}
