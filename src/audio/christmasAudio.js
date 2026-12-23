/**
 * 经典圣诞音乐播放系统
 * - 默认内置 Web Audio 梦幻八音盒 + 柔和竖琴和弦串烧：
 *   《We Wish You a Merry Christmas》+《Jingle Bells》+《Silent Night》
 * - 同时支持 config.customMusicUrl 或网页内上传任意本地 MP3 替换播放
 */

const NOTE_FREQ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// [主旋律音符, 时值(拍), 和弦根音(可选)]
const CHRISTMAS_MEDLEY = [
  // ---- We Wish You a Merry Christmas ----
  ['G4', 1, 'G3'],
  ['C5', 1, 'C3'],
  ['C5', 0.5],
  ['D5', 0.5],
  ['C5', 0.5],
  ['B4', 0.5],
  ['A4', 1, 'A3'],
  ['A4', 1],
  ['A4', 1],
  ['D5', 1, 'D3'],
  ['D5', 0.5],
  ['E5', 0.5],
  ['D5', 0.5],
  ['C5', 0.5],
  ['B4', 1, 'G3'],
  ['G4', 1],
  ['G4', 1],
  ['E5', 1, 'C3'],
  ['E5', 0.5],
  ['F5', 0.5],
  ['E5', 0.5],
  ['D5', 0.5],
  ['C5', 1, 'A3'],
  ['A4', 1],
  ['G4', 0.5],
  ['G4', 0.5],
  ['A4', 1, 'F3'],
  ['D5', 1, 'G3'],
  ['B4', 1],
  ['C5', 2.5, 'C3'],
  [null, 0.5],

  // ---- Jingle Bells (副歌温柔八音盒版) ----
  ['E5', 1, 'C3'],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1, 'C3'],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1, 'C3'],
  ['G5', 1],
  ['C5', 1.5],
  ['D5', 0.5],
  ['E5', 3.5, 'C3'],
  [null, 0.5],
  ['F5', 1, 'F3'],
  ['F5', 1],
  ['F5', 1.5],
  ['F5', 0.5],
  ['F5', 1, 'C3'],
  ['E5', 1],
  ['E5', 1],
  ['E5', 0.5],
  ['E5', 0.5],
  ['E5', 1, 'G3'],
  ['D5', 1],
  ['D5', 1],
  ['E5', 1],
  ['D5', 2, 'G3'],
  ['G5', 2],
  ['E5', 1, 'C3'],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1, 'C3'],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1, 'C3'],
  ['G5', 1],
  ['C5', 1.5],
  ['D5', 0.5],
  ['E5', 3.5, 'C3'],
  [null, 0.5],
  ['F5', 1, 'F3'],
  ['F5', 1],
  ['F5', 1.5],
  ['F5', 0.5],
  ['F5', 1, 'C3'],
  ['E5', 1],
  ['E5', 1],
  ['E5', 0.5],
  ['E5', 0.5],
  ['G5', 1, 'G3'],
  ['G5', 1],
  ['F5', 1],
  ['D5', 1],
  ['C5', 3.5, 'C3'],
  [null, 1],

  // ---- Silent Night（平安夜 · 温柔收尾）----
  ['G4', 1.5, 'C3'],
  ['A4', 0.5],
  ['G4', 1],
  ['E4', 3, 'C3'],
  ['G4', 1.5, 'C3'],
  ['A4', 0.5],
  ['G4', 1],
  ['E4', 3, 'C3'],
  ['D5', 2, 'G3'],
  ['D5', 1],
  ['B4', 3, 'G3'],
  ['C5', 2, 'C3'],
  ['C5', 1],
  ['G4', 3, 'C3'],
  ['A4', 2, 'F3'],
  ['A4', 1],
  ['C5', 1.5, 'F3'],
  ['B4', 0.5],
  ['A4', 1],
  ['G4', 1.5, 'C3'],
  ['A4', 0.5],
  ['G4', 1],
  ['E4', 3, 'C3'],
  ['D5', 2, 'G3'],
  ['D5', 1],
  ['F5', 1.5, 'G3'],
  ['D5', 0.5],
  ['B4', 1],
  ['C5', 3, 'C3'],
  ['E5', 3, 'C3'],
  ['C5', 1.5, 'G3'],
  ['G4', 0.5],
  ['E4', 1],
  ['G4', 1.5, 'G3'],
  ['F4', 0.5],
  ['D4', 1],
  ['C4', 4.5, 'C3'],
  [null, 1.5],
];

export function createChristmasAudio(customUrl = '') {
  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let stepIndex = 0;
  let timerId = null;

  let customAudioEl = null;
  let usingCustomTrack = false;

  if (customUrl) {
    setupCustomTrack(customUrl);
  }

  function setupCustomTrack(url) {
    if (customAudioEl) {
      customAudioEl.pause();
    }
    customAudioEl = new Audio(url);
    customAudioEl.loop = true;
    customAudioEl.volume = 0.65;
    usingCustomTrack = true;
  }

  function ensureContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.28;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playMusicBoxNote(freq, durationSec, velocity = 0.75) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;

    // 主体清脆八音盒正弦波 + 轻盈泛音（模拟水晶琴/钢片琴）
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = audioCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.14 * velocity, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.45 * velocity, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.75, durationSec * 1.45));

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + Math.max(0.9, durationSec * 1.6));
    osc2.stop(now + Math.max(0.9, durationSec * 1.6));
  }

  function playWarmPad(rootFreq, durationSec) {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    [1, 1.5, 2].forEach((ratio, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(rootFreq * ratio, now);

      const peak = idx === 0 ? 0.14 : 0.07;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 2.2);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + durationSec * 2.4);
    });
  }

  function scheduleNextStep() {
    if (!isPlaying || usingCustomTrack) return;

    const [note, beats, bass] = CHRISTMAS_MEDLEY[stepIndex];
    const beatDurationMs = 430; // 温柔浪漫的圣诞夜节奏
    const durSec = (beats * beatDurationMs) / 1000;

    if (note && NOTE_FREQ[note]) {
      playMusicBoxNote(NOTE_FREQ[note], durSec, 0.85);
    }
    if (bass && NOTE_FREQ[bass]) {
      playWarmPad(NOTE_FREQ[bass], Math.max(0.9, durSec));
    }

    stepIndex = (stepIndex + 1) % CHRISTMAS_MEDLEY.length;
    timerId = window.setTimeout(scheduleNextStep, beats * beatDurationMs);
  }

  async function start() {
    if (isPlaying) return;
    isPlaying = true;
    if (usingCustomTrack && customAudioEl) {
      try {
        await customAudioEl.play();
        return;
      } catch {
        // 如果自定义外链加载失败，无缝降级回内置八音盒
        usingCustomTrack = false;
      }
    }
    ensureContext();
    scheduleNextStep();
  }

  function pause() {
    isPlaying = false;
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (customAudioEl) {
      customAudioEl.pause();
    }
  }

  function toggle() {
    if (isPlaying) {
      pause();
      return false;
    }
    start();
    return true;
  }

  function playChime() {
    ensureContext();
    playMusicBoxNote(NOTE_FREQ.E5, 0.55, 0.5);
    window.setTimeout(() => playMusicBoxNote(NOTE_FREQ.G5, 0.7, 0.45), 95);
  }

  function playIntroLaunchSound() {
    ensureContext();
    // 复刻开场流星划破夜空升空的上扬魔法水晶琶音
    const arp = ['C4', 'E4', 'G4', 'B4', 'C5', 'E5', 'G5'];
    arp.forEach((n, idx) => {
      window.setTimeout(() => {
        playMusicBoxNote(NOTE_FREQ[n], 0.6, 0.42 + idx * 0.06);
      }, idx * 125);
    });
    // 1.05s 主星绽放瞬间温暖和弦绽放
    window.setTimeout(() => {
      playWarmPad(NOTE_FREQ.C3, 2.2);
      playMusicBoxNote(NOTE_FREQ.A5, 1.5, 0.78);
      playMusicBoxNote(NOTE_FREQ.E5, 1.4, 0.62);
    }, 1050);
  }

  function playGiftOpenSound() {
    ensureContext();
    const notes = ['C5', 'E5', 'G5', 'A5'];
    notes.forEach((n, idx) => {
      window.setTimeout(() => {
        playMusicBoxNote(NOTE_FREQ[n], 0.65, 0.55);
      }, idx * 80);
    });
  }

  function setCustomAudioFile(file) {
    const objectUrl = URL.createObjectURL(file);
    const wasPlaying = isPlaying;
    pause();
    setupCustomTrack(objectUrl);
    if (wasPlaying) {
      start();
    }
  }

  return {
    start,
    pause,
    toggle,
    playChime,
    playIntroLaunchSound,
    playGiftOpenSound,
    setCustomAudioFile,
    get isPlaying() {
      return isPlaying;
    },
  };
}
