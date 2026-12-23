import * as THREE from 'three';

/**
 * 极柔和电影级发光微粒贴图（用于 26,000+ 粉钻树体粒子与星尘地面）
 * 中心高亮饱满、边缘平滑指数衰减，无锯齿无脏边
 */
export function createDiamondParticleTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.18, 'rgba(255, 252, 254, 0.96)');
  grad.addColorStop(0.42, 'rgba(255, 224, 240, 0.42)');
  grad.addColorStop(0.72, 'rgba(255, 190, 224, 0.10)');
  grad.addColorStop(1.0, 'rgba(255, 190, 224, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 高定精致十字/八角星芒闪烁贴图（用于树顶星晕与星钻高光点缀）
 */
export function createStarFlareTexture(points = 4, coreColor = '#ffffff', glowColor = '#ffd2e8') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // 指数柔顺衰减光晕（彻底消除圆形光斑硬边，自然融入暗夜）
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.48);
  halo.addColorStop(0.0, 'rgba(255, 255, 255, 0.92)');
  halo.addColorStop(0.12, hexToRgba(glowColor, 0.42));
  halo.addColorStop(0.32, hexToRgba(glowColor, 0.14));
  halo.addColorStop(0.62, hexToRgba(glowColor, 0.03));
  halo.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // 纤细锐利的星芒射线（高定珠宝反光质感）
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < points; i++) {
    const angle = (i * Math.PI) / points;
    const isMain = i % 2 === 0;
    const len = isMain ? size * 0.46 : size * 0.28;
    const width = isMain ? 3.2 : 2.0;

    ctx.save();
    ctx.rotate(angle);
    const rayGrad = ctx.createLinearGradient(-len, 0, len, 0);
    rayGrad.addColorStop(0, 'rgba(255,255,255,0)');
    rayGrad.addColorStop(0.35, hexToRgba(glowColor, 0.55));
    rayGrad.addColorStop(0.5, coreColor);
    rayGrad.addColorStop(0.65, hexToRgba(glowColor, 0.55));
    rayGrad.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, width, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 极轻柔底部玫瑰暗雾光晕贴图（替代粗糙云块，柔和托起星尘地面）
 */
export function createSoftMistTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const g = ctx.createRadialGradient(c, c, 8, c, c, c);
  g.addColorStop(0, 'rgba(255, 200, 232, 0.42)');
  g.addColorStop(0.38, 'rgba(232, 146, 198, 0.22)');
  g.addColorStop(0.7, 'rgba(148, 72, 134, 0.08)');
  g.addColorStop(1, 'rgba(60, 20, 64, 0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 为默认照片墙生成统一梦幻粉白晚霞/冬夜插画占位（未上传真照片时使用）
 */
export function createRomanticPhotoDataUrl(photo) {
  const w = 480;
  const h = 500;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // 统一高定梦幻粉紫暮光配色，与午夜玫瑰圣诞树视觉浑然一体
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, '#f3b2d4');
  sky.addColorStop(0.45, '#8f528d');
  sky.addColorStop(1, '#1d0d2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.52, h * 0.4, 10, w * 0.52, h * 0.4, w * 0.56);
  glow.addColorStop(0, 'rgba(255, 238, 210, 0.55)');
  glow.addColorStop(0.45, 'rgba(255, 182, 220, 0.24)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // 远山粉雪与暖光剪影
  ctx.fillStyle = 'rgba(26, 12, 42, 0.58)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.32, h * 0.63, w * 0.62, h * 0.74);
  ctx.quadraticCurveTo(w * 0.85, h * 0.81, w, h * 0.7);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // 柔和散景光斑与星光
  for (let i = 0; i < 26; i++) {
    const x = ((i * 89 + 37) % (w - 40)) + 20;
    const y = ((i * 61 + 29) % (h * 0.72)) + 20;
    const r = 1.5 + (i % 4) * 1.4;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(255, 240, 200, 0.85)' : 'rgba(255, 236, 248, 0.75)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 温柔的弯月或暖灯点缀
  if (photo.motif === 'lanterns' || photo.motif === 'fireworks') {
    for (let i = 0; i < 8; i++) {
      const lx = 75 + ((i * 57) % (w - 150));
      const ly = 120 + ((i * 49) % 180);
      const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 24);
      lg.addColorStop(0, '#fff7dc');
      lg.addColorStop(0.45, 'rgba(255, 206, 156, 0.65)');
      lg.addColorStop(1, 'rgba(255, 180, 170, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.arc(w * 0.76, h * 0.24, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b518c';
    ctx.beginPath();
    ctx.arc(w * 0.79, h * 0.22, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 245, 251, 0.88)';
  ctx.font = '500 18px "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText(photo.date || 'WINTER MEMORY', w / 2, h - 22);

  return canvas.toDataURL('image/jpeg', 0.92);
}

/**
 * 中景电影感六角冰晶雪花贴图（6 瓣对称细分支 + 柔光中心）
 */
export function createSnowflakeCrystalTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  // 柔和微光底晕
  const glow = ctx.createRadialGradient(c, c, 2, c, c, c * 0.85);
  glow.addColorStop(0, 'rgba(255, 252, 255, 0.72)');
  glow.addColorStop(0.45, 'rgba(232, 240, 255, 0.2)');
  glow.addColorStop(1, 'rgba(232, 240, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(c, c);
  ctx.strokeStyle = 'rgba(255, 253, 255, 0.94)';
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255, 224, 244, 0.85)';
  ctx.shadowBlur = 6;

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    // 主晶轴
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -44);
    ctx.stroke();

    // 两层对称小分支
    ctx.lineWidth = 1.8;
    [
      [-18, 12],
      [-31, 9],
    ].forEach(([y, len]) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(-len * 0.75, y - len * 0.65);
      ctx.moveTo(0, y);
      ctx.lineTo(len * 0.75, y - len * 0.65);
      ctx.stroke();
    });
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 电影 f/1.4 大光圈真实光学散景圆斑贴图（带微弱亮边光学环，呈现高级单反实拍焦外质感）
 */
export function createBokehSnowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  // 真实的镜头焦外散景：中心略柔润、靠近边缘有一圈极微妙的光学亮环，外缘羽化
  const grad = ctx.createRadialGradient(c, c, 2, c, c, c * 0.92);
  grad.addColorStop(0.0, 'rgba(255, 248, 252, 0.34)');
  grad.addColorStop(0.62, 'rgba(255, 232, 244, 0.30)');
  grad.addColorStop(0.80, 'rgba(255, 244, 232, 0.44)');
  grad.addColorStop(0.90, 'rgba(255, 224, 240, 0.14)');
  grad.addColorStop(1.0, 'rgba(255, 224, 240, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
