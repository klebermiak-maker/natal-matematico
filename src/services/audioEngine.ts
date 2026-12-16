// Procedural Web Audio API synthesizer + Web Speech API (pt-BR) Voice Narration

class NatalAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isMusicPlaying: boolean = false;
  private musicTimer: number | null = null;
  private noteIndex: number = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopBackgroundMusic();
      this.stopSpeech();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Efeito sonoro realista de Sinos de Natal (sinos metálicos + guizos de trenó)
  public playChristmasBells() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.85, now);
    masterGain.connect(ctx.destination);

    // 1. Sinos metálicos natalinos (carilhão/handbells com parciais inarmônicos)
    const bellNotes = [
      { freq: 1046.5, time: 0.0, decay: 0.65, vol: 0.14 },  // C6
      { freq: 1318.51, time: 0.09, decay: 0.72, vol: 0.15 }, // E6
      { freq: 1567.98, time: 0.18, decay: 0.85, vol: 0.16 }, // G6
      { freq: 2093.0, time: 0.28, decay: 1.05, vol: 0.14 },  // C7 (brilho final)
    ];

    bellNotes.forEach(({ freq, time, decay, vol }) => {
      const startTime = now + time;
      // Parciais típicos de sino metálico: fundamental, oitava, parcial metálico 2.76x e brilho 4.07x
      const partials = [
        { ratio: 1.0, amp: 1.0, len: decay },
        { ratio: 2.0, amp: 0.52, len: decay * 0.78 },
        { ratio: 2.756, amp: 0.26, len: decay * 0.52 },
        { ratio: 4.07, amp: 0.14, len: decay * 0.35 },
      ];

      partials.forEach(({ ratio, amp, len }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, startTime);

        gain.gain.setValueAtTime(0.0005, startTime);
        gain.gain.linearRampToValueAtTime(vol * amp, startTime + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0004, startTime + len);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(startTime);
        osc.stop(startTime + len + 0.03);
      });
    });

    // 2. Guizos de trenó do Noel (sleigh bells: rajadas rítmicas de ruído metálico + micro-sinos agudos)
    const shakeTimes = [0.0, 0.11, 0.22, 0.34];
    const bufferLength = Math.floor(ctx.sampleRate * 0.09);
    const noiseBuffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLength; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }

    shakeTimes.forEach((offset, idx) => {
      const shakeStart = now + offset;
      const intensity = idx === shakeTimes.length - 1 ? 0.18 : 0.13;

      // Ruído filtrado em bandas agudas de bronze/latão
      const bands = [6200, 8600, 11200];
      bands.forEach((centerFreq, bIdx) => {
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(centerFreq, shakeStart);
        filter.Q.setValueAtTime(14 + bIdx * 4, shakeStart);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0005, shakeStart);
        gain.gain.linearRampToValueAtTime(intensity / (bIdx + 1), shakeStart + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0004, shakeStart + 0.085);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        noise.start(shakeStart);
        noise.stop(shakeStart + 0.09);
      });

      // Micro-tilintares metálicos dos guizos
      const jingleFreqs = [3520, 4698.6, 5587.6];
      jingleFreqs.forEach((jf, jIdx) => {
        const t = shakeStart + jIdx * 0.012;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(jf + (idx % 2) * 180, t);

        gain.gain.setValueAtTime(0.0004, t);
        gain.gain.linearRampToValueAtTime(0.032, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0003, t + 0.14);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(t);
        osc.stop(t + 0.15);
      });
    });
  }

  // Sinos mágicos encantados ao acertar cada alternativa correta (sinos natalinos + celesta FM + cascata mágica)
  public playMagicalBells() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Mantém o toque natalino dos sinos metálicos e guizos de trenó
    this.playChristmasBells();

    const now = ctx.currentTime;
    const magicGain = ctx.createGain();
    magicGain.gain.setValueAtTime(0.85, now);
    magicGain.connect(ctx.destination);

    // 1. Sinos de celesta mágica com síntese FM e par detuned etéreo (acorde Cmaj9 encantado)
    const enchantedChimeNotes = [
      { freq: 1046.5, t: 0.02, decay: 0.9, vol: 0.085 },  // C6
      { freq: 1318.51, t: 0.09, decay: 0.95, vol: 0.085 }, // E6
      { freq: 1567.98, t: 0.16, decay: 1.05, vol: 0.09 },  // G6
      { freq: 1975.53, t: 0.23, decay: 1.15, vol: 0.08 },  // B6 (toque mágico luminoso)
      { freq: 2349.32, t: 0.31, decay: 1.25, vol: 0.075 }, // D7 (9ª cintilante)
    ];

    enchantedChimeNotes.forEach(({ freq, t, decay, vol }) => {
      const startTime = now + t;

      // Oscilador modulador FM para timbre de sino de cristal mágico
      const modOsc = ctx.createOscillator();
      const modGain = ctx.createGain();
      modOsc.type = 'sine';
      modOsc.frequency.setValueAtTime(freq * 2.5, startTime);
      modGain.gain.setValueAtTime(freq * 0.42, startTime);
      modGain.gain.exponentialRampToValueAtTime(1.0, startTime + 0.18);

      // Par de portadoras levemente desafinadas (+/- 3.5 Hz) para cintilação etérea
      [-3.5, 3.5].forEach((detuneHz) => {
        const carrier = ctx.createOscillator();
        const gain = ctx.createGain();

        carrier.type = 'sine';
        carrier.frequency.setValueAtTime(freq + detuneHz, startTime);
        modGain.connect(carrier.frequency);

        gain.gain.setValueAtTime(0.0004, startTime);
        gain.gain.linearRampToValueAtTime(vol * 0.55, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0003, startTime + decay);

        carrier.connect(gain);
        gain.connect(magicGain);

        carrier.start(startTime);
        carrier.stop(startTime + decay + 0.04);
      });

      modOsc.connect(modGain);
      modOsc.start(startTime);
      modOsc.stop(startTime + 0.22);
    });

    // 2. Cascata de poeira estelar / sinos de fada ascendentes (brilho mágico final)
    const stardustCascade = [2093.0, 2349.32, 2637.02, 3135.96, 3520.0, 4186.01];
    stardustCascade.forEach((freq, idx) => {
      const startTime = now + 0.24 + idx * 0.048;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0003, startTime);
      gain.gain.linearRampToValueAtTime(0.042, startTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.00025, startTime + 0.52);

      osc.connect(gain);
      gain.connect(magicGain);

      osc.start(startTime);
      osc.stop(startTime + 0.55);
    });
  }

  // Sinos natalinos mágicos ao acertar
  public playSuccessChime() {
    this.playMagicalBells();
  }

  // Som suave e acolhedor ao errar (sem assustar a criança)
  public playGentleWrong() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [329.63, 293.66]; // E4 -> D4 suave como marimba
    notes.forEach((freq, idx) => {
      const startTime = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.1, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  // Clique leve nos botões
  public playClick() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Som cristalino suave de tique de gelo nos últimos segundos do temporizador
  public playIceTick() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2637.02, now); // E7 cristalino
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0004, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Brilho cristalino ao ativar o Relógio de Gelo
  public playIceActivate() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [1567.98, 2093.0, 2637.02].forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0005, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  // Fanfarra natalina ao concluir uma fase
  public playPhaseFanfare() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0, d: 0.16 },
      { f: 659.25, t: 0.14, d: 0.16 },
      { f: 783.99, t: 0.28, d: 0.16 },
      { f: 1046.5, t: 0.42, d: 0.45 },
      { f: 987.77, t: 0.72, d: 0.16 },
      { f: 1046.5, t: 0.88, d: 0.65 },
    ];

    melody.forEach((note) => {
      const startTime = now + note.t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.15, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + note.d);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + note.d + 0.02);
    });
  }

  // Comemoração especial com aplausos de duendes e gritos alegres ao acertar todas as questões de uma fase
  public playElfApplauseCelebration() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.88, now);
    masterGain.connect(ctx.destination);

    // Buffer de ruído branco curto reutilizável para cada palma
    const clapLen = Math.floor(ctx.sampleRate * 0.055);
    const clapBuffer = ctx.createBuffer(1, clapLen, ctx.sampleRate);
    const data = clapBuffer.getChannelData(0);
    for (let i = 0; i < clapLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // 1. Coro de aplausos de duendes (38 palmas leves e agudas em onda natural de 2,1s)
    const clapCount = 38;
    for (let i = 0; i < clapCount; i++) {
      // Distribuição orgânica com pico entre 0.25s e 1.45s
      const progress = i / clapCount;
      const jitter = (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.07;
      const startTime = now + progress * 1.85 + jitter;

      // Envelope de volume do coro (sobe rápido, sustenta e desvanece alegremente)
      const crowdEnv =
        progress < 0.15
          ? 0.45 + (progress / 0.15) * 0.55
          : progress > 0.72
          ? Math.max(0.18, (1 - progress) / 0.28)
          : 1.0;

      // Duplo micro-estalo típico de palma real
      [0, 0.0085].forEach((microOffset, hitIdx) => {
        const t = startTime + microOffset;
        const src = ctx.createBufferSource();
        src.buffer = clapBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        // Faixa ligeiramente aguda (1350Hz–2550Hz) para soar como mãozinhas de duendes
        const centerFreq = 1350 + ((i * 211 + hitIdx * 370) % 1200);
        bp.frequency.setValueAtTime(centerFreq, t);
        bp.Q.setValueAtTime(2.4 + (i % 3) * 0.6, t);

        const gain = ctx.createGain();
        const peak = (hitIdx === 0 ? 0.095 : 0.065) * crowdEnv;
        gain.gain.setValueAtTime(0.0004, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.042);

        src.connect(bp);
        bp.connect(gain);
        gain.connect(masterGain);

        src.start(t);
        src.stop(t + 0.048);
      });
    }

    // 2. Comemorações alegres dos duendes ("Iuhu! / Viva!" com formante vocal agudo e glide ascendente)
    const elfCheers = [
      { t: 0.18, fStart: 620, fEnd: 1120, dur: 0.24, vol: 0.075 },
      { t: 0.48, fStart: 700, fEnd: 1280, dur: 0.26, vol: 0.08 },
      { t: 0.78, fStart: 590, fEnd: 1040, dur: 0.22, vol: 0.07 },
      { t: 1.08, fStart: 760, fEnd: 1380, dur: 0.28, vol: 0.085 },
      { t: 1.42, fStart: 680, fEnd: 1240, dur: 0.25, vol: 0.07 },
    ];

    elfCheers.forEach((cheer) => {
      const startTime = now + cheer.t;
      const osc = ctx.createOscillator();
      const formant = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(cheer.fStart, startTime);
      osc.frequency.exponentialRampToValueAtTime(cheer.fEnd, startTime + cheer.dur * 0.75);
      osc.frequency.exponentialRampToValueAtTime(cheer.fEnd * 0.94, startTime + cheer.dur);

      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(1650, startTime);
      formant.Q.setValueAtTime(3.2, startTime);

      gain.gain.setValueAtTime(0.0005, startTime);
      gain.gain.linearRampToValueAtTime(cheer.vol, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, startTime + cheer.dur);

      osc.connect(formant);
      formant.connect(gain);
      gain.connect(masterGain);

      osc.start(startTime);
      osc.stop(startTime + cheer.dur + 0.02);
    });

    // 3. Cascata festiva de sininhos dourados coroando a fase perfeita
    const flourish = [783.99, 987.77, 1174.66, 1567.98, 2093.0];
    flourish.forEach((freq, idx) => {
      const t = now + 0.08 + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0005, t);
      gain.gain.linearRampToValueAtTime(0.085, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0004, t + 0.55);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  // Caixinha de música natalina suave ao fundo
  public startBackgroundMusic() {
    if (this.isMuted || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isMusicPlaying = true;
    // Melodia estilo caixinha de música (Jingle Bells suave em Dó Maior)
    const sequence = [
      659.25, 659.25, 659.25, 0,
      659.25, 659.25, 659.25, 0,
      659.25, 783.99, 523.25, 587.33,
      659.25, 0, 0, 0,
      698.46, 698.46, 698.46, 698.46,
      698.46, 659.25, 659.25, 659.25,
      659.25, 587.33, 587.33, 659.25,
      587.33, 0, 783.99, 0,
    ];

    const playStep = () => {
      if (!this.isMusicPlaying || this.isMuted) return;
      const activeCtx = this.ensureContext();
      if (activeCtx) {
        const freq = sequence[this.noteIndex % sequence.length];
        this.noteIndex++;
        if (freq > 0) {
          const now = activeCtx.currentTime;
          const osc = activeCtx.createOscillator();
          const gain = activeCtx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.0005, now);
          gain.gain.exponentialRampToValueAtTime(0.025, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.34);

          osc.connect(gain);
          gain.connect(activeCtx.destination);
          osc.start(now);
          osc.stop(now + 0.36);
        }
      }
      this.musicTimer = window.setTimeout(playStep, 360);
    };

    playStep();
  }

  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public toggleBackgroundMusic(): boolean {
    if (this.isMusicPlaying) {
      this.stopBackgroundMusic();
      return false;
    } else {
      this.isMuted = false;
      this.startBackgroundMusic();
      return true;
    }
  }

  public isBackgroundMusicActive(): boolean {
    return this.isMusicPlaying && !this.isMuted;
  }

  // Narração por Voz (Text-to-Speech Web Speech API pt-BR)
  public speakText(text: string, onEnd?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();

    const cleaned = text
      .replace(/\+/g, ' mais ')
      .replace(/-/g, ' menos ')
      .replace(/=/g, ' igual a ');

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.98;
    utterance.pitch = 1.08;

    const voices = window.speechSynthesis.getVoices();
    const ptVoice =
      voices.find((v) => v.lang.toLowerCase().includes('pt-br') && v.name.toLowerCase().includes('google')) ||
      voices.find((v) => v.lang.toLowerCase().includes('pt-br')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('pt'));

    if (ptVoice) {
      utterance.voice = ptVoice;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioEngine = new NatalAudioEngine();
