import * as THREE from 'three';
import { createDiamondParticleTexture } from './textures.js';

/**
 * 高定珠宝多造型精品 3D 装饰系统 + 柔光萤火微灯串：
 * 1. 20 颗大小有主次对比的精品 3D 彩球（镜面玫瑰金 8 / 珠光白 6 / 丝绒玫瑰粉 6），内中外交错 + 轻盈微摆
 * 2. 8 枚高抛光玫瑰金立体八角小星（优雅慢转 + 切面高光）
 * 3. 8 枚 3D 立体六角冰晶雪花吊坠（清透珠光 + 优雅缓旋微晃）
 * 4. 8 枚 8 棱切面水滴水晶吊坠（钟摆轻晃 + 珠宝折射光泽）
 * 5. 140 颗柔光萤火暖灯珠（告别平面“小黄豆”，以纤细暖核 + 柔和星晕呼吸眨眼）
 */
export function createTreeDecorationsSystem(parentGroup, branchTips = []) {
  const group = new THREE.Group();
  parentGroup.add(group);

  const dummy = new THREE.Object3D();
  const tempPos = new THREE.Vector3();
  const haloTex = createDiamondParticleTexture();

  // =============== 共用精品材质 ===============
  const roseGoldMat = new THREE.MeshPhysicalMaterial({
    color: '#ecc0a8',
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 0.85,
  });

  const capMat = new THREE.MeshStandardMaterial({
    color: '#ecc69a',
    metalness: 0.92,
    roughness: 0.2,
  });

  const frostCrystalMat = new THREE.MeshPhysicalMaterial({
    color: '#f2f5ff',
    metalness: 0.22,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    sheen: 0.8,
    sheenColor: new THREE.Color('#ffd8ee'),
  });

  const dropCrystalMat = new THREE.MeshPhysicalMaterial({
    color: '#ffeaf5',
    metalness: 0.2,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
    transparent: true,
    opacity: 0.92,
  });

  const usableTips = branchTips.filter((t) => t.whorlIndex >= 1);

  // =============== 1. 20 颗精品 3D 彩球（拉大大小主次对比 + 轻盈微摆） ===============
  const ballMaterials = [
    new THREE.MeshPhysicalMaterial({
      color: '#e5a496',
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 0.75,
    }),
    new THREE.MeshPhysicalMaterial({
      color: '#e8dae2',
      metalness: 0.16,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
    new THREE.MeshPhysicalMaterial({
      color: '#c86492',
      metalness: 0.04,
      roughness: 0.64,
      sheen: 0.9,
      sheenColor: new THREE.Color('#ffc4e0'),
    }),
  ];

  const ballGeom = new THREE.SphereGeometry(0.165, 22, 16);
  const capGeom = new THREE.CylinderGeometry(0.036, 0.044, 0.055, 10);

  const counts = [8, 6, 6]; // 总计 20 颗
  const ballGroups = ballMaterials.map((mat, idx) => {
    const inst = new THREE.InstancedMesh(ballGeom, mat, counts[idx]);
    const caps = new THREE.InstancedMesh(capGeom, capMat, counts[idx]);
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    caps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(inst, caps);
    return { inst, caps, items: [] };
  });

  const ballDepthPattern = [0.54, 0.74, 0.9, 0.62, 0.84];
  const totalBalls = 20;
  for (let i = 0; i < totalBalls; i++) {
    const typeIdx = i < 8 ? 0 : i < 14 ? 1 : 2;
    let treePos;
    let drawT;
    let angle;
    let whorlRatio = 0.5;

    if (usableTips.length > 0) {
      const tip = usableTips[Math.floor((i / totalBalls) * usableTips.length) % usableTips.length];
      const depth = ballDepthPattern[i % ballDepthPattern.length];
      treePos = new THREE.Vector3(
        tip.pos.x * depth,
        tip.pos.y + (1 - depth) * 0.42 - 0.12,
        tip.pos.z * depth
      );
      drawT = tip.drawT;
      angle = tip.angle;
      whorlRatio = tip.whorlIndex / 6;
    } else {
      const d = 0.2 + (i / totalBalls) * 0.72;
      angle = i * 2.39996;
      const depth = ballDepthPattern[i % ballDepthPattern.length];
      const r = Math.pow(d, 0.95) * 3.8 * depth;
      treePos = new THREE.Vector3(Math.cos(angle) * r, 5.0 - d * 7.6, Math.sin(angle) * r);
      drawT = d;
      whorlRatio = d;
    }

    const bRad = 4.8 + (i % 6) * 1.25;
    const burstPos = new THREE.Vector3(
      Math.cos(angle) * bRad,
      ((i % 7) - 3) * 1.15,
      Math.sin(angle) * bRad * 0.8 - 1.0
    );

    // 明显的大小主次对比：下层大球更饱满（1.25~1.34）、上层小球更灵巧（0.72~0.92）
    const heroScale = 0.74 + whorlRatio * 0.36 + (i % 3 === 0 ? 0.24 : i % 3 === 1 ? 0.08 : -0.04);

    ballGroups[typeIdx].items.push({
      treePos,
      burstPos,
      scale: heroScale,
      drawT,
      phase: i * 1.15,
      swaySpeed: 1.05 + (i % 4) * 0.22,
    });
  }

  // =============== 2. 珠宝多造型精品 3D 挂饰（共 24 枚：8 玫瑰金星 + 8 立体冰晶雪花 + 8 棱面水滴水晶） ===============
  const jewelOrnaments = [];

  // 2.1 玫瑰金立体八角小星（8 枚）
  const starCount = 8;
  const starDepths = [0.88, 0.64, 0.82, 0.58, 0.9, 0.7, 0.84, 0.62];
  for (let i = 0; i < starCount; i++) {
    const mesh = createMiniRoseGoldStar(roseGoldMat);
    const placement = pickJewelPlacement(usableTips, i, starCount, 1, starDepths[i], 0.02);
    group.add(mesh);
    jewelOrnaments.push({
      kind: 'star',
      mesh,
      treePos: placement.treePos,
      burstPos: placement.burstPos,
      drawT: placement.drawT,
      baseScale: 0.85 + (i % 3) * 0.16,
      phase: i * 1.37,
      spinSpeed: (0.48 + (i % 3) * 0.16) * (i % 2 === 0 ? 1 : -1),
      swayAmp: 0.08,
    });
  }

  // 2.2 立体六角冰晶雪花吊坠（8 枚）
  const flakeCount = 8;
  const flakeDepths = [0.76, 0.92, 0.62, 0.86, 0.72, 0.9, 0.66, 0.82];
  for (let i = 0; i < flakeCount; i++) {
    const mesh = create3DSnowflakePendant(frostCrystalMat, roseGoldMat);
    const placement = pickJewelPlacement(usableTips, i, flakeCount, 3, flakeDepths[i], -0.14);
    group.add(mesh);
    jewelOrnaments.push({
      kind: 'snowflake',
      mesh,
      treePos: placement.treePos,
      burstPos: placement.burstPos,
      drawT: placement.drawT,
      baseScale: 0.84 + (i % 3) * 0.15,
      phase: i * 1.65 + 0.7,
      spinSpeed: (0.38 + (i % 4) * 0.12) * (i % 2 === 0 ? -1 : 1),
      swayAmp: 0.11,
    });
  }

  // 2.3 8 棱切面水滴水晶吊坠（8 枚）
  const dropCount = 8;
  const dropDepths = [0.84, 0.68, 0.9, 0.6, 0.82, 0.74, 0.88, 0.64];
  for (let i = 0; i < dropCount; i++) {
    const mesh = createFacetedCrystalDrop(dropCrystalMat, capMat);
    const placement = pickJewelPlacement(usableTips, i, dropCount, 5, dropDepths[i], -0.18);
    group.add(mesh);
    jewelOrnaments.push({
      kind: 'drop',
      mesh,
      treePos: placement.treePos,
      burstPos: placement.burstPos,
      drawT: placement.drawT,
      baseScale: 0.88 + (i % 3) * 0.14,
      phase: i * 1.9 + 1.2,
      spinSpeed: (0.42 + (i % 3) * 0.14) * (i % 2 === 0 ? 1 : -1),
      swayAmp: 0.16, // 水滴吊坠微摆最灵动优雅
    });
  }

  // =============== 3. 140 颗柔光萤火暖灯珠（告别平面“小黄豆”，带温润微光晕与柔和呼吸眨眼） ===============
  const LIGHT_COUNT = 140;
  const lightTreePos = new Float32Array(LIGHT_COUNT * 3);
  const lightBurstPos = new Float32Array(LIGHT_COUNT * 3);
  const lightCol = new Float32Array(LIGHT_COUNT * 3);
  const lightSizes = new Float32Array(LIGHT_COUNT);
  const lightPhases = new Float32Array(LIGHT_COUNT);
  const lightSpeeds = new Float32Array(LIGHT_COUNT);
  const lightDrawT = new Float32Array(LIGHT_COUNT);

  // 纤细微灯芯（极小立体高光点，辅以柔和光晕着色器）
  const coreGeom = new THREE.SphereGeometry(0.022, 8, 6);
  const coreMat = new THREE.MeshBasicMaterial({ color: '#fff4da' });
  const coreInst = new THREE.InstancedMesh(coreGeom, coreMat, LIGHT_COUNT);
  coreInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(coreInst);

  const warmAmber = new THREE.Color('#ffd38e');
  const warmCream = new THREE.Color('#fff1d0');
  const warmRose = new THREE.Color('#ffc2df');
  const lightCoreMeta = [];

  for (let i = 0; i < LIGHT_COUNT; i++) {
    let tx;
    let ty;
    let tz;
    let drawT;
    let angle;

    if (branchTips.length > 0) {
      const tip = branchTips[i % branchTips.length];
      const frac = 0.34 + ((i * 17) % 10) * 0.068;
      tx = tip.pos.x * frac + (Math.random() - 0.5) * 0.24;
      ty = tip.pos.y + (1 - frac) * 0.44 + (Math.random() - 0.5) * 0.14;
      tz = tip.pos.z * frac + (Math.random() - 0.5) * 0.24;
      drawT = tip.drawT;
      angle = tip.angle;
    } else {
      const d = 0.1 + (i / LIGHT_COUNT) * 0.85;
      angle = i * 2.39996;
      const r = Math.pow(d, 0.95) * 3.85;
      tx = Math.cos(angle) * r;
      ty = 5.2 - d * 7.8;
      tz = Math.sin(angle) * r;
      drawT = d;
    }

    const bx = Math.cos(angle) * (3.5 + (i % 12) * 1.1);
    const by = ((i % 11) - 5) * 0.85;
    const bz = Math.sin(angle) * (3.0 + (i % 10) * 0.95) - 1.0;

    lightTreePos[i * 3] = tx;
    lightTreePos[i * 3 + 1] = ty;
    lightTreePos[i * 3 + 2] = tz;
    lightBurstPos[i * 3] = bx;
    lightBurstPos[i * 3 + 1] = by;
    lightBurstPos[i * 3 + 2] = bz;

    const baseC = i % 5 === 0 ? warmRose : i % 2 === 0 ? warmAmber : warmCream;
    lightCol[i * 3] = baseC.r;
    lightCol[i * 3 + 1] = baseC.g;
    lightCol[i * 3 + 2] = baseC.b;

    const phase = Math.random() * Math.PI * 2;
    const speed = 1.6 + Math.random() * 2.1;
    lightSizes[i] = 11.5 + Math.random() * 8.5;
    lightPhases[i] = phase;
    lightSpeeds[i] = speed;
    lightDrawT[i] = drawT;

    lightCoreMeta.push({
      treePos: new THREE.Vector3(tx, ty, tz),
      burstPos: new THREE.Vector3(bx, by, bz),
      drawT,
      phase,
      speed,
    });
  }

  const lightUniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uDrawProgress: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: haloTex },
  };
  const lightGeom = new THREE.BufferGeometry();
  lightGeom.setAttribute('position', new THREE.BufferAttribute(lightTreePos, 3));
  lightGeom.setAttribute('aBurstPos', new THREE.BufferAttribute(lightBurstPos, 3));
  lightGeom.setAttribute('color', new THREE.BufferAttribute(lightCol, 3));
  lightGeom.setAttribute('aSize', new THREE.BufferAttribute(lightSizes, 1));
  lightGeom.setAttribute('aPhase', new THREE.BufferAttribute(lightPhases, 1));
  lightGeom.setAttribute('aSpeed', new THREE.BufferAttribute(lightSpeeds, 1));
  lightGeom.setAttribute('aDrawT', new THREE.BufferAttribute(lightDrawT, 1));

  const lightHaloPoints = new THREE.Points(
    lightGeom,
    new THREE.ShaderMaterial({
      uniforms: lightUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      vertexShader: /* glsl */ `
        attribute vec3 aBurstPos;
        attribute float aSize;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aDrawT;
        uniform float uTime;
        uniform float uMorph;
        uniform float uDrawProgress;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec3 p = mix(position, aBurstPos, uMorph);
          p.y += sin(uTime * 1.1 + aPhase) * 0.032;

          float drawn = uDrawProgress <= 0.002
            ? 0.0
            : smoothstep(aDrawT - 0.02, aDrawT + 0.06, uDrawProgress);

          // 温润萤火眨眼呼吸（柔和波浪高低起伏）
          float pulse = 0.38 + 0.62 * pow(0.5 + 0.5 * sin(uTime * aSpeed + aPhase), 1.8);
          vColor = color * (0.78 + pulse * 0.42);
          vAlpha = drawn * (0.28 + pulse * 0.72);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (0.76 + pulse * 0.44) * uPixelRatio * (18.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          if (vAlpha < 0.01) discard;
          vec4 tex = texture2D(uMap, gl_PointCoord);
          if (tex.a < 0.02) discard;
          gl_FragColor = vec4(vColor * tex.rgb, tex.a * vAlpha);
        }
      `,
    })
  );
  group.add(lightHaloPoints);

  function update(time, _delta, morph, drawProgress = 1) {
    const smoothMorph = morph * morph * (3 - 2 * morph);

    // 1. 更新 20 颗主次分明的精品彩球（带轻盈微摆）
    ballGroups.forEach((bg) => {
      bg.items.forEach((item, idx) => {
        const appear =
          drawProgress <= 0.002
            ? 0
            : THREE.MathUtils.smoothstep(drawProgress, item.drawT - 0.02, item.drawT + 0.08);
        const s = item.scale * appear * (1 - smoothMorph * 0.25);

        tempPos.lerpVectors(item.treePos, item.burstPos, smoothMorph);
        tempPos.y += Math.sin(time * item.swaySpeed + item.phase) * 0.036;

        const swayZ = Math.sin(time * item.swaySpeed + item.phase) * 0.09;
        const swayX = Math.cos(time * item.swaySpeed * 0.8 + item.phase) * 0.05;

        dummy.position.copy(tempPos);
        dummy.rotation.set(swayX, time * 0.3 + item.phase, swayZ);
        dummy.scale.setScalar(Math.max(0.0001, s));
        dummy.updateMatrix();
        bg.inst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(
          tempPos.x - Math.sin(swayZ) * 0.165 * s,
          tempPos.y + Math.cos(swayZ) * 0.165 * s,
          tempPos.z
        );
        dummy.scale.setScalar(Math.max(0.0001, s));
        dummy.updateMatrix();
        bg.caps.setMatrixAt(idx, dummy.matrix);
      });
      bg.inst.instanceMatrix.needsUpdate = true;
      bg.caps.instanceMatrix.needsUpdate = true;
    });

    // 2. 更新 24 枚珠宝多造型挂饰（玫瑰金星 / 冰晶雪花 / 棱面水滴水晶）
    for (let i = 0; i < jewelOrnaments.length; i++) {
      const item = jewelOrnaments[i];
      const appear =
        drawProgress <= 0.002
          ? 0
          : THREE.MathUtils.smoothstep(drawProgress, item.drawT - 0.02, item.drawT + 0.08);

      item.mesh.visible = appear > 0.01;
      if (!item.mesh.visible) continue;

      const s = item.baseScale * appear * (1 - smoothMorph * 0.18);
      item.mesh.position.lerpVectors(item.treePos, item.burstPos, smoothMorph);
      item.mesh.position.y += Math.sin(time * 1.35 + item.phase) * 0.045;
      item.mesh.scale.setScalar(s);

      // 优雅慢转 + 独立微风钟摆轻晃，让松枝间不断折射灵动高光
      item.mesh.rotation.y = time * item.spinSpeed + item.phase;
      item.mesh.rotation.z = Math.sin(time * 1.45 + item.phase) * item.swayAmp;
      item.mesh.rotation.x = Math.cos(time * 1.15 + item.phase) * (item.swayAmp * 0.65);
    }

    // 3. 更新 140 颗柔光萤火暖灯珠（柔晕 Shader + 极纤细灯芯）
    lightUniforms.uTime.value = time;
    lightUniforms.uMorph.value = smoothMorph;
    lightUniforms.uDrawProgress.value = drawProgress;

    for (let i = 0; i < lightCoreMeta.length; i++) {
      const item = lightCoreMeta[i];
      const appear =
        drawProgress <= 0.002
          ? 0
          : THREE.MathUtils.smoothstep(drawProgress, item.drawT - 0.02, item.drawT + 0.06);
      const pulse = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(time * item.speed + item.phase), 1.8);
      const s = appear * (0.55 + pulse * 0.65);

      tempPos.lerpVectors(item.treePos, item.burstPos, smoothMorph);
      tempPos.y += Math.sin(time * 1.1 + item.phase) * 0.032;
      dummy.position.copy(tempPos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(Math.max(0.0001, s));
      dummy.updateMatrix();
      coreInst.setMatrixAt(i, dummy.matrix);
    }
    coreInst.instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    update,
  };
}

/**
 * 为珠宝挂饰分配内中外交错的真实松枝位置
 */
function pickJewelPlacement(tips, i, total, offset, depth, yOffset) {
  let treePos;
  let drawT;
  let angle;

  if (tips.length > 0) {
    const idx = (Math.floor(((i + 0.25) / total) * tips.length) + offset) % tips.length;
    const tip = tips[idx];
    treePos = new THREE.Vector3(
      tip.pos.x * depth,
      tip.pos.y + (1 - depth) * 0.44 + yOffset,
      tip.pos.z * depth
    );
    drawT = tip.drawT;
    angle = tip.angle;
  } else {
    const d = 0.16 + (i / total) * 0.72;
    angle = i * 2.39996 + offset;
    const r = Math.pow(d, 0.95) * 3.7 * depth;
    treePos = new THREE.Vector3(Math.cos(angle) * r, 4.9 - d * 7.4 + yOffset, Math.sin(angle) * r);
    drawT = d;
  }

  const bRad = 4.5 + (i % 5) * 1.45;
  const burstPos = new THREE.Vector3(
    Math.cos(angle + offset * 0.3) * bRad,
    ((i % 6) - 2.5) * 1.18,
    Math.sin(angle + offset * 0.3) * bRad * 0.8 - 0.9
  );

  return { treePos, burstPos, drawT };
}

/**
 * 立体 3D 高抛光玫瑰金八角小星
 */
function createMiniRoseGoldStar(mat) {
  const g = new THREE.Group();
  const mainCone = new THREE.ConeGeometry(0.055, 0.22, 4);
  [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
  ].forEach(([dx, dy, dz]) => {
    const spike = new THREE.Mesh(mainCone, mat);
    const v = new THREE.Vector3(dx, dy, dz);
    spike.position.copy(v).multiplyScalar(0.1);
    spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
    g.add(spike);
  });

  const subCone = new THREE.ConeGeometry(0.03, 0.13, 4);
  for (let sx of [-1, 1]) {
    for (let sy of [-1, 1]) {
      const v = new THREE.Vector3(sx, sy, 0).normalize();
      const s = new THREE.Mesh(subCone, mat);
      s.position.copy(v).multiplyScalar(0.075);
      s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      g.add(s);
    }
  }
  return g;
}

/**
 * 立体 3D 六角冰晶雪花吊坠（六主晶枝 + 十二细侧晶枝 + 中心菱晶核）
 */
function create3DSnowflakePendant(crystalMat, goldMat) {
  const g = new THREE.Group();
  const armGeom = new THREE.CylinderGeometry(0.012, 0.012, 0.38, 6);
  const twigGeom = new THREE.CylinderGeometry(0.008, 0.008, 0.11, 5);

  for (let k = 0; k < 3; k++) {
    const rot = (k * Math.PI) / 3;
    const arm = new THREE.Mesh(armGeom, crystalMat);
    arm.rotation.z = rot;
    g.add(arm);

    // 主枝两端的 45° 冰晶分叉
    [-0.11, 0.11].forEach((dist) => {
      [-0.78, 0.78].forEach((branchAngle) => {
        const twig = new THREE.Mesh(twigGeom, crystalMat);
        const dirAngle = rot + Math.PI / 2;
        twig.position.set(Math.cos(dirAngle) * dist, Math.sin(dirAngle) * dist, 0);
        twig.rotation.z = rot + branchAngle;
        g.add(twig);
      });
    });
  }

  const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), goldMat);
  g.add(centerGem);
  return g;
}

/**
 * 8 棱切面水滴水晶吊坠（LatheGeometry 立体棱面 + 玫瑰金扣帽）
 */
function createFacetedCrystalDrop(crystalMat, capMat) {
  const g = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.001, -0.22),
    new THREE.Vector2(0.068, -0.14),
    new THREE.Vector2(0.098, -0.05),
    new THREE.Vector2(0.082, 0.05),
    new THREE.Vector2(0.036, 0.14),
    new THREE.Vector2(0.016, 0.19),
  ];
  const dropGeom = new THREE.LatheGeometry(profile, 8);
  dropGeom.computeVertexNormals();
  const drop = new THREE.Mesh(dropGeom, crystalMat);
  g.add(drop);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.045, 8), capMat);
  cap.position.y = 0.2;
  g.add(cap);

  return g;
}
