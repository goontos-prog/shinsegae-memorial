// 브라우저 기반 고인 음성 재생 & 맥락형 육성 답장 오디오 엔진

export interface PlaybackCallbacks {
  onProgress: (ratio: number) => void;
  onEnd: () => void;
}

class VoiceAudioController {
  private audioCtx: AudioContext | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private timerId: number | null = null;
  private active = false;

  stop() {
    this.active = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.currentTime = 0;
      this.htmlAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }

  private playWarmAmbientPad(durationSec: number) {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      this.audioCtx = ctx;

      const freqs = [174.61, 220.0, 261.63, 329.63];
      const now = ctx.currentTime;

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.012, now + 1.1);
        gain.gain.setValueAtTime(0.01, Math.max(now + 1.2, now + durationSec - 1.4));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.1);
      });
    } catch {
      // 오디오 컨텍스트 제한 시 무시
    }
  }

  playMessage(
    options: {
      transcript: string;
      timbre: "warm-baritone" | "gentle-alto" | "calm-tenor";
      uploadedAudioDataUrl?: string;
      synthesizedAudioDataUrl?: string;
      preferTranscriptSpeech?: boolean;
    },
    callbacks: PlaybackCallbacks
  ) {
    this.stop();
    this.active = true;

    // 1. 서버에서 합성된 뉴럴 육성 답장 오디오(WAV) 또는 업로드 오디오 재생
    const directAudioUrl =
      options.synthesizedAudioDataUrl ||
      (!options.preferTranscriptSpeech ? options.uploadedAudioDataUrl : undefined);

    if (directAudioUrl) {
      const audio = new Audio(directAudioUrl);
      this.htmlAudio = audio;
      this.playWarmAmbientPad(15);

      audio.ontimeupdate = () => {
        if (!this.active) return;
        const dur = audio.duration || 12;
        callbacks.onProgress(Math.min(1, audio.currentTime / dur));
      };
      audio.onended = () => {
        this.stop();
        callbacks.onProgress(1);
        callbacks.onEnd();
      };
      audio.onerror = () => {
        this.stop();
        callbacks.onEnd();
      };
      audio.play().catch(() => {
        this.stop();
        callbacks.onEnd();
      });
      return;
    }

    // 2. 업로드된 음색 프로필(음역대·호흡 속도)에 조율된 한국어 음성 발화 + 앰비언트 화음
    const estimatedSec = Math.max(8, Math.min(22, Math.round(options.transcript.length * 0.15)));
    this.playWarmAmbientPad(estimatedSec);

    let speechEnded = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(options.transcript);
        utter.lang = "ko-KR";
        utter.rate = options.timbre === "warm-baritone" ? 0.85 : 0.89;
        utter.pitch =
          options.timbre === "gentle-alto"
            ? 1.08
            : options.timbre === "warm-baritone"
            ? 0.82
            : 0.93;
        const voices = window.speechSynthesis.getVoices();
        const koVoice = voices.find((v) => v.lang.includes("ko"));
        if (koVoice) utter.voice = koVoice;

        utter.onend = () => {
          speechEnded = true;
        };
        window.speechSynthesis.speak(utter);
      } catch {
        // TTS 미지원 환경 폴백
      }
    }

    const startedAt = Date.now();
    this.timerId = window.setInterval(() => {
      if (!this.active) return;
      const elapsed = (Date.now() - startedAt) / 1000;
      const ratio = Math.min(1, elapsed / estimatedSec);
      callbacks.onProgress(ratio);
      if (ratio >= 1 || (speechEnded && ratio > 0.6)) {
        this.stop();
        callbacks.onProgress(1);
        callbacks.onEnd();
      }
    }, 120);
  }
}

export const voiceController = new VoiceAudioController();

export function inspectAudioFile(
  file: File
): Promise<{ durationSec: number; dataUrl?: string }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const tempAudio = new Audio(objectUrl);

    const finalize = (dur: number) => {
      URL.revokeObjectURL(objectUrl);
      if (file.size <= 2_000_000) {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            durationSec: dur,
            dataUrl: typeof reader.result === "string" ? reader.result : undefined,
          });
        };
        reader.onerror = () => resolve({ durationSec: dur });
        reader.readAsDataURL(file);
      } else {
        resolve({ durationSec: dur });
      }
    };

    tempAudio.onloadedmetadata = () => {
      const d = Number.isFinite(tempAudio.duration)
        ? Math.max(1, Math.round(tempAudio.duration))
        : 42;
      finalize(d);
    };
    tempAudio.onerror = () => {
      finalize(42);
    };
  });
}
