import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import './style.css';
import { GIFT_CONFIG } from './config/giftConfig.js';
import { createMagicTreeSystem } from './scene/createMagicTree.js';
import { createWinterAuroraWorld } from './scene/createWinterAuroraWorld.js';
import { createTreeDecorationsSystem } from './scene/createTreeDecorations.js';
import { createOrnamentsSystem } from './scene/createOrnaments.js';
import { createFireworksSystem } from './scene/createFireworksAndText.js';
import { createChristmasAudio } from './audio/christmasAudio.js';
import { createModalSystem } from './ui/modalView.js';

// ================= DOM 引用 =================
const container = document.getElementById('scene-container');
const openingOverlay = document.getElementById('opening-overlay');
const openingTopCenterEl = document.getElementById('opening-top-center');
const hudLayer = document.getElementById('hud-layer');
const heroSubtitleEl = document.getElementById('hero-subtitle');
const storyMerry = document.getElementById('story-merry');
const storyMerrySubEl = document.getElementById('story-merry-sub');
const storyCaption = document.getElementById('story-caption');

// 同步 GIFT_CONFIG 文案到页面 DOM
if (openingTopCenterEl && GIFT_CONFIG.daysKnown) {
  openingTopCenterEl.textContent = `认识你的第 ${GIFT_CONFIG.daysKnown} 天`;
}
if (heroSubtitleEl && GIFT_CONFIG.heroSubtitle) heroSubtitleEl.textContent = GIFT_CONFIG.heroSubtitle;
if (storyMerrySubEl && GIFT_CONFIG.storyMerrySub) storyMerrySubEl.textContent = GIFT_CONFIG.storyMerrySub;

const btnReplay = document.getElementById('btn-replay');
const btnMusic = document.getElementById('btn-music');
const btnGesture = document.getElementById('btn-gesture');
const btnModeToggle = document.getElementById('btn-mode-toggle');
const modeToggleLabel = document.getElementById('mode-toggle-label');
const btnGiftsDrawer = document.getElementById('btn-gifts-drawer');
const btnPhotoManager = document.getElementById('btn-photo-manager');

const statusToast = document.getElementById('status-toast');
const gesturePanel = document.getElementById('gesture-panel');
const gestureVideo = document.getElementById('gesture-video');
const gestureCanvas = document.getElementById('gesture-canvas');
const gestureStatusText = document.getElementById('gesture-status-text');
const btnCloseGesture = document.getElementById('btn-close-gesture');

const modalBackdrop = document.getElementById('modal-backdrop');
const modalContent = document.getElementById('modal-content');
const photoUploadInput = document.getElementById('photo-upload-input');
const musicUploadInput = document.getElementById('music-upload-input');

// ================= Toast 轻提示 =================
let toastTimer = null;
function showToast(text, duration = 2800) {
  statusToast.textContent = text;
  statusToast.classList.add('visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    statusToast.classList.remove('visible');
  }, duration);
}

// ================= Three.js 场景 + RoomEnvironment 真实 PBR 反射 + 胶片 Bloom =================
const scene = new THREE.Scene();

const DEFAULT_CAM_POS = new THREE.Vector3(0, 3.6, 23.2);
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0.05, 0);

const camera = new THREE.PerspectiveCamera(
  44,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);
camera.position.copy(DEFAULT_CAM_POS);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
container.appendChild(renderer.domElement);

// 克制真实的 RoomEnvironment 环境反射：赋予玫瑰金彩球、丝带与玻璃真实高光而不泛白
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.55;
pmrem.dispose();

// 影棚级三点明暗布光：在高级玫瑰丝绒礼盒、3D彩球与挂件上雕出清晰立体光影，彻底防过曝
const ambientLight = new THREE.AmbientLight('#ffe0f0', 0.28);
scene.add(ambientLight);

const keyDirLight = new THREE.DirectionalLight('#fff2e0', 1.65);
keyDirLight.position.set(7.5, 11.0, 12.0);
scene.add(keyDirLight);

const pinkRimLight = new THREE.PointLight('#ff8ac4', 1.45, 36);
pinkRimLight.position.set(-7.5, 3.0, -5.5);
scene.add(pinkRimLight);

const coolFillLight = new THREE.DirectionalLight('#b596e8', 0.48);
coolFillLight.position.set(-9.0, 2.0, 8.0);
scene.add(coolFillLight);

// 高阈值电影 Bloom（threshold=0.85）：手机小屏自动柔和收敛防泛白，桌面保持原样
const isCompactScreen = window.innerWidth < 680;
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  isCompactScreen ? 0.22 : 0.36,
  isCompactScreen ? 0.42 : 0.52,
  isCompactScreen ? 0.92 : 0.85
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 8.5;
controls.maxDistance = 34;
controls.minPolarAngle = Math.PI * 0.2;
controls.maxPolarAngle = Math.PI * 0.68;
controls.target.copy(DEFAULT_CAM_TARGET);
controls.autoRotate = false;
controls.autoRotateSpeed = 0.52;

// ================= 构建核心 3D 魔法系统（暗夜散景 + 7.5万绒雪松枝圣诞树 + 珠宝挂饰） =================
const winterWorld = createWinterAuroraWorld(scene);
const magicTree = createMagicTreeSystem(scene);
const treeDecorations = createTreeDecorationsSystem(magicTree.root, magicTree.branchTips);
const ornaments = createOrnamentsSystem(magicTree.root, GIFT_CONFIG, magicTree.branchTips);
const fireworks = createFireworksSystem(scene);

// 让首帧 3D 水晶星与开场封面零等待先上屏，再在后台静默预热 GPU Shader 并错峰预加载 9 张照片
let precompiled = false;
function scheduleBackgroundWarmup() {
  if (precompiled) return;
  precompiled = true;
  const runWarmup = () => {
    const prevVis = [];
    scene.traverse((obj) => {
      prevVis.push([obj, obj.visible]);
      obj.visible = true;
    });
    renderer.compile(scene, camera);
    prevVis.forEach(([obj, v]) => {
      obj.visible = v;
    });
    ornaments.preloadPhotos();
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(runWarmup, { timeout: 1200 });
  } else {
    window.setTimeout(runWarmup, 420);
  }
}
requestAnimationFrame(() => requestAnimationFrame(scheduleBackgroundWarmup));

let currentMode = 'tree';
let currentMorph = 0.0;
let targetMorph = 0.0;

// 5 段式电影剧情状态机：'idle' | 'playing' | 'interactive'
let storyPhase = 'idle';
let storyElapsed = 0;
let firedFlags = {};
let ambientFireworkTimer = 0;

function resetStoryFlags() {
  firedFlags = {
    musicStarted: false,
    fw1: false,
    fw2: false,
    fw3: false,
    fw4: false,
    fwWish: false,
    merryShown: false,
    wishShown: false,
    heardShown: false,
    hudShown: false,
    captionHidden: false,
    hintAutoHidden: false,
  };
}
resetStoryFlags();

function setSceneMode(mode, notify = false) {
  if (mode === currentMode) return;
  currentMode = mode;
  targetMorph = mode === 'galaxy' ? 1 : 0;

  if (mode === 'galaxy') {
    btnModeToggle.classList.add('active');
    modeToggleLabel.textContent = '聚合圣诞树';
    controls.autoRotateSpeed = 0.34;
    if (notify) showToast('星河已展开 · 点击任意照片、来信与礼盒');
  } else {
    btnModeToggle.classList.remove('active');
    modeToggleLabel.textContent = '星河绽放';
    controls.autoRotateSpeed = 0.52;
    if (notify) showToast('已聚拢为祎祎的专属粉白圣诞树');
  }
}

// ================= 圣诞经典音乐 =================
const audio = createChristmasAudio(GIFT_CONFIG.customMusicUrl);

function syncMusicButton() {
  btnMusic.classList.toggle('active', audio.isPlaying);
}

// ================= 浪漫互动弹窗 =================
const modal = createModalSystem({
  backdropEl: modalBackdrop,
  contentEl: modalContent,
  config: GIFT_CONFIG,
  onSelectPhoto: (photo) => {
    audio.playChime();
    modal.showPhoto(photo);
  },
  onSelectLetter: (letter) => {
    audio.playChime();
    modal.showLetter(letter);
  },
  onSelectGift: (gift) => {
    audio.playGiftOpenSound();
    ornaments.triggerGiftOpen(gift.id);
    modal.showGift(gift);
    if (gift.id === 'gift-star') {
      setSceneMode('galaxy', false);
    }
  },
  onTriggerPhotoUpload: () => {
    photoUploadInput.value = '';
    photoUploadInput.click();
  },
  onTriggerMusicUpload: () => {
    musicUploadInput.value = '';
    musicUploadInput.click();
  },
});

// ================= 上传自定义照片墙 & MP3 音乐 =================
photoUploadInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;

  const limit = Math.min(files.length, GIFT_CONFIG.photos.length);
  for (let i = 0; i < limit; i++) {
    const file = files[i];
    const dataUrl = await readFileAsDataUrl(file);
    const targetPhoto = GIFT_CONFIG.photos[i];
    const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 14);
    ornaments.updatePhotoImage(targetPhoto.id, dataUrl, cleanName || targetPhoto.title);
  }
  modal.showPhotoManager();
  showToast(`已成功将 ${limit} 张专属照片挂上圣诞树 📸`);
});

musicUploadInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  audio.setCustomAudioFile(file);
  if (!audio.isPlaying) {
    audio.start();
  }
  syncMusicButton();
  showToast(`🎵 正在播放自定义圣诞曲：${file.name}`);
});

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ================= 射线点击与悬停交互 =================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
let hoveredMeta = null;
let giftModalTimer = null;

function getHitInteractable(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const roots = ornaments.interactables.map((item) => item.group);
  const hits = raycaster.intersectObjects(roots, true);
  for (const hit of hits) {
    if (hit.object.userData?.interactable) {
      return hit.object.userData.interactable;
    }
  }
  return null;
}

function openInteractable(meta) {
  if (!meta) return;
  if (meta.type === 'photo') {
    audio.playChime();
    modal.showPhoto(meta.data);
  } else if (meta.type === 'letter') {
    audio.playChime();
    modal.showLetter(meta.data);
  } else if (meta.type === 'gift') {
    const wasOpened = meta.opened;
    audio.playGiftOpenSound();
    ornaments.triggerGiftOpen(meta.id);

    if (giftModalTimer) clearTimeout(giftModalTimer);
    if (!wasOpened) {
      showToast(`🎁 正在拆开高定礼盒：${meta.data.name} ✨`, 1900);
      giftModalTimer = window.setTimeout(() => {
        modal.showGift(meta.data);
      }, 720);
    } else {
      modal.showGift(meta.data);
    }
  }
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (storyPhase !== 'interactive' || modal.isOpen) return;
  const hit = getHitInteractable(e.clientX, e.clientY);
  if (hoveredMeta && hoveredMeta !== hit) {
    hoveredMeta.hovered = false;
  }
  hoveredMeta = hit;
  if (hit) {
    hit.hovered = true;
    renderer.domElement.style.cursor = 'pointer';
  } else {
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (storyPhase !== 'interactive' || modal.isOpen) return;
  const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (moved > 7) return;
  const hit = getHitInteractable(e.clientX, e.clientY);
  if (hit) {
    openInteractable(hit);
  }
});

// ================= 摄像头手势控制（按需动态懒加载，绝不拖慢首屏加载！） =================
let gestureRotVelocity = 0;
let gesture = null;
let gestureLoading = false;

async function ensureGestureController() {
  if (gesture) return gesture;
  if (gestureLoading) return null;
  gestureLoading = true;
  gestureStatusText.textContent = '加载手势引擎...';
  try {
    const { createGestureController } = await import('./interaction/gestureControl.js');
    gesture = createGestureController({
      videoEl: gestureVideo,
      canvasEl: gestureCanvas,
      statusEl: gestureStatusText,
      onModeChange: (mode) => {
        if (storyPhase !== 'interactive' || modal.isOpen) return;
        setSceneMode(mode, true);
      },
      onRotate: (dx) => {
        if (storyPhase !== 'interactive' || modal.isOpen) return;
        // 将平滑水平手势位移转为带物理惯性的水平旋转角速度（不改相机高度，绝不抖动回弹）
        gestureRotVelocity = THREE.MathUtils.clamp(
          gestureRotVelocity * 0.58 + dx * 36.0,
          -4.6,
          4.6
        );
      },
      onPinch: () => {
        if (storyPhase !== 'interactive') return;
        if (modal.isOpen) {
          modal.close();
          return;
        }
        const closest = findCenterMostInteractable();
        if (closest) {
          openInteractable(closest);
        }
      },
      onStatusToast: (msg) => showToast(msg, 3400),
    });
    return gesture;
  } catch (err) {
    console.warn('Gesture module load error:', err);
    showToast('手势模块加载失败，可继续使用触屏/鼠标畅玩', 3000);
    return null;
  } finally {
    gestureLoading = false;
  }
}

function findCenterMostInteractable() {
  const proj = new THREE.Vector3();
  let best = null;
  let bestScore = Infinity;

  for (const item of ornaments.interactables) {
    item.group.getWorldPosition(proj);
    proj.project(camera);
    if (proj.z > 1) continue;
    const screenDist = Math.hypot(proj.x, proj.y);
    const score = screenDist + proj.z * 0.25;
    if (score < bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

// ================= 开场触发与重播 =================
function beginStorySequence() {
  ornaments.preloadPhotos();
  modal.close();
  openingOverlay.classList.add('dismissed');
  hudLayer.classList.add('hidden');
  heroSubtitleEl?.classList.remove('auto-hidden');
  storyMerry.classList.add('hidden');
  storyCaption.classList.add('hidden');

  setSceneMode('tree', false);
  currentMorph = 0;
  targetMorph = 0;
  ornaments.resetGifts();
  magicTree.root.rotation.y = 0;
  camera.position.copy(DEFAULT_CAM_POS);
  controls.target.copy(DEFAULT_CAM_TARGET);
  controls.autoRotate = false;

  resetStoryFlags();
  storyPhase = 'playing';
  storyElapsed = 0;
  ambientFireworkTimer = 0;

  audio.playIntroLaunchSound();
}

openingOverlay.addEventListener('click', () => {
  if (storyPhase !== 'idle') return;
  beginStorySequence();
});

openingOverlay.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && storyPhase === 'idle') {
    e.preventDefault();
    beginStorySequence();
  }
});

btnReplay.addEventListener('click', () => {
  beginStorySequence();
});

btnMusic.addEventListener('click', () => {
  const playing = audio.toggle();
  syncMusicButton();
  showToast(playing ? '🎵 圣诞八音盒已开启' : '🔇 音乐已暂停', 1800);
});

btnGesture.addEventListener('click', async () => {
  if (gesture?.active) {
    gesture.stop();
    gesturePanel.classList.add('hidden');
    btnGesture.classList.remove('active');
    showToast('已关闭摄像头手势，继续使用鼠标/触屏操控', 2000);
  } else {
    gesturePanel.classList.remove('hidden');
    btnGesture.classList.add('active');
    const ctrl = await ensureGestureController();
    const ok = ctrl ? await ctrl.start() : false;
    if (!ok) {
      gesturePanel.classList.add('hidden');
      btnGesture.classList.remove('active');
    }
  }
});

btnCloseGesture.addEventListener('click', () => {
  gesture?.stop();
  gesturePanel.classList.add('hidden');
  btnGesture.classList.remove('active');
});

btnModeToggle.addEventListener('click', () => {
  audio.playChime();
  setSceneMode(currentMode === 'tree' ? 'galaxy' : 'tree', true);
});

btnGiftsDrawer.addEventListener('click', () => {
  audio.playChime();
  modal.showGiftsDrawer();
});

btnPhotoManager.addEventListener('click', () => {
  audio.playChime();
  modal.showPhotoManager();
});

// ================= 自适应窗口大小 =================
function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const compact = w < 680;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.resolution.set(w, h);
  bloomPass.strength = compact ? 0.22 : 0.36;
  bloomPass.radius = compact ? 0.42 : 0.52;
  bloomPass.threshold = compact ? 0.92 : 0.85;
}
window.addEventListener('resize', handleResize);

// ================= 主渲染动画循环（纯净电影级 5 段剧情，无粒子文字） =================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const stageState = {
    heroStarStage: 'idle',
    heroStarProgress: 0,
    heroGlobalU: 0,
    drawProgress: 0,
    groundReveal: 0,
    aspect: camera.aspect,
  };

  // 随剧情层层苏醒的电影雪夜世界参数
  const winterState = {
    worldReveal: 0,
    auroraReveal: 0,
    snowDensity: 0.25,
  };

  const fwSideX = THREE.MathUtils.clamp(camera.aspect * 3.8, 2.7, 6.6);
  const fwHighY = camera.aspect >= 1.15 ? 3.1 : 3.9;

  let ornamentReveal = 0;
  let giftPopElapsed = -1;

  if (storyPhase === 'idle') {
    stageState.heroStarStage = 'idle';
    winterState.worldReveal = 0;
    winterState.auroraReveal = 0;
    winterState.snowDensity = 0.26;
  } else if (storyPhase === 'playing') {
    storyElapsed += delta;

    // 统一连续时间参数 heroGlobalU ∈ [0, 1]（0.00s ~ 4.25s 一镜到底无缝衔接）
    const FLY_DUR = 1.15;
    const DRAW_END_T = 3.6;
    const CROWN_END_T = 4.25;

    // Act 1 (0.00s ~ 1.15s): 中央 3D 水晶八角星启程，丝滑切入树顶螺旋起点（零跳变、不断尾）
    if (storyElapsed < FLY_DUR) {
      const p = storyElapsed / FLY_DUR;
      stageState.heroStarStage = 'flyin';
      stageState.heroStarProgress = p;
      stageState.heroGlobalU = p * 0.27;
      winterState.worldReveal = p * 0.25;
      winterState.auroraReveal = 0;
      winterState.snowDensity = 0.26 + p * 0.16;
    }
    // Act 2 (1.15s ~ 3.60s): 同一颗 3D 水晶星沿螺旋自上而下连续织出 7.5 万颗绒雪松枝树
    else if (storyElapsed < DRAW_END_T) {
      const p = (storyElapsed - FLY_DUR) / (DRAW_END_T - FLY_DUR);
      stageState.heroStarStage = 'draw';
      stageState.heroStarProgress = p;
      stageState.heroGlobalU = 0.27 + p * 0.58;
      stageState.drawProgress = p;
      stageState.groundReveal = THREE.MathUtils.clamp((p - 0.55) / 0.45, 0, 1);

      winterState.worldReveal = 0.25 + p * 0.75;
      winterState.auroraReveal = THREE.MathUtils.clamp((p - 0.48) / 0.52, 0, 1) * 0.72;
      winterState.snowDensity = 0.42 + p * 0.58;

      if (!firedFlags.musicStarted) {
        firedFlags.musicStarted = true;
        audio.start().then(syncMusicButton);
      }
    }
    // Act 2.5 (3.60s ~ 4.25s): 水晶星顺着树底切线连续回跃加冕树顶，挂件柔和浮现
    else if (storyElapsed < CROWN_END_T) {
      const p = (storyElapsed - DRAW_END_T) / (CROWN_END_T - DRAW_END_T);
      stageState.heroStarStage = 'crown';
      stageState.heroStarProgress = p;
      stageState.heroGlobalU = 0.85 + p * 0.15;
      stageState.drawProgress = 1;
      stageState.groundReveal = 1;
      ornamentReveal = p * 0.55;
      magicTree.root.rotation.y += delta * 0.05;

      winterState.worldReveal = 1;
      winterState.auroraReveal = 0.72 + p * 0.28;
      winterState.snowDensity = 1;
    }
    // Act 3 ~ Act 5 (4.25s ~ 11.7s): 旋转展示 + 两侧烟花 → 许愿 → 礼盒弹出
    else {
      stageState.heroStarStage = 'crowned';
      stageState.heroGlobalU = 1;
      stageState.drawProgress = 1;
      stageState.groundReveal = 1;
      ornamentReveal = THREE.MathUtils.clamp(0.55 + (storyElapsed - 4.25) / 0.9, 0, 1);

      winterState.worldReveal = 1;
      winterState.auroraReveal = 1;
      winterState.snowDensity = 1;

      controls.autoRotate = true;
      magicTree.root.rotation.y += delta * 0.085;

      // Act 3 (4.25s ~ 7.5s): Merry Christmas + 两侧粉金双层垂坠烟花
      if (!firedFlags.merryShown) {
        firedFlags.merryShown = true;
        storyMerry.classList.remove('hidden');
      }
      if (!firedFlags.fw1 && storyElapsed >= 4.4) {
        firedFlags.fw1 = true;
        fireworks.launch('left', { x: -fwSideX, y: fwHighY, z: -2.4 });
      }
      if (!firedFlags.fw2 && storyElapsed >= 4.8) {
        firedFlags.fw2 = true;
        fireworks.launch('right', { x: fwSideX, y: fwHighY + 0.25, z: -2.6 });
      }
      if (!firedFlags.fw3 && storyElapsed >= 5.75) {
        firedFlags.fw3 = true;
        fireworks.launch('left', { x: -fwSideX * 0.88, y: fwHighY + 0.65, z: -2.8 });
      }
      if (!firedFlags.fw4 && storyElapsed >= 6.15) {
        firedFlags.fw4 = true;
        fireworks.launch('right', { x: fwSideX * 0.9, y: fwHighY - 0.3, z: -2.6 });
      }

      // Act 4 (7.5s ~ 10.2s): 纯净浪漫许愿时刻
      if (storyElapsed >= 7.5) {
        if (!firedFlags.wishShown) {
          firedFlags.wishShown = true;
          storyMerry.classList.add('hidden');
          storyCaption.textContent = '闭上眼睛，许个愿吧';
          storyCaption.classList.remove('hidden');
        }
        if (!firedFlags.fwWish && storyElapsed >= 8.2) {
          firedFlags.fwWish = true;
          fireworks.launch('right', { x: fwSideX, y: fwHighY + 0.4, z: -2.6 });
        }
      }

      // Act 5 (10.2s 起): 「愿望会被星星听见」→ 高定丝绒礼盒依次轻盈弹出
      if (storyElapsed >= 10.2) {
        giftPopElapsed = storyElapsed - 10.2;
        if (!firedFlags.heardShown) {
          firedFlags.heardShown = true;
          storyCaption.textContent = '愿望会被星星听见';
          audio.playGiftOpenSound();
          fireworks.launch('left', { x: -fwSideX, y: fwHighY + 0.2, z: -2.4 });
          fireworks.launch('right', { x: fwSideX, y: fwHighY + 0.2, z: -2.4 });
        }
        if (!firedFlags.hudShown && storyElapsed >= 11.5) {
          firedFlags.hudShown = true;
          hudLayer.classList.remove('hidden');
          storyPhase = 'interactive';
        }
      }
    }
  } else {
    storyElapsed += delta;
    stageState.heroStarStage = 'crowned';
    stageState.drawProgress = 1;
    stageState.groundReveal = 1;
    ornamentReveal = 1;
    giftPopElapsed = Math.max(2, storyElapsed - 10.2);

    winterState.worldReveal = 1;
    winterState.auroraReveal = 1;
    winterState.snowDensity = 1;

    if (!firedFlags.captionHidden && storyElapsed >= 14.2) {
      firedFlags.captionHidden = true;
      storyCaption.classList.add('hidden');
      showToast('点一点树底礼盒、树间照片与来信，拆开给你的小惊喜', 4000);
    }

    // 顶部轻提示在进入交互数秒后自动温柔淡隐，让画面更纯净沉浸
    if (!firedFlags.hintAutoHidden && storyElapsed >= 19.5) {
      firedFlags.hintAutoHidden = true;
      heroSubtitleEl?.classList.add('auto-hidden');
    }

    // 开启摄像头手势时暂停 OrbitControls 自动公转，彻底消除与手势旋转打架；关闭手势自动恢复
    const isGestureOn = Boolean(gesture?.active);
    controls.autoRotate = !isGestureOn;

    if (isGestureOn) {
      if (Math.abs(gestureRotVelocity) > 0.002) {
        magicTree.root.rotation.y += gestureRotVelocity * delta;
        // 类似拨动地球仪的丝滑指数阻尼，停手后柔和滑停
        gestureRotVelocity *= Math.exp(-delta * 4.6);
      } else {
        gestureRotVelocity = 0;
      }
    } else {
      gestureRotVelocity = 0;
      magicTree.root.rotation.y += delta * (currentMode === 'tree' ? 0.06 : 0.036);
    }

    ambientFireworkTimer += delta;
    if (ambientFireworkTimer > 4.6) {
      ambientFireworkTimer = 0;
      const side = Math.random() > 0.5 ? 'left' : 'right';
      fireworks.launch(side, {
        x: (side === 'left' ? -1 : 1) * (fwSideX * (0.85 + Math.random() * 0.22)),
        y: fwHighY + (Math.random() - 0.3) * 1.4,
        z: -2.4 - Math.random() * 1.4,
      });
    }
  }

  currentMorph += (targetMorph - currentMorph) * Math.min(1, delta * 2.4);

  winterWorld.update(elapsed, delta, currentMorph, winterState);
  magicTree.update(elapsed, delta, currentMorph, stageState);
  treeDecorations.update(elapsed, delta, currentMorph, stageState.drawProgress);
  ornaments.update(elapsed, delta, currentMorph, camera, ornamentReveal, giftPopElapsed);
  fireworks.update(delta);

  controls.update();
  composer.render();
}

animate();
