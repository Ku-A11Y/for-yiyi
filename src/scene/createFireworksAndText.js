import * as THREE from 'three';
import { createDiamondParticleTexture, createStarFlareTexture } from './textures.js';

/**
 * 电影级长流光垂坠柳絮 3D 烟花引擎（彻底告别零散碎点！）
 * - 每朵烟花由 88 根真实 3D 弯曲流光尾迹（每根 11 节历史轨迹构成绚丽金丝垂柳）+
 *   88 颗末端二次闪烁碎金微粒 + 中心暖光辉光组成
 * - 升空过程带细腻发光流光轨，炸裂呈现香槟鎏金 / 樱花粉金双层高级色温层次
 */
export function createFireworksSystem(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const sparkTex = createDiamondParticleTexture();
  const flareTex = createStarFlareTexture(4, '#ffffff', '#ffe4b0');
  const activeFireworks = [];

  const PALETTES = [
    { head: '#fff9e6', mid: '#ffd784', tail: '#d9769e' }, // 鎏金垂柳 → 樱粉余韵
    { head: '#fff6fb', mid: '#ff9ece', tail: '#c480eb' }, // 樱花粉金 → 丁香余韵
    { head: '#ffffff', mid: '#ffe4a8', tail: '#f598ba' }, // 香槟白金 → 玫瑰余韵
  ];

  function launch(side = 'left', customOffset = null) {
    const isLeft = side === 'left';
    const xBase = isLeft ? -(5.4 + Math.random() * 2.4) : 5.4 + Math.random() * 2.4;
    const targetY = 1.8 + Math.random() * 2.8;
    const zBase = -2.6 - Math.random() * 2.4;

    const targetPos = customOffset
      ? new THREE.Vector3(customOffset.x, customOffset.y, customOffset.z)
      : new THREE.Vector3(xBase, targetY, zBase);

    const startPos = new THREE.Vector3(
      targetPos.x + (Math.random() - 0.5) * 0.45,
      -5.4,
      targetPos.z
    );
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const cHead = new THREE.Color(pal.head);
    const cMid = new THREE.Color(pal.mid);
    const cTail = new THREE.Color(pal.tail);

    // 1. 升空流光细轨迹
    const ROCKET_SEGS = 14;
    const rocketPos = new Float32Array(ROCKET_SEGS * 3);
    const rocketCol = new Float32Array(ROCKET_SEGS * 3);
    for (let i = 0; i < ROCKET_SEGS; i++) {
      const f = 1 - i / (ROCKET_SEGS - 1);
      rocketCol[i * 3] = cHead.r * f;
      rocketCol[i * 3 + 1] = cMid.g * f;
      rocketCol[i * 3 + 2] = cMid.b * f;
    }
    const rocketGeom = new THREE.BufferGeometry();
    rocketGeom.setAttribute('position', new THREE.BufferAttribute(rocketPos, 3));
    rocketGeom.setAttribute('color', new THREE.BufferAttribute(rocketCol, 3));
    const rocketMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rocketLine = new THREE.Line(rocketGeom, rocketMat);
    group.add(rocketLine);

    // 2. 绽放长流光拖尾（88 根火花，每根记录 10 节历史轨迹 → 9 段线段）
    const SPARK_COUNT = 88;
    const TRAIL_LEN = 10;
    const SEGMENTS_PER_SPARK = TRAIL_LEN - 1;
    const TOTAL_VERTICES = SPARK_COUNT * SEGMENTS_PER_SPARK * 2;

    const trailPos = new Float32Array(TOTAL_VERTICES * 3);
    const trailCol = new Float32Array(TOTAL_VERTICES * 3);

    // 末端炽亮星头粒子
    const headPos = new Float32Array(SPARK_COUNT * 3);
    const headCol = new Float32Array(SPARK_COUNT * 3);
    const sparks = [];

    for (let i = 0; i < SPARK_COUNT; i++) {
      const isInner = i < 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = isInner ? 1.85 + Math.random() * 0.7 : 3.25 + Math.random() * 1.35;

      const history = [];
      for (let h = 0; h < TRAIL_LEN; h++) {
        history.push(targetPos.clone());
      }

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.cos(phi) * speed + 0.35;
      const vz = Math.sin(phi) * Math.sin(theta) * speed * 0.72;

      const cBase = isInner ? cHead : cMid;
      headCol[i * 3] = cBase.r * 1.35; // HDR 触发柔美星火 Bloom
      headCol[i * 3 + 1] = cBase.g * 1.35;
      headCol[i * 3 + 2] = cBase.b * 1.35;

      sparks.push({
        pos: targetPos.clone(),
        vel: new THREE.Vector3(vx, vy, vz),
        history,
        isInner,
        twinklePhase: Math.random() * Math.PI * 2,
      });

      // 预填每根流光拖尾的渐变顶点颜色（头亮金白 → 中樱粉金 → 尾柔和消散）
      for (let s = 0; s < SEGMENTS_PER_SPARK; s++) {
        const f0 = 1 - s / SEGMENTS_PER_SPARK;
        const f1 = 1 - (s + 1) / SEGMENTS_PER_SPARK;
        const col0 = f0 > 0.5 ? cMid.clone().lerp(cHead, (f0 - 0.5) * 2) : cTail.clone().lerp(cMid, f0 * 2);
        const col1 = f1 > 0.5 ? cMid.clone().lerp(cHead, (f1 - 0.5) * 2) : cTail.clone().lerp(cMid, f1 * 2);

        const vIdx = (i * SEGMENTS_PER_SPARK + s) * 6;
        trailCol[vIdx] = col0.r * Math.pow(f0, 0.85) * 1.25;
        trailCol[vIdx + 1] = col0.g * Math.pow(f0, 0.85) * 1.25;
        trailCol[vIdx + 2] = col0.b * Math.pow(f0, 0.85) * 1.25;
        trailCol[vIdx + 3] = col1.r * Math.pow(f1, 1.25) * 1.25;
        trailCol[vIdx + 4] = col1.g * Math.pow(f1, 1.25) * 1.25;
        trailCol[vIdx + 5] = col1.b * Math.pow(f1, 1.25) * 1.25;
      }
    }

    const trailGeom = new THREE.BufferGeometry();
    trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeom.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    const trailMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const trailLines = new THREE.LineSegments(trailGeom, trailMat);
    trailLines.visible = false;
    group.add(trailLines);

    const headGeom = new THREE.BufferGeometry();
    headGeom.setAttribute('position', new THREE.BufferAttribute(headPos, 3));
    headGeom.setAttribute('color', new THREE.BufferAttribute(headCol, 3));
    const headMat = new THREE.PointsMaterial({
      map: sparkTex,
      size: 0.28,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const headPoints = new THREE.Points(headGeom, headMat);
    headPoints.visible = false;
    group.add(headPoints);

    const flashSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        color: pal.head,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flashSprite.position.copy(targetPos);
    group.add(flashSprite);

    activeFireworks.push({
      phase: 'ascend',
      age: 0,
      ascendDur: 0.62 + Math.random() * 0.16,
      burstDur: 2.55,
      sampleAcc: 0,
      startPos,
      targetPos,
      rocketLine,
      rocketGeom,
      rocketMat,
      trailLines,
      trailGeom,
      trailMat,
      headPoints,
      headGeom,
      headMat,
      flashSprite,
      sparks,
      TRAIL_LEN,
      SEGMENTS_PER_SPARK,
    });
  }

  function update(delta) {
    for (let i = activeFireworks.length - 1; i >= 0; i--) {
      const fw = activeFireworks[i];
      fw.age += delta;

      if (fw.phase === 'ascend') {
        const t = Math.min(1, fw.age / fw.ascendDur);
        const eased = 1 - Math.pow(1 - t, 2.2);
        const arr = fw.rocketGeom.attributes.position.array;
        const count = arr.length / 3;
        for (let k = 0; k < count; k++) {
          const kt = Math.max(0, eased - k * 0.018);
          const p = new THREE.Vector3().lerpVectors(fw.startPos, fw.targetPos, kt);
          arr[k * 3] = p.x;
          arr[k * 3 + 1] = p.y;
          arr[k * 3 + 2] = p.z;
        }
        fw.rocketGeom.attributes.position.needsUpdate = true;

        if (t >= 1) {
          fw.phase = 'burst';
          fw.age = 0;
          fw.rocketLine.visible = false;
          fw.trailLines.visible = true;
          fw.headPoints.visible = true;
          fw.trailMat.opacity = 1;
          fw.headMat.opacity = 1;
        }
      } else {
        const t = fw.age / fw.burstDur;
        const drag = Math.pow(0.24, delta);
        fw.sampleAcc += delta;
        const shiftHistory = fw.sampleAcc >= 0.022;
        if (shiftHistory) fw.sampleAcc = 0;

        const tArr = fw.trailGeom.attributes.position.array;
        const hArr = fw.headGeom.attributes.position.array;

        for (let idx = 0; idx < fw.sparks.length; idx++) {
          const sp = fw.sparks[idx];
          sp.vel.multiplyScalar(drag);
          sp.vel.y -= 1.32 * delta; // 优雅柳絮垂坠弧线
          sp.pos.addScaledVector(sp.vel, delta);

          if (shiftHistory) {
            for (let h = fw.TRAIL_LEN - 1; h > 0; h--) {
              sp.history[h].copy(sp.history[h - 1]);
            }
          }
          sp.history[0].copy(sp.pos);

          hArr[idx * 3] = sp.pos.x;
          hArr[idx * 3 + 1] = sp.pos.y;
          hArr[idx * 3 + 2] = sp.pos.z;

          for (let s = 0; s < fw.SEGMENTS_PER_SPARK; s++) {
            const pA = sp.history[s];
            const pB = sp.history[s + 1];
            const vIdx = (idx * fw.SEGMENTS_PER_SPARK + s) * 6;
            tArr[vIdx] = pA.x;
            tArr[vIdx + 1] = pA.y;
            tArr[vIdx + 2] = pA.z;
            tArr[vIdx + 3] = pB.x;
            tArr[vIdx + 4] = pB.y;
            tArr[vIdx + 5] = pB.z;
          }
        }
        fw.trailGeom.attributes.position.needsUpdate = true;
        fw.headGeom.attributes.position.needsUpdate = true;

        // 末端二次微闪柳絮碎金效果
        const fade = Math.max(0, 1 - Math.pow(t, 1.55));
        const crackle = t > 0.55 ? 0.65 + 0.35 * Math.sin(fw.age * 34) : 1.0;
        fw.trailMat.opacity = fade * 0.92;
        fw.headMat.opacity = fade * crackle;
        fw.headMat.size = 0.28 * (0.55 + fade * 0.55);

        const flashFade = Math.max(0, 1 - fw.age * 4.2);
        fw.flashSprite.material.opacity = flashFade * 0.85;
        fw.flashSprite.scale.setScalar(1.1 + (1 - flashFade) * 2.4);

        if (t >= 1) {
          group.remove(fw.rocketLine, fw.trailLines, fw.headPoints, fw.flashSprite);
          fw.rocketGeom.dispose();
          fw.rocketMat.dispose();
          fw.trailGeom.dispose();
          fw.trailMat.dispose();
          fw.headGeom.dispose();
          fw.headMat.dispose();
          fw.flashSprite.material.dispose();
          activeFireworks.splice(i, 1);
        }
      }
    }
  }

  return {
    launch,
    update,
  };
}
