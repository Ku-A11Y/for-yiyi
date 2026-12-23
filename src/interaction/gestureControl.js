import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

// MediaPipe 21 手部骨骼连线拓扑（用于右下角梦幻粉色发光手掌绘制）
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/**
 * 纯前端摄像头隔空手势控制器（MediaPipe HandLandmarker）
 * - ✊ 握拳：聚合成魔法星轨圣诞树
 * - 🖐️ 张开手掌：绽放为放射状流星照片墙
 * - 👋 移动手掌：丝滑旋转 3D 视角
 * - 🤏 双指捏合：拉近打开最近的照片/信封/礼物
 */
export function createGestureController({
  videoEl,
  canvasEl,
  statusEl,
  onModeChange,
  onRotate,
  onPinch,
  onStatusToast,
}) {
  const ctx = canvasEl.getContext('2d');
  let landmarker = null;
  let stream = null;
  let active = false;
  let rafId = null;
  let lastVideoTime = -1;

  // 平滑与防抖状态
  let smoothPalmX = null;
  let lastSmoothX = null;
  let stableGesture = '';
  let stableFrames = 0;
  let lastPinchTime = 0;

  async function initLandmarker() {
    if (landmarker) return landmarker;
    if (statusEl) statusEl.textContent = '加载手势魔法中...';
    const baseUrl = new URL('./', window.location.href).href;
    const vision = await FilesetResolver.forVisionTasks(`${baseUrl}mediapipe/wasm`);
    const modelPath = `${baseUrl}mediapipe/hand_landmarker.task`;
    try {
      landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: modelPath,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5,
      });
    } catch {
      // 部分移动设备不支持 WebGL GPU 委托时自动回退至 CPU，确保手势稳定可用
      landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: modelPath,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5,
      });
    }
    return landmarker;
  }

  async function start() {
    if (active) return true;
    if (!window.isSecureContext) {
      onStatusToast?.('局域网 HTTP 预览下浏览器会禁用摄像头；部署为公网 HTTPS 后即可开启手势，目前可正常触屏互动');
      return false;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
      onStatusToast?.(
        isWeChat
          ? '微信内置浏览器暂不支持摄像头手势，点右上角「···」用系统浏览器打开即可开启，或直接触屏互动'
          : '当前浏览器暂不支持摄像头权限，可继续使用触屏/鼠标畅玩'
      );
      return false;
    }

    try {
      if (statusEl) statusEl.textContent = '请求摄像头权限...';
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 },
        audio: false,
      });
      videoEl.srcObject = stream;
      await videoEl.play();

      await initLandmarker();
      active = true;
      smoothPalmX = null;
      lastSmoothX = null;
      if (statusEl) statusEl.textContent = '手势魔法已开启';
      onStatusToast?.('摄像头手势已开启：左右挥手旋转 · ✊聚合 · 🖐️绽放 · 🤏拾取');
      loop();
      return true;
    } catch (err) {
      console.warn('Gesture init error:', err);
      stop();
      onStatusToast?.('未能开启摄像头或模型加载超时，已保持鼠标/触屏模式 ✨');
      return false;
    }
  }

  function stop() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    videoEl.srcObject = null;
    clearCanvas();
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  }

  function loop() {
    if (!active) return;
    rafId = requestAnimationFrame(loop);

    if (!landmarker || videoEl.readyState < 2) return;
    if (videoEl.currentTime === lastVideoTime) return;
    lastVideoTime = videoEl.currentTime;

    const results = landmarker.detectForVideo(videoEl, performance.now());
    clearCanvas();

    if (!results.landmarks || results.landmarks.length === 0) {
      smoothPalmX = null;
      lastSmoothX = null;
      if (statusEl) statusEl.textContent = '请将手掌放入镜头';
      drawIdleHint();
      return;
    }

    const lm = results.landmarks[0];
    drawGlowingHandSkeleton(lm);
    interpretGesture(lm);
  }

  function interpretGesture(lm) {
    const wrist = lm[0];
    const palmCenter = lm[9];

    // 计算四指是否伸展（指尖离腕部距离 > 中关节离腕部距离）
    const fingersExtended = [
      dist2D(lm[8], wrist) > dist2D(lm[6], wrist) * 1.12, // 食指
      dist2D(lm[12], wrist) > dist2D(lm[10], wrist) * 1.12, // 中指
      dist2D(lm[16], wrist) > dist2D(lm[14], wrist) * 1.1, // 无名指
      dist2D(lm[20], wrist) > dist2D(lm[18], wrist) * 1.08, // 小指
    ];
    const extendedCount = fingersExtended.filter(Boolean).length;

    // 拇指与食指指尖捏合距离（以掌心大小归一化）
    const palmScale = Math.max(0.08, dist2D(wrist, palmCenter));
    const pinchDist = dist2D(lm[4], lm[8]) / palmScale;

    let detected = 'move';
    if (pinchDist < 0.36 && extendedCount >= 2) {
      detected = 'pinch';
    } else if (extendedCount <= 1) {
      detected = 'fist';
    } else if (extendedCount >= 4) {
      detected = 'open';
    }

    // 防抖确认
    if (detected === stableGesture) {
      stableFrames++;
    } else {
      stableGesture = detected;
      stableFrames = 1;
    }

    // 纯左右丝滑拨动（EMA 低通滤除摄像头微抖 + 死区 + 限幅防瞬移，不改高度绝不晃晕）
    const mirroredX = 1 - palmCenter.x;
    if (smoothPalmX === null) {
      smoothPalmX = mirroredX;
      lastSmoothX = mirroredX;
    } else {
      smoothPalmX += (mirroredX - smoothPalmX) * 0.36;
      const rawDx = smoothPalmX - lastSmoothX;
      lastSmoothX = smoothPalmX;

      // 捏合拾取瞬间暂停旋转，避免一捏把目标拧偏
      const deadZone = 0.0045;
      if (detected !== 'pinch' && Math.abs(rawDx) > deadZone) {
        const effectiveDx = Math.sign(rawDx) * (Math.abs(rawDx) - deadZone);
        const clampedDx = Math.max(-0.075, Math.min(0.075, effectiveDx));
        onRotate?.(clampedDx);
      }
    }

    if (stableFrames >= 6) {
      if (detected === 'fist') {
        if (statusEl) statusEl.textContent = '✊ 握拳 · 聚合树影';
        onModeChange?.('tree');
      } else if (detected === 'open') {
        if (statusEl) statusEl.textContent = '🖐️ 张掌 · 星河绽放';
        onModeChange?.('galaxy');
      } else if (detected === 'pinch') {
        if (statusEl) statusEl.textContent = '🤏 捏合 · 拆开惊喜';
        const now = performance.now();
        if (now - lastPinchTime > 2000) {
          lastPinchTime = now;
          onPinch?.();
        }
      } else {
        if (statusEl) statusEl.textContent = '👋 挥手 · 丝滑旋转';
      }
    }
  }

  function drawGlowingHandSkeleton(lm) {
    const w = canvasEl.width;
    const h = canvasEl.height;

    ctx.save();
    // 柔美粉色发光手掌骨骼连线（呼应视觉稿右下角浮窗）
    ctx.strokeStyle = 'rgba(255, 198, 232, 0.88)';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#ff98cf';
    ctx.shadowBlur = 10;

    for (const [a, b] of HAND_CONNECTIONS) {
      const pa = lm[a];
      const pb = lm[b];
      ctx.beginPath();
      ctx.moveTo((1 - pa.x) * w, pa.y * h);
      ctx.lineTo((1 - pb.x) * w, pb.y * h);
      ctx.stroke();
    }

    // 发光关键点
    for (let i = 0; i < lm.length; i++) {
      const p = lm[i];
      const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
      ctx.beginPath();
      ctx.arc((1 - p.x) * w, p.y * h, isTip ? 4.2 : 2.6, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? '#fff6cf' : '#ffd2eb';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawIdleHint() {
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 232, 246, 0.55)';
    ctx.font = '300 12px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('伸出手掌即可隔空施法 ✨', w / 2, h / 2 + 4);
    ctx.restore();
  }

  return {
    start,
    stop,
    get active() {
      return active;
    },
  };
}

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}
