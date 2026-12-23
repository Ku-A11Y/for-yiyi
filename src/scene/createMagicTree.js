import * as THREE from 'three';
import {
  createDiamondParticleTexture,
  createSoftMistTexture,
  createStarFlareTexture,
} from './textures.js';

/**
 * 高定雪霜粉白分层松枝圣诞树引擎（无树干、饱满体量、流动星尘丝、轻柔魔法呼吸）
 * 1. 树心双层极柔暗玫雾光体积核（菲涅尔柔边衰减，零几何硬边、赋予厚实 3D 体量感，告别透底）
 * 2. 7 层北欧冷杉主枝轮 + 6 圈层间交错短副枝簇，共 38,000 颗细腻雪霜粉白微钻松针
 * 3. 高定雪霜粉白四段立体色阶：内层暗玫瑰阴影 → 枝叶清透柔樱粉 → 枝梢细腻雪霜白 + 少量香槟碎钻
 * 4. 极纤细香槟金流动星尘丝：收细宽度 + 沿螺旋游走的星光脉冲波，若隐若现不遮松枝剪影
 * 5. 轻柔魔法呼吸：独立微钻眨眼 + 每 5.6 秒自下而上温柔掠过枝梢的香槟微光波
 * 6. 贯穿全片的唯一主角：3D 切割水晶八角星 + 28 颗立体环绕微尘
 */
export function createMagicTreeSystem(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const particleTex = createDiamondParticleTexture();
  const flareTex = createStarFlareTexture(4, '#ffffff', '#ffd0e8');

  // =============== 1. 贯穿始终的唯一主角「3D 水晶八角星」纯粒子彗尾 ===============
  const painterGroup = new THREE.Group();
  root.add(painterGroup);

  const PAINTER_COUNT = 260;
  const painterPos = new Float32Array(PAINTER_COUNT * 3);
  const painterCol = new Float32Array(PAINTER_COUNT * 3);
  const painterSizes = new Float32Array(PAINTER_COUNT);
  const painterScatter = new Float32Array(PAINTER_COUNT * 3);

  const pColHead = new THREE.Color('#ffffff');
  const pColMid = new THREE.Color('#ffe5b4');
  const pColTail = new THREE.Color('#ff8ec6');

  for (let i = 0; i < PAINTER_COUNT; i++) {
    const f = 1 - i / (PAINTER_COUNT - 1);
    const c =
      f > 0.55
        ? pColMid.clone().lerp(pColHead, (f - 0.55) / 0.45)
        : pColTail.clone().lerp(pColMid, f / 0.55);
    painterCol[i * 3] = c.r * Math.pow(f, 0.65);
    painterCol[i * 3 + 1] = c.g * Math.pow(f, 0.65);
    painterCol[i * 3 + 2] = c.b * Math.pow(f, 0.65);
    painterSizes[i] = (4.5 + Math.pow(f, 1.5) * 18.0) * (0.75 + Math.random() * 0.45);
    const spread = (1 - f) * 0.22;
    painterScatter[i * 3] = (Math.random() - 0.5) * spread;
    painterScatter[i * 3 + 1] = (Math.random() - 0.5) * spread;
    painterScatter[i * 3 + 2] = (Math.random() - 0.5) * spread;
  }

  const painterUniforms = {
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: particleTex },
  };
  const painterGeom = new THREE.BufferGeometry();
  painterGeom.setAttribute('position', new THREE.BufferAttribute(painterPos, 3));
  painterGeom.setAttribute('color', new THREE.BufferAttribute(painterCol, 3));
  painterGeom.setAttribute('aSize', new THREE.BufferAttribute(painterSizes, 1));

  painterGroup.add(
    new THREE.Points(
      painterGeom,
      new THREE.ShaderMaterial({
        uniforms: painterUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        vertexShader: /* glsl */ `
          attribute float aSize;
          uniform float uPixelRatio;
          varying vec3 vColor;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (15.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform float uOpacity;
          varying vec3 vColor;
          void main() {
            vec4 tex = texture2D(uMap, gl_PointCoord);
            if (tex.a < 0.02) discard;
            gl_FragColor = vec4(vColor * tex.rgb, tex.a * uOpacity);
          }
        `,
      })
    )
  );

  // 精准落于高定开场封面主标正下方、底部 K&Y 徽章正上方的黄金中央展台
  const heroIdlePos = new THREE.Vector3(0, -0.35, 4.8);
  // 凌空轻吻树尖，留出优雅星光呼吸缝隙（不陷入树顶粒子中）
  const topStarTreePos = new THREE.Vector3(0, 6.26, 0);
  const topStarBurstPos = new THREE.Vector3(0, 0.25, -0.5);

  // 全局连续路径参数分段：0~0.27 飞入 → 0.27~0.85 螺旋织树 → 0.85~1.00 回跃加冕树顶
  // 三段首尾 100% 坐标重合 + 切线顺滑过渡，彗尾全程连续不断裂、零停顿！
  const U_DRAW_START = 0.27;
  const U_DRAW_END = 0.85;
  const SPIRAL_TURNS = 4.8;
  const SPIRAL_TOP_Y = 5.55;
  const SPIRAL_SPAN_Y = 9.35;
  const SPIRAL_BASE_R = 4.32;
  const SPIRAL_MIN_R = 0.14;

  function sampleSpiralPoint(d) {
    const dc = THREE.MathUtils.clamp(d, 0, 1);
    const y = SPIRAL_TOP_Y - dc * SPIRAL_SPAN_Y;
    const r = Math.pow(dc, 0.96) * SPIRAL_BASE_R + SPIRAL_MIN_R;
    const angle = dc * Math.PI * 2 * SPIRAL_TURNS;
    return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
  }

  function sampleContinuousHeroPath(u, aspect = 1.6) {
    const uc = THREE.MathUtils.clamp(u, 0, 1);

    // 1. 飞入段：从封面中央展台划出优雅大弧线，精准顺滑切入螺旋织树起点（零跳变！）
    if (uc <= U_DRAW_START) {
      const rawT = uc / U_DRAW_START;
      // 柔和起步，到达起点时保持自然行进速度直接滑入螺旋，不急刹停顿
      const t = rawT * rawT * (1.8 - 0.8 * rawT);
      const swingX = THREE.MathUtils.clamp(aspect * 3.1, 3.0, 5.4);
      const p0 = heroIdlePos;
      const p1 = new THREE.Vector3(swingX * 0.95, 1.5, 3.2);
      // p2 顺着螺旋起点 (+x -> +z) 的反向切线平滑引导进入
      const p2 = new THREE.Vector3(swingX * 0.42, 6.25, -1.65);
      const p3 = sampleSpiralPoint(0);
      const omt = 1 - t;
      return new THREE.Vector3()
        .addScaledVector(p0, omt * omt * omt)
        .addScaledVector(p1, 3 * omt * omt * t)
        .addScaledVector(p2, 3 * omt * t * t)
        .addScaledVector(p3, t * t * t);
    }

    // 2. 螺旋织树段：连续自上而下绕树织出 7.5 万颗粉钻松枝
    if (uc <= U_DRAW_END) {
      const d = (uc - U_DRAW_START) / (U_DRAW_END - U_DRAW_START);
      return sampleSpiralPoint(d);
    }

    // 3. 回跃加冕段：沿螺旋终点切线自然顺势上扬回旋，柔和减速优雅落定树顶 6.26
    const rawT = (uc - U_DRAW_END) / (1 - U_DRAW_END);
    const t = rawT * rawT * (3 - 2 * rawT); // smoothstep 柔和起承、稳稳停驻树顶
    const p0 = sampleSpiralPoint(1);
    const endAngle = Math.PI * 2 * SPIRAL_TURNS;
    // 沿树底螺旋切线方向顺势向外前方上扬（绝不折返急停！）
    const tanX = -Math.sin(endAngle);
    const tanZ = Math.cos(endAngle);
    const p1 = new THREE.Vector3(p0.x + tanX * 3.2, p0.y + 3.4, p0.z + tanZ * 3.2);
    const p2 = new THREE.Vector3(1.15, topStarTreePos.y + 1.05, 1.35);
    const p3 = topStarTreePos;
    const omt = 1 - t;
    return new THREE.Vector3()
      .addScaledVector(p0, omt * omt * omt)
      .addScaledVector(p1, 3 * omt * omt * t)
      .addScaledVector(p2, 3 * omt * t * t)
      .addScaledVector(p3, t * t * t);
  }

  // =============== 2. 主树内容组（无实体树干，双层暗玫雾光核 + 主副双骨架松枝） ===============
  const contentGroup = new THREE.Group();
  root.add(contentGroup);

  // 2.1 树心极柔暗玫雾光体积核（赋予树体厚实立体阴影体量感，菲涅尔羽毛软边零生硬感）
  const coreMistUniforms = {
    uDrawProgress: { value: 0 },
    uMorph: { value: 0 },
    uTime: { value: 0 },
  };
  const softVolumeCore = createSoftRoseVolumeCore(coreMistUniforms);
  contentGroup.add(softVolumeCore);

  // 2.2 7 层主枝轮 + 6 圈层间交错短副枝簇（既有丰盈饱满度，又保留清晰蓬松分层松枝轮廓！）
  const branchTips = []; // 仅导出 7 层主枝末端，确保彩球/拍立得/信封稳稳挂在最外沿主枝梢上
  const cCoreShadow = new THREE.Color('#5a183b'); // 树心深暗玫阴影
  const cDeepRose = new THREE.Color('#a4356e');   // 中内层丝绒玫瑰粉
  const cSakura = new THREE.Color('#e676ae');     // 枝叶清透柔樱粉
  const cSoftPink = new THREE.Color('#ffc4e2');   // 浅雪樱粉
  const cFrostWhite = new THREE.Color('#fff7fc'); // 外沿细腻雪霜珠光白
  const cPureSnow = new THREE.Color('#ffffff');   // 枝梢雪霜顶光
  const cChampagne = new THREE.Color('#ffe4b2');  // 极少量碎钻香槟金闪

  // 7 个主要北欧冷杉主枝轮（向下舒展轻触星尘地面）
  const WHORLS = [
    { y: 4.55, count: 5, len: 0.94, droop: 0.22, lift: 0.14, spread: 0.24, drawT: 0.08 },
    { y: 3.55, count: 6, len: 1.56, droop: 0.36, lift: 0.20, spread: 0.35, drawT: 0.20 },
    { y: 2.40, count: 7, len: 2.18, droop: 0.52, lift: 0.26, spread: 0.46, drawT: 0.34 },
    { y: 1.15, count: 8, len: 2.82, droop: 0.68, lift: 0.32, spread: 0.58, drawT: 0.49 },
    { y: -0.20, count: 9, len: 3.44, droop: 0.84, lift: 0.38, spread: 0.68, drawT: 0.64 },
    { y: -1.65, count: 10, len: 4.00, droop: 0.96, lift: 0.44, spread: 0.78, drawT: 0.79 },
    { y: -3.10, count: 11, len: 4.42, droop: 1.04, lift: 0.44, spread: 0.86, drawT: 0.94 },
  ];

  // 6 圈层间交错短副枝（长度约为主枝的 70%，填实中内层透底空隙，绝不破坏外层松枝锯齿轮廓）
  const SUB_WHORLS = [
    { y: 4.05, count: 5, len: 0.86, droop: 0.24, lift: 0.12, spread: 0.24, drawT: 0.14 },
    { y: 2.98, count: 6, len: 1.36, droop: 0.36, lift: 0.16, spread: 0.34, drawT: 0.27 },
    { y: 1.78, count: 7, len: 1.84, droop: 0.48, lift: 0.20, spread: 0.44, drawT: 0.41 },
    { y: 0.48, count: 8, len: 2.30, droop: 0.62, lift: 0.24, spread: 0.52, drawT: 0.56 },
    { y: -0.92, count: 9, len: 2.74, droop: 0.74, lift: 0.28, spread: 0.60, drawT: 0.71 },
    { y: -2.38, count: 10, len: 3.16, droop: 0.84, lift: 0.32, spread: 0.68, drawT: 0.86 },
  ];

  const branches = [];

  // 构建主枝骨架并记录 branchTips
  WHORLS.forEach((w, wIdx) => {
    const angleOffset = wIdx * 0.58;
    for (let b = 0; b < w.count; b++) {
      const angle =
        angleOffset +
        (b / w.count) * Math.PI * 2 +
        Math.sin(wIdx * 5.1 + b * 2.7) * 0.15;
      const lenScale = 0.86 + ((wIdx * 7 + b * 13) % 10) * 0.032;
      const len = w.len * lenScale;
      const startY = w.y + Math.sin(b * 3.3 + wIdx) * 0.13;

      const tipY = startY - w.droop + w.lift;
      const tipPos = new THREE.Vector3(Math.cos(angle) * len, tipY, Math.sin(angle) * len);
      branchTips.push({
        pos: tipPos,
        dir: new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)),
        whorlIndex: wIdx,
        drawT: w.drawT,
        angle,
        len,
      });

      branches.push({
        isSub: false,
        startY,
        angle,
        len,
        droop: w.droop,
        lift: w.lift,
        spread: w.spread,
        drawT: w.drawT,
        weight: len * len * 1.15,
      });
    }
  });

  // 构建层间交错短副枝骨架（角度精确错开半格，填充中内层立体体量）
  SUB_WHORLS.forEach((w, sIdx) => {
    const angleOffset = sIdx * 0.58 + Math.PI / w.count;
    for (let b = 0; b < w.count; b++) {
      const angle =
        angleOffset +
        (b / w.count) * Math.PI * 2 +
        Math.cos(sIdx * 4.3 + b * 2.1) * 0.14;
      const lenScale = 0.88 + ((sIdx * 11 + b * 5) % 9) * 0.028;
      const len = w.len * lenScale;
      const startY = w.y + Math.cos(b * 2.9 + sIdx) * 0.1;

      branches.push({
        isSub: true,
        startY,
        angle,
        len,
        droop: w.droop,
        lift: w.lift,
        spread: w.spread,
        drawT: w.drawT,
        weight: len * len * 0.72,
      });
    }
  });

  const totalWeight = branches.reduce((acc, b) => acc + b.weight, 0);
  const TREE_COUNT = 75000;
  const treePos = new Float32Array(TREE_COUNT * 3);
  const treeBurst = new Float32Array(TREE_COUNT * 3);
  const treeCol = new Float32Array(TREE_COUNT * 3);
  const treeSizes = new Float32Array(TREE_COUNT);
  const treePhases = new Float32Array(TREE_COUNT);
  const treeDrawT = new Float32Array(TREE_COUNT);
  const treeTipFactor = new Float32Array(TREE_COUNT);
  const treeAlphaWeight = new Float32Array(TREE_COUNT);

  let cursor = 0;

  // 顶冠雪霜小尖尖（2,200 颗绵密绒雪微粒，自然衔接顶星与第 0 层枝）
  const TOP_SPIRE_COUNT = 2200;
  for (let i = 0; i < TOP_SPIRE_COUNT; i++) {
    const t = Math.random();
    const y = 4.35 + t * 1.28;
    const maxR = (1 - t) * 0.78 + 0.04;
    const r = Math.pow(Math.random(), 0.56) * maxR;
    const a = Math.random() * Math.PI * 2;
    const tf = THREE.MathUtils.clamp((r / Math.max(0.05, maxR)) * 0.78 + t * 0.35, 0, 1);
    writeTreeParticle(
      cursor++,
      Math.cos(a) * r,
      y,
      Math.sin(a) * r,
      tf,
      0.02 + (1 - t) * 0.06,
      false,
      false
    );
  }

  // 树冠深处暗玫绒针填充层（10,000 颗，填实主副枝深处透黑空洞，打造厚实冷杉体量感）
  const INNER_FILL_COUNT = 10000;
  for (let i = 0; i < INNER_FILL_COUNT; i++) {
    const d = Math.pow(Math.random(), 0.72); // 下宽上窄自然分布
    const y = 4.7 - d * 8.65;
    const maxR = (Math.pow(d, 0.94) * 3.15 + 0.12) * (0.88 + Math.sin(d * Math.PI * 14.0) * 0.12);
    const r = (0.15 + Math.pow(Math.random(), 0.65) * 0.85) * maxR;
    const a = Math.random() * Math.PI * 2;
    const tf = (r / Math.max(0.1, maxR)) * 0.42;
    writeTreeParticle(
      cursor++,
      Math.cos(a) * r,
      y,
      Math.sin(a) * r,
      tf,
      THREE.MathUtils.clamp(d, 0.03, 0.98),
      false,
      true
    );
  }

  // 沿着 7 层主枝与 6 圈层间交错副枝簇生 62,800 颗绵密绒雪松针！
  const remaining = TREE_COUNT - TOP_SPIRE_COUNT - INNER_FILL_COUNT;
  branches.forEach((br, idx) => {
    const count =
      idx === branches.length - 1
        ? TREE_COUNT - cursor
        : Math.max(120, Math.round((br.weight / totalWeight) * remaining));

    const dirX = Math.cos(br.angle);
    const dirZ = Math.sin(br.angle);
    const perpX = -dirZ;
    const perpZ = dirX;
    const twigPairs = 4 + Math.min(5, Math.floor(br.len * 1.3));

    for (let i = 0; i < count && cursor < TREE_COUNT; i++) {
      // 沿主枝距离 s ∈ [0.03, 1.0]，连续饱满绒簇
      const s = 0.03 + Math.pow(Math.random(), 0.8) * 0.97;
      const baseR = s * br.len;
      const branchY = br.startY - br.droop * Math.sin(s * Math.PI * 0.68) + br.lift * s * s;

      let px = dirX * baseR;
      let py = branchY;
      let pz = dirZ * baseR;
      let tipFactor = s;
      let isTopFrost = false;

      if (Math.random() < 0.72) {
        // 左右 45° 斜张的蓬松厚实松针绒簇
        const twigIdx = Math.floor(s * twigPairs);
        const side = i % 2 === 0 ? 1 : -1;
        const featherEnv = Math.sin(Math.min(1, s * 1.04) * Math.PI);
        const twigLen = br.spread * (0.44 + featherEnv * 0.88) * (0.68 + (twigIdx % 3) * 0.16);
        const ts = Math.pow(Math.random(), 0.66);

        const fwd = ts * twigLen * 0.52;
        const lat = side * ts * twigLen * 0.9;
        const needleThick = (1 - ts * 0.48) * 0.22;
        const yJitter = (Math.random() - 0.42) * needleThick * 1.4;

        px += dirX * fwd + perpX * lat + (Math.random() - 0.5) * needleThick;
        pz += dirZ * fwd + perpZ * lat + (Math.random() - 0.5) * needleThick;
        py += yJitter - ts * 0.11;

        // 枝叶顶面 + 枝梢外沿呈现细腻积雪白霜感
        isTopFrost = yJitter > needleThick * 0.2 && s > 0.48;
        tipFactor = Math.min(1, s * 0.64 + ts * 0.44);
      } else {
        // 包裹主枝干形成厚实饱满的绒雪枝束
        const sheath = (1 - s * 0.4) * 0.28;
        const yJitter = (Math.random() - 0.46) * sheath * 1.2;
        px += (Math.random() - 0.5) * sheath;
        pz += (Math.random() - 0.5) * sheath;
        py += yJitter;
        isTopFrost = yJitter > sheath * 0.26 && s > 0.54;
      }

      if (br.isSub) {
        tipFactor *= 0.72;
        isTopFrost = false;
      }

      writeTreeParticle(
        cursor++,
        px,
        py,
        pz,
        tipFactor,
        br.drawT + (s - 0.5) * 0.08,
        isTopFrost,
        false
      );
    }
  });

  function writeTreeParticle(idx, x, y, z, tipFactor, drawT, isTopFrost, isInnerFill) {
    treePos[idx * 3] = x;
    treePos[idx * 3 + 1] = y;
    treePos[idx * 3 + 2] = z;
    treeDrawT[idx] = THREE.MathUtils.clamp(drawT, 0.01, 0.99);
    treeTipFactor[idx] = THREE.MathUtils.clamp(tipFactor, 0, 1);

    // 星河照片墙绽放态：4 旋臂高定粉白星云
    const armIdx = idx % 4;
    const gRad = 1.4 + Math.pow(Math.random(), 0.65) * 16.0;
    const gAng = (armIdx / 4) * Math.PI * 2 + gRad * 0.32 + (Math.random() - 0.5) * 0.85;
    const gThick = (Math.random() - 0.5) * (2.6 - gRad * 0.08);
    treeBurst[idx * 3] = Math.cos(gAng) * gRad;
    treeBurst[idx * 3 + 1] = gThick + Math.sin(gAng * 2) * 0.72;
    treeBurst[idx * 3 + 2] = Math.sin(gAng) * gRad * 0.82 - 1.0;

    // 高定雪霜粉白 4 段立体色阶 + 精准控光防发白（单粒柔和，叠出丝绒高级粉白质感）
    let col;
    const sparkleRoll = Math.random();
    const isDiamondSpark = !isInnerFill && sparkleRoll > 0.968 && tipFactor > 0.48;
    if (isDiamondSpark) {
      col = sparkleRoll > 0.984 ? cPureSnow : cChampagne;
    } else if (isInnerFill) {
      col = cCoreShadow.clone().lerp(cDeepRose, Math.random() * 0.85);
    } else if (isTopFrost) {
      col = cSoftPink.clone().lerp(cFrostWhite, 0.52 + Math.random() * 0.48);
    } else if (tipFactor < 0.34) {
      col = cCoreShadow.clone().lerp(cDeepRose, tipFactor / 0.34);
    } else if (tipFactor < 0.68) {
      col = cDeepRose.clone().lerp(cSakura, (tipFactor - 0.34) / 0.34);
    } else if (tipFactor < 0.86) {
      col = cSakura.clone().lerp(cSoftPink, (tipFactor - 0.68) / 0.18);
    } else {
      col = cSoftPink.clone().lerp(cFrostWhite, Math.min(1, (tipFactor - 0.86) / 0.14));
    }

    treeCol[idx * 3] = col.r;
    treeCol[idx * 3 + 1] = col.g;
    treeCol[idx * 3 + 2] = col.b;

    // 饱满 1.45 倍绵密绒雪粒径 + 独立单粒柔和透明度（7.5 万颗重叠丝绒立体、绝不过曝发白！）
    if (isDiamondSpark) {
      treeSizes[idx] = 8.4 + Math.random() * 4.2;
      treeAlphaWeight[idx] = 0.96;
    } else if (isInnerFill) {
      treeSizes[idx] = 3.4 + Math.random() * 3.4;
      treeAlphaWeight[idx] = 0.38;
    } else if (isTopFrost) {
      treeSizes[idx] = 3.1 + Math.pow(Math.random(), 1.5) * 4.1;
      treeAlphaWeight[idx] = 0.66;
    } else {
      treeSizes[idx] = 2.75 + Math.pow(Math.random(), 1.55) * 4.35;
      treeAlphaWeight[idx] = 0.46 + tipFactor * 0.2;
    }
    treePhases[idx] = Math.random() * Math.PI * 2;
  }

  const treeUniforms = {
    uMorph: { value: 0 },
    uDrawProgress: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uSizeScale: { value: 1.0 },
    uAlphaScale: { value: 1.0 },
    uMap: { value: particleTex },
  };
  const treeGeom = new THREE.BufferGeometry();
  treeGeom.setAttribute('position', new THREE.BufferAttribute(treePos, 3));
  treeGeom.setAttribute('aBurstPos', new THREE.BufferAttribute(treeBurst, 3));
  treeGeom.setAttribute('color', new THREE.BufferAttribute(treeCol, 3));
  treeGeom.setAttribute('aSize', new THREE.BufferAttribute(treeSizes, 1));
  treeGeom.setAttribute('aPhase', new THREE.BufferAttribute(treePhases, 1));
  treeGeom.setAttribute('aDrawT', new THREE.BufferAttribute(treeDrawT, 1));
  treeGeom.setAttribute('aTipFactor', new THREE.BufferAttribute(treeTipFactor, 1));
  treeGeom.setAttribute('aAlphaWeight', new THREE.BufferAttribute(treeAlphaWeight, 1));

  contentGroup.add(new THREE.Points(treeGeom, createTreePointsMaterial(treeUniforms)));

  // =============== 3. 极纤细香槟金流动星尘丝（同步加密至 4,200 颗，流光更丝滑连续，不遮松枝） ===============
  const RIBBON_COUNT = 4200;
  const ribPos = new Float32Array(RIBBON_COUNT * 3);
  const ribBurst = new Float32Array(RIBBON_COUNT * 3);
  const ribCol = new Float32Array(RIBBON_COUNT * 3);
  const ribSizes = new Float32Array(RIBBON_COUNT);
  const ribPhases = new Float32Array(RIBBON_COUNT);
  const ribDrawT = new Float32Array(RIBBON_COUNT);

  const rGold = new THREE.Color('#ffe2a8');
  const rWhite = new THREE.Color('#fffaf2');

  for (let i = 0; i < RIBBON_COUNT; i++) {
    const d = i / RIBBON_COUNT;
    const turns = 4.8;
    const angle = d * Math.PI * 2 * turns;
    // 紧贴 7 层松枝外沿轻盈盘旋，丝宽保持极纤细
    const baseR = Math.pow(d, 0.96) * 4.5 + 0.16;
    const baseY = 5.45 - d * 9.2;

    const bandWidth = (Math.random() - 0.5) * (0.048 + d * 0.058);
    const r = baseR + (Math.random() - 0.5) * 0.052;

    ribPos[i * 3] = Math.cos(angle) * r;
    ribPos[i * 3 + 1] = baseY + bandWidth;
    ribPos[i * 3 + 2] = Math.sin(angle) * r;
    ribDrawT[i] = d;

    const gRad = 2.0 + d * 14.5;
    const gAng = angle * 0.45;
    ribBurst[i * 3] = Math.cos(gAng) * gRad;
    ribBurst[i * 3 + 1] = (Math.random() - 0.5) * 1.4 + Math.sin(d * 6) * 0.8;
    ribBurst[i * 3 + 2] = Math.sin(gAng) * gRad * 0.8 - 0.8;

    const c = rGold.clone().lerp(rWhite, Math.random() * 0.65);
    ribCol[i * 3] = c.r;
    ribCol[i * 3 + 1] = c.g;
    ribCol[i * 3 + 2] = c.b;

    ribSizes[i] = 2.15 + Math.random() * 3.1;
    ribPhases[i] = d;
  }

  const ribUniforms = {
    uMorph: { value: 0 },
    uDrawProgress: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: particleTex },
  };
  const ribGeom = new THREE.BufferGeometry();
  ribGeom.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
  ribGeom.setAttribute('aBurstPos', new THREE.BufferAttribute(ribBurst, 3));
  ribGeom.setAttribute('color', new THREE.BufferAttribute(ribCol, 3));
  ribGeom.setAttribute('aSize', new THREE.BufferAttribute(ribSizes, 1));
  ribGeom.setAttribute('aPhase', new THREE.BufferAttribute(ribPhases, 1));
  ribGeom.setAttribute('aDrawT', new THREE.BufferAttribute(ribDrawT, 1));

  contentGroup.add(new THREE.Points(ribGeom, createSilkRibbonMaterial(ribUniforms)));

  // =============== 4. 稀疏珠宝十字星芒点缀（精准落在主松枝枝梢） ===============
  const FLARE_COUNT = Math.min(48, branchTips.length);
  const fPos = new Float32Array(FLARE_COUNT * 3);
  const fBurst = new Float32Array(FLARE_COUNT * 3);
  const fCol = new Float32Array(FLARE_COUNT * 3);
  const fSizes = new Float32Array(FLARE_COUNT);
  const fPhases = new Float32Array(FLARE_COUNT);
  const fDrawT = new Float32Array(FLARE_COUNT);
  const fTipFactor = new Float32Array(FLARE_COUNT);
  const fAlphaWeight = new Float32Array(FLARE_COUNT);

  for (let i = 0; i < FLARE_COUNT; i++) {
    const tip = branchTips[(i * 3) % branchTips.length];
    fPos[i * 3] = tip.pos.x;
    fPos[i * 3 + 1] = tip.pos.y;
    fPos[i * 3 + 2] = tip.pos.z;
    fDrawT[i] = tip.drawT;
    fTipFactor[i] = 1.0;
    fAlphaWeight[i] = 0.92;

    const ba = (i / FLARE_COUNT) * Math.PI * 2;
    const br = 3.2 + (i % 10) * 1.15;
    fBurst[i * 3] = Math.cos(ba) * br * 1.2;
    fBurst[i * 3 + 1] = ((i % 7) - 3) * 1.15;
    fBurst[i * 3 + 2] = Math.sin(ba) * br * 0.75 - 1.2;

    const c = i % 3 === 0 ? cChampagne : i % 3 === 1 ? cPureSnow : cSoftPink;
    fCol[i * 3] = c.r;
    fCol[i * 3 + 1] = c.g;
    fCol[i * 3 + 2] = c.b;
    fSizes[i] = 12.5 + (i % 4) * 4.5;
    fPhases[i] = Math.random() * Math.PI * 2;
  }

  const flareUniforms = {
    uMorph: { value: 0 },
    uDrawProgress: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uSizeScale: { value: 1.0 },
    uAlphaScale: { value: 1.0 },
    uMap: { value: flareTex },
  };
  const flareGeom = new THREE.BufferGeometry();
  flareGeom.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  flareGeom.setAttribute('aBurstPos', new THREE.BufferAttribute(fBurst, 3));
  flareGeom.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
  flareGeom.setAttribute('aSize', new THREE.BufferAttribute(fSizes, 1));
  flareGeom.setAttribute('aPhase', new THREE.BufferAttribute(fPhases, 1));
  flareGeom.setAttribute('aDrawT', new THREE.BufferAttribute(fDrawT, 1));
  flareGeom.setAttribute('aTipFactor', new THREE.BufferAttribute(fTipFactor, 1));
  flareGeom.setAttribute('aAlphaWeight', new THREE.BufferAttribute(fAlphaWeight, 1));

  contentGroup.add(new THREE.Points(flareGeom, createTreePointsMaterial(flareUniforms)));

  // =============== 5. 树底璀璨星光汇聚地面（同步细腻加密至 4,600 颗，协调承托丰盈树体） ===============
  const GROUND_COUNT = 4600;
  const gPos = new Float32Array(GROUND_COUNT * 3);
  const gCol = new Float32Array(GROUND_COUNT * 3);
  const gSizes = new Float32Array(GROUND_COUNT);
  const gPhases = new Float32Array(GROUND_COUNT);

  for (let i = 0; i < GROUND_COUNT; i++) {
    const arm = i % 5;
    const t = Math.pow(Math.random(), 0.74);
    const r = 0.45 + t * 8.8;
    const a = (arm / 5) * Math.PI * 2 + r * 0.45 + (Math.random() - 0.5) * (0.48 + t * 0.82);

    gPos[i * 3] = Math.cos(a) * r;
    gPos[i * 3 + 1] = -4.34 + (Math.random() - 0.5) * 0.16 * (1 - t * 0.7);
    gPos[i * 3 + 2] = Math.sin(a) * r;

    const fade = 1.0 - Math.pow(t, 1.38);
    const baseC = i % 4 === 0 ? cChampagne : i % 3 === 0 ? cSakura : cFrostWhite;
    gCol[i * 3] = baseC.r * (0.34 + fade * 0.62);
    gCol[i * 3 + 1] = baseC.g * (0.34 + fade * 0.62);
    gCol[i * 3 + 2] = baseC.b * (0.34 + fade * 0.62);
    gSizes[i] = (2.6 + Math.random() * 4.5) * (0.46 + fade * 0.74);
    gPhases[i] = Math.random() * Math.PI * 2;
  }

  const groundUniforms = {
    uAlpha: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: particleTex },
  };
  const groundGeom = new THREE.BufferGeometry();
  groundGeom.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  groundGeom.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  groundGeom.setAttribute('aSize', new THREE.BufferAttribute(gSizes, 1));
  groundGeom.setAttribute('aPhase', new THREE.BufferAttribute(gPhases, 1));

  contentGroup.add(
    new THREE.Points(
      groundGeom,
      new THREE.ShaderMaterial({
        uniforms: groundUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        vertexShader: /* glsl */ `
          attribute float aSize;
          attribute float aPhase;
          uniform float uAlpha;
          uniform float uTime;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vA;
          void main() {
            vColor = color;
            vec3 p = position;
            p.y += sin(uTime * 0.9 + aPhase) * 0.025;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vA = (0.55 + 0.45 * sin(uTime * 2.0 + aPhase)) * uAlpha;
            gl_PointSize = aSize * uPixelRatio * (14.5 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          varying vec3 vColor;
          varying float vA;
          void main() {
            vec4 t = texture2D(uMap, gl_PointCoord);
            if (t.a < 0.02) discard;
            gl_FragColor = vec4(vColor * t.rgb, t.a * vA);
          }
        `,
      })
    )
  );

  const mistPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(11.8, 11.8),
    new THREE.MeshBasicMaterial({
      map: createSoftMistTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  mistPlane.rotation.x = -Math.PI / 2;
  mistPlane.position.y = -4.4;
  contentGroup.add(mistPlane);

  // =============== 6. 贯穿始终的唯一主角：高定 3D 切割水晶八角星 + 28 颗环绕微尘 ===============
  const topStarGroup = new THREE.Group();
  topStarGroup.position.copy(heroIdlePos);
  contentGroup.add(topStarGroup);

  const crystalStarMesh = create3DCrystalStar();
  topStarGroup.add(crystalStarMesh);

  const AURA_COUNT = 28;
  const auraBase = [];
  const auraPos = new Float32Array(AURA_COUNT * 3);
  const auraCol = new Float32Array(AURA_COUNT * 3);
  const auraSizes = new Float32Array(AURA_COUNT);
  const auraPhases = new Float32Array(AURA_COUNT);

  for (let i = 0; i < AURA_COUNT; i++) {
    const r = 0.55 + Math.random() * 0.95;
    const theta = (i / AURA_COUNT) * Math.PI * 2 + Math.random() * 0.4;
    const phi = Math.acos(2 * Math.random() - 1);
    auraBase.push({
      r,
      theta,
      phi,
      speed: (0.25 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -1),
      bob: Math.random() * Math.PI * 2,
    });
    const c = i % 3 === 0 ? cChampagne : i % 3 === 1 ? cFrostWhite : cSoftPink;
    auraCol[i * 3] = c.r;
    auraCol[i * 3 + 1] = c.g;
    auraCol[i * 3 + 2] = c.b;
    auraSizes[i] = 3.5 + Math.random() * 5.2;
    auraPhases[i] = Math.random() * Math.PI * 2;
  }

  const auraUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: particleTex },
  };
  const auraGeom = new THREE.BufferGeometry();
  auraGeom.setAttribute('position', new THREE.BufferAttribute(auraPos, 3));
  auraGeom.setAttribute('color', new THREE.BufferAttribute(auraCol, 3));
  auraGeom.setAttribute('aSize', new THREE.BufferAttribute(auraSizes, 1));
  auraGeom.setAttribute('aPhase', new THREE.BufferAttribute(auraPhases, 1));

  topStarGroup.add(
    new THREE.Points(
      auraGeom,
      new THREE.ShaderMaterial({
        uniforms: auraUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        vertexShader: /* glsl */ `
          attribute float aSize;
          attribute float aPhase;
          uniform float uTime;
          uniform float uPixelRatio;
          varying vec3 vColor;
          varying float vA;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vA = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 2.6 + aPhase), 1.6);
            gl_PointSize = aSize * uPixelRatio * (15.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          varying vec3 vColor;
          varying float vA;
          void main() {
            vec4 t = texture2D(uMap, gl_PointCoord);
            if (t.a < 0.02) discard;
            gl_FragColor = vec4(vColor * t.rgb, t.a * vA);
          }
        `,
      })
    )
  );

  function update(time, delta, morph, stageState) {
    const {
      heroStarStage = 'crowned',
      heroStarProgress = 0,
      heroGlobalU = 1,
      drawProgress = 1,
      groundReveal = 1,
      aspect = 1.6,
    } = stageState || {};

    const smoothMorph = morph * morph * (3 - 2 * morph);
    const isFlying =
      heroStarStage === 'flyin' || heroStarStage === 'draw' || heroStarStage === 'crown';

    topStarGroup.visible = true;
    painterGroup.visible = isFlying;

    if (heroStarStage === 'idle') {
      topStarGroup.position.set(
        heroIdlePos.x,
        heroIdlePos.y + Math.sin(time * 1.8) * 0.08,
        heroIdlePos.z
      );
      const breathe = 1.38 + Math.sin(time * 2.2) * 0.05;
      crystalStarMesh.scale.setScalar(breathe);
      crystalStarMesh.rotation.y = time * 0.55;
      crystalStarMesh.rotation.x = Math.sin(time * 0.9) * 0.1;
      crystalStarMesh.rotation.z = Math.cos(time * 0.8) * 0.06;
    } else if (isFlying) {
      const head = sampleContinuousHeroPath(heroGlobalU, aspect);
      topStarGroup.position.copy(head);

      // 全程丝滑尺寸曲线（封面 1.38 → 织树 0.78 → 加冕 1.0，无任何突变）
      let flyScale = 0.78;
      if (heroGlobalU < U_DRAW_START) {
        const s = THREE.MathUtils.smoothstep(heroGlobalU, 0, U_DRAW_START);
        flyScale = THREE.MathUtils.lerp(1.38, 0.78, s);
      } else if (heroGlobalU > U_DRAW_END) {
        const s = THREE.MathUtils.smoothstep(heroGlobalU, U_DRAW_END, 1.0);
        flyScale = THREE.MathUtils.lerp(0.78, 1.0, s);
      }
      crystalStarMesh.scale.setScalar(flyScale);
      crystalStarMesh.rotation.y = time * 2.9;
      crystalStarMesh.rotation.x = 0;
      crystalStarMesh.rotation.z = Math.sin(time * 1.6) * 0.14;

      // 彗尾淡入与树顶加冕柔和消散，衔接点全程 100% 不断尾
      const fadeIn = THREE.MathUtils.smoothstep(heroGlobalU, 0.0, 0.06);
      const fadeOut = 1.0 - THREE.MathUtils.smoothstep(heroGlobalU, 0.91, 1.0);
      painterUniforms.uOpacity.value = fadeIn * fadeOut;

      const trailStep = 0.00056;
      const arr = painterGeom.attributes.position.array;
      for (let i = 0; i < PAINTER_COUNT; i++) {
        const backU = Math.max(0, heroGlobalU - i * trailStep);
        const pt = sampleContinuousHeroPath(backU, aspect);
        arr[i * 3] = pt.x + painterScatter[i * 3];
        arr[i * 3 + 1] = pt.y + painterScatter[i * 3 + 1];
        arr[i * 3 + 2] = pt.z + painterScatter[i * 3 + 2];
      }
      painterGeom.attributes.position.needsUpdate = true;
    } else {
      topStarGroup.position.lerpVectors(topStarTreePos, topStarBurstPos, smoothMorph);
      crystalStarMesh.scale.setScalar(1.0);
      crystalStarMesh.rotation.y = time * 0.65;
      crystalStarMesh.rotation.x = 0;
      crystalStarMesh.rotation.z = Math.sin(time * 1.1) * 0.07;
    }

    // 环绕微尘星粒
    auraUniforms.uTime.value = time;
    const aArr = auraGeom.attributes.position.array;
    for (let i = 0; i < AURA_COUNT; i++) {
      const b = auraBase[i];
      const ang = b.theta + time * b.speed;
      const rad = b.r + Math.sin(time * 1.4 + b.bob) * 0.14;
      aArr[i * 3] = Math.sin(b.phi) * Math.cos(ang) * rad;
      aArr[i * 3 + 1] = Math.cos(b.phi) * rad + Math.sin(time * 1.1 + b.bob) * 0.08;
      aArr[i * 3 + 2] = Math.sin(b.phi) * Math.sin(ang) * rad;
    }
    auraGeom.attributes.position.needsUpdate = true;

    // 树心双层极柔暗玫雾光体积核
    coreMistUniforms.uDrawProgress.value = drawProgress;
    coreMistUniforms.uMorph.value = smoothMorph;
    coreMistUniforms.uTime.value = time;
    softVolumeCore.visible = drawProgress > 0.01 && smoothMorph < 0.88;

    // 移动端小屏防过曝自适应：窄屏下等比收细松针粒子并柔和叠加透明度，避免 7.5 万颗在小屏挤爆泛白
    const viewW = window.innerWidth;
    const mobileFactor = THREE.MathUtils.clamp((viewW - 360) / (920 - 360), 0, 1);
    const sizeScale = THREE.MathUtils.lerp(0.56, 1.0, mobileFactor);
    const alphaScale = THREE.MathUtils.lerp(0.54, 1.0, mobileFactor);

    // 38,000 -> 75,000 颗雪霜粉白松枝 + 极纤细香槟流动星尘丝 + 枝梢星芒
    treeUniforms.uMorph.value = smoothMorph;
    treeUniforms.uDrawProgress.value = drawProgress;
    treeUniforms.uTime.value = time;
    treeUniforms.uSizeScale.value = sizeScale;
    treeUniforms.uAlphaScale.value = alphaScale;

    ribUniforms.uMorph.value = smoothMorph;
    ribUniforms.uDrawProgress.value = drawProgress;
    ribUniforms.uTime.value = time;

    flareUniforms.uMorph.value = smoothMorph;
    flareUniforms.uDrawProgress.value = drawProgress;
    flareUniforms.uTime.value = time;
    flareUniforms.uSizeScale.value = THREE.MathUtils.lerp(0.72, 1.0, mobileFactor);
    flareUniforms.uAlphaScale.value = THREE.MathUtils.lerp(0.72, 1.0, mobileFactor);

    const gAlpha =
      Math.max(0, 1 - smoothMorph * 1.45) *
      groundReveal *
      THREE.MathUtils.lerp(0.56, 0.78, mobileFactor);
    groundUniforms.uAlpha.value = gAlpha;
    groundUniforms.uTime.value = time;
    mistPlane.material.opacity = gAlpha * 0.32;
  }

  return {
    root,
    contentGroup,
    branchTips,
    update,
  };
}

/**
 * 树心双层极柔暗玫雾光体积核：
 * - 用带自然微弧的 LatheGeometry 替代硬圆锥，外层轻柔托出暗玫瑰阴影体量，内层凝聚丝绒深玫核
 * - 强菲涅尔柔边衰减确保边缘 100% 羽毛般融入夜空，完全看不到几何边界、绝不发白过曝
 */
function createSoftRoseVolumeCore(sharedUniforms) {
  const group = new THREE.Group();

  const layers = [
    { scaleR: 1.04, opacity: 0.52, fresnelPow: 2.05, innerBoost: 0.0 },
    { scaleR: 0.66, opacity: 0.44, fresnelPow: 1.7, innerBoost: 0.28 },
  ];

  layers.forEach((cfg) => {
    const pts = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = 底部 (-3.95), 1 = 树顶 (5.1)
      const y = -3.95 + t * 9.05;
      // 略带冷杉自然腰身曲线与极微层叠柔波，彻底消除几何直边感
      const r =
        (Math.pow(1 - t, 0.92) * 2.75 + 0.06) *
        cfg.scaleR *
        (1.0 + Math.sin(t * Math.PI * 12.0) * 0.055);
      pts.push(new THREE.Vector2(r, y));
    }

    const geom = new THREE.LatheGeometry(pts, 36);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uDrawProgress: sharedUniforms.uDrawProgress,
        uMorph: sharedUniforms.uMorph,
        uTime: sharedUniforms.uTime,
        uBaseOpacity: { value: cfg.opacity },
        uFresnelPow: { value: cfg.fresnelPow },
        uInnerBoost: { value: cfg.innerBoost },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      vertexShader: /* glsl */ `
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying float vLocalY;
        void main() {
          vLocalY = position.y;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uDrawProgress;
        uniform float uMorph;
        uniform float uTime;
        uniform float uBaseOpacity;
        uniform float uFresnelPow;
        uniform float uInnerBoost;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying float vLocalY;

        void main() {
          if (uDrawProgress <= 0.002) discard;

          // 自上而下同步随织树进度显现
          float drawT = clamp((5.1 - vLocalY) / 9.05, 0.0, 1.0);
          float drawn = smoothstep(drawT - 0.06, drawT + 0.14, uDrawProgress);

          // 极柔菲涅尔羽化：正对镜头深邃有体量，侧边自然渐隐零硬边
          float ndotv = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
          float softSilhouette = pow(ndotv, uFresnelPow);

          // 顶部与底部柔和羽化过渡
          float yNorm = clamp((vLocalY + 3.95) / 9.05, 0.0, 1.0);
          float verticalFade = smoothstep(0.0, 0.16, yNorm) * smoothstep(1.0, 0.86, yNorm);

          // 丝绒暗玫瑰色阶：底深勃艮第玫瑰 → 中暗玫 → 顶柔和暖樱雾（稳稳衬托 7.5 万颗松针立体层次）
          vec3 colBot = vec3(0.21, 0.048, 0.138);
          vec3 colMid = vec3(0.36, 0.098, 0.245);
          vec3 colTop = vec3(0.50, 0.18, 0.335);
          vec3 col = mix(colBot, colMid, smoothstep(0.0, 0.55, yNorm));
          col = mix(col, colTop, smoothstep(0.55, 1.0, yNorm));
          col *= (1.0 + uInnerBoost * 0.25 + 0.06 * sin(uTime * 1.1 + yNorm * 3.0));

          float morphFade = max(0.0, 1.0 - uMorph * 1.35);
          float alpha = softSilhouette * verticalFade * drawn * morphFade * uBaseOpacity;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.renderOrder = -1;
    group.add(mesh);
  });

  return group;
}

function create3DCrystalStar() {
  const group = new THREE.Group();

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#fff7fb',
    emissive: '#ffd8ec',
    emissiveIntensity: 1.05,
    roughness: 0.06,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#ffe4b2',
    emissive: '#ffcf86',
    emissiveIntensity: 0.88,
    roughness: 0.16,
    metalness: 0.92,
  });

  const mainCone = new THREE.ConeGeometry(0.16, 0.72, 4);
  [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
  ].forEach(([dx, dy, dz]) => {
    const spike = new THREE.Mesh(mainCone, crystalMat);
    const v = new THREE.Vector3(dx, dy, dz);
    spike.position.copy(v).multiplyScalar(0.34);
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
    group.add(spike);
  });

  const diagCone = new THREE.ConeGeometry(0.08, 0.44, 4);
  for (let sx of [-1, 1]) {
    for (let sy of [-1, 1]) {
      for (let sz of [-1, 1]) {
        const v = new THREE.Vector3(sx, sy, sz).normalize();
        const s = new THREE.Mesh(diagCone, goldMat);
        s.position.copy(v).multiplyScalar(0.22);
        s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
        group.add(s);
      }
    }
  }

  return group;
}

/**
 * 树身雪霜粉白松针 Shader：
 * - 独立微钻自然眨眼 + 每 5.6 秒自下而上温柔掠过枝梢的轻柔香槟微光呼吸波
 */
function createTreePointsMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    vertexShader: /* glsl */ `
      attribute vec3 aBurstPos;
      attribute float aSize;
      attribute float aPhase;
      attribute float aDrawT;
      attribute float aTipFactor;
      attribute float aAlphaWeight;
      uniform float uMorph;
      uniform float uDrawProgress;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSizeScale;
      uniform float uAlphaScale;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 pos = mix(position, aBurstPos, uMorph);

        float swirl = sin(uMorph * 3.14159) * 1.25;
        float ang = swirl * (0.35 + fract(aPhase) * 0.75);
        float c = cos(ang);
        float s = sin(ang);
        pos.xz = mat2(c, -s, s, c) * pos.xz;
        pos.y += sin(uTime * 1.05 + aPhase) * 0.022;

        float drawn = aDrawT < 0.0
          ? 0.72
          : (uDrawProgress <= 0.002 ? 0.0 : smoothstep(aDrawT - 0.025, aDrawT + 0.06, uDrawProgress));

        float justBorn = (aDrawT < 0.0 || uDrawProgress <= 0.002)
          ? 0.0
          : exp(-pow((uDrawProgress - aDrawT) * 18.0, 2.0));

        // 轻柔魔法呼吸：每 5.6 秒一道极克制的香槟微光波自下而上掠过松枝枝梢
        float yNorm = clamp((position.y + 4.15) / 9.8, 0.0, 1.0);
        float waveFront = mod(uTime * 0.24, 1.38) - 0.18;
        float waveBand = exp(-pow((yNorm - waveFront) * 6.2, 2.0));
        float breathBoost = waveBand * (0.2 + 0.8 * aTipFactor) * (1.0 - uMorph) * smoothstep(0.9, 1.0, uDrawProgress);

        // 呼吸波掠过时给枝梢雪霜叠一层温润香槟柔辉（克制防过曝）
        vColor = mix(color, vec3(1.0, 0.93, 0.82), breathBoost * 0.3);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float twinkle = 0.66 + 0.34 * pow(0.5 + 0.5 * sin(uTime * 2.25 + aPhase), 1.45);
        // 乘以单粒柔和权重 aAlphaWeight 及移动端防过曝系数 uAlphaScale
        float weight = mix(aAlphaWeight, min(1.0, aAlphaWeight * 1.35), uMorph);
        vAlpha = clamp((twinkle * weight + breathBoost * 0.22) * drawn * uAlphaScale, 0.0, 1.0);

        gl_PointSize = aSize
          * uSizeScale
          * (1.0 + justBorn * 0.75 + breathBoost * 0.2)
          * (0.9 + twinkle * 0.18)
          * uPixelRatio
          * (16.6 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha < 0.01) discard;
        vec4 texColor = texture2D(uMap, gl_PointCoord);
        if (texColor.a < 0.02) discard;
        gl_FragColor = vec4(vColor * texColor.rgb, texColor.a * vAlpha);
      }
    `,
  });
}

/**
 * 极纤细香槟金流动星尘丝 Shader：
 * - 底丝若隐若现（不抢主树与分层松枝），两道丝滑星光脉冲波沿螺旋持续缓缓流动
 */
function createSilkRibbonMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    vertexShader: /* glsl */ `
      attribute vec3 aBurstPos;
      attribute float aSize;
      attribute float aPhase;
      attribute float aDrawT;
      uniform float uMorph;
      uniform float uDrawProgress;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uSizeScale;
      uniform float uAlphaScale;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 pos = mix(position, aBurstPos, uMorph);

        float swirl = sin(uMorph * 3.14159) * 1.25;
        float ang = swirl * (0.35 + fract(aPhase * 7.0) * 0.75);
        float c = cos(ang);
        float s = sin(ang);
        pos.xz = mat2(c, -s, s, c) * pos.xz;
        pos.y += sin(uTime * 1.2 + aPhase * 18.0) * 0.02;

        float drawn = uDrawProgress <= 0.002
          ? 0.0
          : smoothstep(aDrawT - 0.02, aDrawT + 0.055, uDrawProgress);

        float justBorn = uDrawProgress <= 0.002
          ? 0.0
          : exp(-pow((uDrawProgress - aDrawT) * 20.0, 2.0));

        // 沿螺旋自下而上（或顺向）缓缓流动的两道高光星波，平时若隐若现
        float flowWave = pow(0.5 + 0.5 * sin(aPhase * 12.56637 + uTime * 2.05), 4.5);
        float shimmer = 0.75 + 0.25 * sin(uTime * 3.6 + aPhase * 42.0);
        float baseGlow = (0.18 + flowWave * 0.78) * shimmer;

        vColor = mix(color, vec3(1.0, 0.97, 0.88), flowWave * 0.5);
        vAlpha = clamp((baseGlow + justBorn * 0.7) * drawn, 0.0, 1.0);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize
          * (0.78 + flowWave * 0.58 + justBorn * 0.8)
          * uPixelRatio
          * (15.5 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha < 0.01) discard;
        vec4 texColor = texture2D(uMap, gl_PointCoord);
        if (texColor.a < 0.02) discard;
        gl_FragColor = vec4(vColor * texColor.rgb, texColor.a * vAlpha);
      }
    `,
  });
}
