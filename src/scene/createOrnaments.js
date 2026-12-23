import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createDiamondParticleTexture,
  createRomanticPhotoDataUrl,
  createStarFlareTexture,
} from './textures.js';

/**
 * 重构高定挂件与差异化尺寸聚散错落玫瑰丝绒礼盒：
 * 1. 拍立得照片 & 火漆情书信封：已彻底去掉顶部金属挂线与挂环，微增 3D 立体厚度；
 *    按“内 / 中 / 外”三层景深自然依偎在松枝怀抱里（第 1~5 层黄金视觉区，彻底避开底缘礼盒），
 *    带极温柔朝前微偏转避免转到侧面变成纯细线；
 * 2. 树底 4 个不同长宽高比例的高定玫瑰丝绒礼盒保留原有聚散错落位置与半藏惊喜感。
 */
export function createOrnamentsSystem(parentGroup, config, branchTips = []) {
  const interactables = [];
  const photoItems = [];
  const letterItems = [];
  const giftItems = [];

  const textureLoader = new THREE.TextureLoader();
  const sparkTex = createDiamondParticleTexture();
  const hintFlareTex = createStarFlareTexture(4, '#ffffff', '#ffe4b5');

  const tempQuat = new THREE.Quaternion();
  const lookDummy = new THREE.Object3D();
  const localCamPos = new THREE.Vector3();
  const itemForward = new THREE.Vector3();
  const toCamDir = new THREE.Vector3();

  const roseGoldMetalMat = new THREE.MeshStandardMaterial({
    color: '#e5b2a2',
    roughness: 0.2,
    metalness: 0.94,
  });

  // 仅挑选第 1 ~ 5 层松枝（避开最底层防止撞礼盒或掉出树底外缘）
  const hangableTips = branchTips.filter((t) => t.whorlIndex >= 1 && t.whorlIndex <= 5);

  // =============== 1. 真实 3D 立体拍立得相框（无金属线，内中外交错三层景深依偎松枝间） ===============
  const photoCount = config.photos.length;
  const photoDepths = [0.58, 0.88, 0.68, 0.86, 0.56, 0.82, 0.72, 0.60, 0.84, 0.66];

  config.photos.forEach((photo, i) => {
    const group = new THREE.Group();

    // 微增 3D 立体厚度，旋转到斜侧时依然饱满精致
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.3, 0.056), roseGoldMetalMat);
    group.add(bezel);

    const frameMat = new THREE.MeshStandardMaterial({
      color: '#e6d6df',
      roughness: 0.56,
      metalness: 0.04,
    });
    group.add(new THREE.Mesh(new THREE.BoxGeometry(1.03, 1.25, 0.068), frameMat));

    const initialSrc = photo.url || createRomanticPhotoDataUrl(photo);
    photo._resolvedUrl = initialSrc;

    const photoMat = new THREE.MeshStandardMaterial({
      color: '#e8e0e4',
      roughness: 0.45,
      metalness: 0.04,
    });

    const picGeom = new THREE.PlaneGeometry(0.89, 0.91);
    const picFront = new THREE.Mesh(picGeom, photoMat);
    picFront.position.set(0, 0.1, 0.036);
    group.add(picFront);

    const picBack = new THREE.Mesh(picGeom, photoMat);
    picBack.position.set(0, 0.1, -0.036);
    picBack.rotation.y = Math.PI;
    group.add(picBack);

    const depth = photoDepths[i % photoDepths.length];
    let treePos;
    if (hangableTips.length > 0) {
      const tipIdx =
        Math.floor(((i + 0.35) / photoCount) * hangableTips.length) % hangableTips.length;
      const tip = hangableTips[tipIdx];
      // 按内中外交错深度落在松枝真实弧线上（绝不飘出树外）
      treePos = new THREE.Vector3(
        tip.pos.x * depth,
        tip.pos.y + (1 - depth) * 0.48 + (i % 2 === 0 ? 0.06 : -0.1),
        tip.pos.z * depth
      );
    } else {
      const t = 0.22 + (i / Math.max(1, photoCount - 1)) * 0.6;
      const treeAngle = i * 2.39996 + 0.52;
      const treeR = (Math.pow(1 - t, 0.96) * 3.8 + 0.35) * depth;
      treePos = new THREE.Vector3(
        Math.cos(treeAngle) * treeR,
        -1.8 + t * 5.8,
        Math.sin(treeAngle) * treeR
      );
    }

    const treeEuler = new THREE.Euler(
      -0.08,
      Math.atan2(treePos.x, treePos.z) + (i % 2 === 0 ? 0.22 : -0.22),
      (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 3) * 0.02)
    );
    const treeQuat = new THREE.Quaternion().setFromEuler(treeEuler);

    const wallAngle = (i / photoCount) * Math.PI * 2 + 0.25;
    const wallR = 7.0 + (i % 2) * 1.45;
    const wallY = Math.sin(wallAngle * 2.0) * 1.9 + ((i % 3) - 1) * 0.55;
    const burstPos = new THREE.Vector3(
      Math.cos(wallAngle) * wallR,
      wallY,
      Math.sin(wallAngle) * wallR * 0.78 - 0.6
    );

    group.position.copy(treePos);
    group.quaternion.copy(treeQuat);
    parentGroup.add(group);

    const meta = {
      type: 'photo',
      id: photo.id,
      data: photo,
      group,
      frameMat,
      photoMat,
      treePos,
      treeQuat,
      burstPos,
      phase: i * 1.15,
      hovered: false,
    };

    tagInteractable(group, meta);
    photoItems.push(meta);
    interactables.push(meta);
  });

  // =============== 2. 真实 3D 玫瑰金火漆情书信封（无金属线，内中外交错藏于松枝间） ===============
  const letterCount = config.letters.length;
  const letterDepths = [0.84, 0.58, 0.74, 0.64];

  config.letters.forEach((letter, i) => {
    const group = createLuxuryEnvelopeMesh(roseGoldMetalMat);
    const depth = letterDepths[i % letterDepths.length];

    let treePos;
    if (hangableTips.length > 0) {
      const tipIdx =
        (Math.floor(((i + 0.18) / letterCount) * hangableTips.length) + 4) % hangableTips.length;
      const tip = hangableTips[tipIdx];
      treePos = new THREE.Vector3(
        tip.pos.x * depth,
        tip.pos.y + (1 - depth) * 0.46 + (i % 2 === 0 ? -0.06 : 0.08),
        tip.pos.z * depth
      );
    } else {
      const t = 0.28 + (i / Math.max(1, letterCount - 1)) * 0.48;
      const angle = i * 1.57 + 1.32;
      const treeR = (Math.pow(1 - t, 0.96) * 3.7 + 0.4) * depth;
      treePos = new THREE.Vector3(
        Math.cos(angle) * treeR,
        -1.6 + t * 5.4,
        Math.sin(angle) * treeR
      );
    }

    const treeEuler = new THREE.Euler(
      -0.06,
      Math.atan2(treePos.x, treePos.z) + (i % 2 === 0 ? -0.24 : 0.24),
      i % 2 === 0 ? 0.07 : -0.07
    );
    const treeQuat = new THREE.Quaternion().setFromEuler(treeEuler);

    const ba = (i / letterCount) * Math.PI * 2 + 0.78;
    const burstPos = new THREE.Vector3(
      Math.cos(ba) * 5.0,
      (i % 2 === 0 ? 1.7 : -1.6) + (i - 1.5) * 0.2,
      Math.sin(ba) * 4.0 + 0.4
    );

    group.position.copy(treePos);
    group.quaternion.copy(treeQuat);
    parentGroup.add(group);

    const meta = {
      type: 'letter',
      id: letter.id,
      data: letter,
      group,
      treePos,
      treeQuat,
      burstPos,
      phase: i * 1.6 + 0.5,
      hovered: false,
    };

    tagInteractable(group, meta);
    letterItems.push(meta);
    interactables.push(meta);
  });

  // =============== 3. 4 款明显不同尺寸与长宽比例的高定玫瑰丝绒礼盒（自然聚散 + 错落围树干） ===============
  const GROUND_Y = -4.42;
  const giftLayouts = [
    {
      // 现实礼物 ①（气垫梳藏于盒内）：大号稳重正方主礼盒（干枯玫瑰粉 + 烫金香槟丝带）
      size: [1.14, 0.74, 1.14],
      posXZ: [2.25, 1.85],
      rotY: -0.42,
      burstPos: new THREE.Vector3(-4.2, -2.35, 2.3),
      boxColor: '#c66a94',
      ribbonColor: '#e8c492',
      popDelay: 0.0,
    },
    {
      // 现实礼物 ②（护发精油藏于盒内）：修长高挑礼盒（深樱桃莓果 + 亮玫瑰金丝带），紧邻树干左前
      size: [0.68, 0.96, 0.68],
      posXZ: [-1.42, 1.55],
      rotY: 0.58,
      burstPos: new THREE.Vector3(4.25, -2.15, 2.2),
      boxColor: '#8c3460',
      ribbonColor: '#f0bfb0',
      popDelay: 0.22,
    },
    {
      // 彩蛋礼盒 ③（冬日偏爱券）：宽扁舒展大礼盒（柔藕粉 + 珠光香槟丝带），与礼盒②组成左翼错落聚落
      size: [1.26, 0.44, 0.94],
      posXZ: [-2.85, 0.42],
      rotY: 1.05,
      burstPos: new THREE.Vector3(-5.5, 2.2, 0.7),
      boxColor: '#cc92ae',
      ribbonColor: '#edd4b2',
      popDelay: 0.44,
    },
    {
      // 彩蛋礼盒 ④（星空祝福）：小巧迷你方礼盒（珍珠暖香槟 + 玫瑰金丝带），靠在礼盒①左前形成一大一小聚落
      size: [0.56, 0.46, 0.56],
      posXZ: [1.05, 2.68],
      rotY: 0.34,
      burstPos: new THREE.Vector3(5.6, 2.3, 0.6),
      boxColor: '#cfaea2',
      ribbonColor: '#e59f94',
      popDelay: 0.66,
    },
  ];

  config.gifts.forEach((gift, i) => {
    const layout = giftLayouts[i % giftLayouts.length];
    const [bw, bh, bd] = layout.size;
    const group = new THREE.Group();
    group.rotation.y = layout.rotY;

    const { boxGroup, lidPivot, lidBaseY } = createRoseVelvetBoxMesh(
      bw,
      bh,
      bd,
      layout.boxColor,
      layout.ribbonColor
    );
    group.add(boxGroup);

    // 专属 3D 迷你小模型：初始完全藏在盒内，点击拆盒才掀盖惊喜升起
    let heroModel = null;
    if (gift.modelType === 'comb') {
      heroModel = createPinkCushionCombModel();
    } else if (gift.modelType === 'calendar') {
      heroModel = createNewYearCalendarModel();
    } else {
      heroModel = createMiniCrystalStarModel(gift.accentColor || '#ffe4b2');
    }

    if (heroModel) {
      heroModel.position.set(0, bh * 0.45, 0);
      heroModel.scale.setScalar(0.01);
      heroModel.visible = false;
      group.add(heroModel);
    }

    const burstSparks = [];
    for (let s = 0; s < 16; s++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: sparkTex,
          color: s % 2 === 0 ? '#ffe4ad' : '#ffb8dc',
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sp.scale.set(0.22, 0.22, 1);
      group.add(sp);
      burstSparks.push({
        sprite: sp,
        angle: (s / 16) * Math.PI * 2,
        speed: 0.55 + (s % 4) * 0.22,
      });
    }

    const hintStar = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: hintFlareTex,
        color: '#ffe8c6',
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    hintStar.scale.set(0.54, 0.54, 1);
    hintStar.position.set(0, bh + 0.38, 0);
    group.add(hintStar);

    // 精确贴合雪地地面 GROUND_Y（每个礼盒底部原点在 y=0）
    const treePos = new THREE.Vector3(layout.posXZ[0], GROUND_Y, layout.posXZ[1]);
    group.position.copy(treePos);
    group.visible = false;
    parentGroup.add(group);

    const meta = {
      type: 'gift',
      id: gift.id,
      data: gift,
      group,
      lidPivot,
      lidBaseY,
      boxHeight: bh,
      heroModel,
      burstSparks,
      hintStar,
      treePos,
      burstPos: layout.burstPos.clone(),
      popDelay: layout.popDelay,
      opened: false,
      openProgress: 0,
      sparkProgress: 0,
      phase: i * 1.45,
      hovered: false,
    };

    tagInteractable(group, meta);
    giftItems.push(meta);
    interactables.push(meta);
  });

  let photosPreloaded = false;
  function preloadPhotos() {
    if (photosPreloaded) return;
    photosPreloaded = true;
    // 错峰分批柔和加载 9 张照片，避免首屏并发抢占手机网络带宽
    photoItems.forEach((item, idx) => {
      window.setTimeout(() => {
        const src = item.data._resolvedUrl || item.data.url;
        if (src) {
          loadTextureIntoMaterial(textureLoader, src, item.photoMat);
        }
      }, idx * 85);
    });
  }

  function updatePhotoImage(photoId, newUrl, customTitle) {
    const item = photoItems.find((p) => p.id === photoId);
    if (!item) return;
    item.data.url = newUrl;
    item.data._resolvedUrl = newUrl;
    if (customTitle) item.data.title = customTitle;
    loadTextureIntoMaterial(textureLoader, newUrl, item.photoMat);
  }

  function triggerGiftOpen(giftId) {
    const item = giftItems.find((g) => g.id === giftId);
    if (item) {
      if (!item.opened) {
        item.sparkProgress = 0.001;
      }
      item.opened = true;
    }
  }

  function resetGifts() {
    giftItems.forEach((item) => {
      item.opened = false;
      item.openProgress = 0;
      item.sparkProgress = 0;
    });
  }

  function update(time, delta, morph, camera, ornamentReveal = 1, giftPopElapsed = 99) {
    const smoothMorph = morph * morph * (3 - 2 * morph);
    const rev = THREE.MathUtils.clamp(ornamentReveal, 0, 1);
    const revScale = 0.01 + rev * 0.99;

    if (camera) {
      localCamPos.copy(camera.position);
      parentGroup.worldToLocal(localCamPos);
    }

    for (let i = 0; i < photoItems.length; i++) {
      const item = photoItems[i];
      item.group.visible = rev > 0.04;
      item.group.position.lerpVectors(item.treePos, item.burstPos, smoothMorph);
      item.group.position.y += Math.sin(time * 1.15 + item.phase) * 0.04;

      const baseModeScale = THREE.MathUtils.lerp(0.54, 1.36, smoothMorph);
      const targetScale = baseModeScale * (item.hovered ? 1.22 : 1.0) * revScale;
      item.group.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        Math.min(1, delta * 7.5)
      );

      if (camera) {
        lookDummy.position.copy(item.group.position);
        lookDummy.lookAt(localCamPos);
        // 聚合态保留真实 3D 立体角度，同时做 26% 温柔朝前微偏转，避免转到侧面缩成细线
        if (smoothMorph < 0.85) {
          itemForward.set(0, 0, 1).applyQuaternion(item.treeQuat);
          toCamDir.subVectors(localCamPos, item.group.position).normalize();
          if (itemForward.dot(toCamDir) < 0) {
            lookDummy.rotateY(Math.PI);
          }
        }
        const blend = THREE.MathUtils.lerp(0.26, 1.0, smoothMorph);
        tempQuat.copy(item.treeQuat).slerp(lookDummy.quaternion, blend);
        item.group.quaternion.copy(tempQuat);
        if (smoothMorph < 0.5) {
          item.group.rotateZ(Math.sin(time * 1.3 + item.phase) * 0.032 * (1 - smoothMorph));
        }
      } else {
        item.group.quaternion.copy(item.treeQuat);
        item.group.rotateZ(Math.sin(time * 1.3 + item.phase) * 0.036);
      }
    }

    for (let i = 0; i < letterItems.length; i++) {
      const item = letterItems[i];
      item.group.visible = rev > 0.04;
      item.group.position.lerpVectors(item.treePos, item.burstPos, smoothMorph);
      item.group.position.y += Math.cos(time * 1.25 + item.phase) * 0.042;

      const baseModeScale = THREE.MathUtils.lerp(0.56, 1.12, smoothMorph);
      const targetScale = baseModeScale * (item.hovered ? 1.24 : 1.0) * revScale;
      item.group.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        Math.min(1, delta * 7.5)
      );

      if (camera) {
        lookDummy.position.copy(item.group.position);
        lookDummy.lookAt(localCamPos);
        if (smoothMorph < 0.85) {
          itemForward.set(0, 0, 1).applyQuaternion(item.treeQuat);
          toCamDir.subVectors(localCamPos, item.group.position).normalize();
          if (itemForward.dot(toCamDir) < 0) {
            lookDummy.rotateY(Math.PI);
          }
        }
        const blend = THREE.MathUtils.lerp(0.26, 1.0, smoothMorph);
        tempQuat.copy(item.treeQuat).slerp(lookDummy.quaternion, blend);
        item.group.quaternion.copy(tempQuat);
        if (smoothMorph < 0.5) {
          item.group.rotateZ(Math.cos(time * 1.25 + item.phase) * 0.035 * (1 - smoothMorph));
        }
      } else {
        item.group.quaternion.copy(item.treeQuat);
        item.group.rotateZ(Math.cos(time * 1.25 + item.phase) * 0.04);
      }
    }

    for (let i = 0; i < giftItems.length; i++) {
      const item = giftItems[i];
      const localT = (giftPopElapsed - item.popDelay) / 0.72;
      if (localT <= 0) {
        item.group.visible = false;
        continue;
      }
      item.group.visible = true;

      const popNorm = Math.min(1, localT);
      const popEase = easeOutBack(popNorm);
      const hopArc = popNorm < 1 ? Math.sin(popNorm * Math.PI) * 0.8 : 0;

      item.group.position.lerpVectors(item.treePos, item.burstPos, smoothMorph);
      item.group.position.y +=
        hopArc + Math.sin(time * 1.2 + item.phase) * (smoothMorph * 0.08);

      const wobbleZ =
        popNorm < 1
          ? Math.sin(popNorm * Math.PI * 3) * 0.1 * (1 - popNorm)
          : Math.sin(time * 1.8 + item.phase) * (item.hovered ? 0.04 : 0);
      item.group.rotation.z = wobbleZ;

      const targetScale = (item.hovered ? 1.08 : 1.0) * Math.max(0.01, popEase);
      item.group.scale.setScalar(targetScale);

      const targetOpen = item.opened ? 1 : item.hovered ? 0.14 : 0;
      item.openProgress += (targetOpen - item.openProgress) * Math.min(1, delta * 5.2);

      if (item.lidPivot) {
        item.lidPivot.rotation.x = -item.openProgress * 1.22;
        item.lidPivot.rotation.z = item.openProgress * 0.14;
        item.lidPivot.position.y = item.lidBaseY + item.openProgress * 0.16;
      }

      if (item.heroModel) {
        const emerge = THREE.MathUtils.clamp((item.openProgress - 0.18) / 0.82, 0, 1);
        const easeModel = emerge > 0 ? 1 - Math.pow(1 - emerge, 3) : 0;
        item.heroModel.visible = emerge > 0.02;
        item.heroModel.position.y =
          item.boxHeight * 0.4 +
          easeModel * (item.boxHeight * 0.7 + 0.75) +
          (item.opened ? Math.sin(time * 2.1 + item.phase) * 0.05 : 0);
        item.heroModel.scale.setScalar(0.05 + easeModel * 1.04);
        if (item.opened) {
          item.heroModel.rotation.y += delta * 1.05;
        }
      }

      if (item.sparkProgress > 0 && item.sparkProgress < 1) {
        item.sparkProgress = Math.min(1, item.sparkProgress + delta * 1.25);
        const p = item.sparkProgress;
        const fade = Math.sin(p * Math.PI);
        item.burstSparks.forEach((bs) => {
          const r = p * 1.15 * bs.speed;
          bs.sprite.position.set(
            Math.cos(bs.angle) * r,
            item.boxHeight + p * 1.25 * bs.speed,
            Math.sin(bs.angle) * r
          );
          bs.sprite.material.opacity = fade * 0.92;
          bs.sprite.scale.setScalar(0.14 + fade * 0.24);
        });
      } else {
        item.burstSparks.forEach((bs) => {
          bs.sprite.material.opacity = 0;
        });
      }

      item.hintStar.position.y = item.opened
        ? item.boxHeight + 1.25
        : item.boxHeight + 0.36 + Math.sin(time * 2.2 + item.phase) * 0.05;
      item.hintStar.material.opacity =
        (item.opened ? 0.16 : 0.26 + (item.hovered ? 0.3 : 0)) +
        Math.sin(time * 2.5 + item.phase) * 0.07;
    }
  }

  return {
    interactables,
    photoItems,
    letterItems,
    giftItems,
    preloadPhotos,
    updatePhotoImage,
    triggerGiftOpen,
    resetGifts,
    update,
  };
}

/**
 * 差异化尺寸高定玫瑰丝绒礼盒（底面精准对齐 y=0，顶部为极简精致烫金十字丝带结，告别笨重蝴蝶结）
 */
function createRoseVelvetBoxMesh(bw, bh, bd, boxColor, ribbonColor) {
  const boxGroup = new THREE.Group();

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: boxColor,
    roughness: 0.72,
    metalness: 0.02,
    sheen: 0.9,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#ffd0e6'),
  });

  const seamMat = new THREE.MeshStandardMaterial({
    color: '#240c1d',
    roughness: 0.92,
  });

  const metallicRibbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.18,
    metalness: 0.92,
  });

  const lidH = Math.min(0.17, bh * 0.26);
  const bodyH = bh - lidH * 0.55;
  const ribW = Math.min(bw, bd) * 0.135;

  // 盒身（底面贴 y=0）
  const base = new THREE.Mesh(
    new RoundedBoxGeometry(bw, bodyH, bd, 3, 0.04),
    velvetMat
  );
  base.position.y = bodyH * 0.5;
  boxGroup.add(base);

  // 盒盖下方暗缝层次
  const seam = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.008, 0.024, bd + 0.008), seamMat);
  seam.position.y = bodyH - 0.02;
  boxGroup.add(seam);

  // 十字金属丝带
  const rib1 = new THREE.Mesh(
    new THREE.BoxGeometry(bw + 0.02, bodyH + 0.005, ribW),
    metallicRibbonMat
  );
  rib1.position.y = bodyH * 0.5;
  boxGroup.add(rib1);

  const rib2 = new THREE.Mesh(
    new THREE.BoxGeometry(ribW, bodyH + 0.005, bd + 0.02),
    metallicRibbonMat
  );
  rib2.position.y = bodyH * 0.5;
  boxGroup.add(rib2);

  // 盒身正面一枚精致金属封印
  const emblem = new THREE.Mesh(
    new THREE.CylinderGeometry(ribW * 0.55, ribW * 0.55, 0.024, 24),
    metallicRibbonMat
  );
  emblem.rotation.x = Math.PI / 2;
  emblem.position.set(0, bodyH * 0.5, bd * 0.5 + 0.015);
  boxGroup.add(emblem);

  // 可掀开盒盖
  const lidW = bw + 0.07;
  const lidD = bd + 0.07;
  const lidBaseY = bodyH + lidH * 0.15;
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, lidBaseY, -lidD * 0.5);
  boxGroup.add(lidPivot);

  const lid = new THREE.Mesh(
    new RoundedBoxGeometry(lidW, lidH, lidD, 3, 0.032),
    velvetMat
  );
  lid.position.set(0, 0, lidD * 0.5);
  lidPivot.add(lid);

  const lidRib1 = new THREE.Mesh(
    new THREE.BoxGeometry(lidW + 0.016, lidH + 0.012, ribW),
    metallicRibbonMat
  );
  lidRib1.position.set(0, 0, lidD * 0.5);
  lidPivot.add(lidRib1);

  const lidRib2 = new THREE.Mesh(
    new THREE.BoxGeometry(ribW, lidH + 0.012, lidD + 0.016),
    metallicRibbonMat
  );
  lidRib2.position.set(0, 0, lidD * 0.5);
  lidPivot.add(lidRib2);

  // 顶面极简高定扁缎带交叉结（精致高级、毫无粗苯感）
  const knot = new THREE.Mesh(
    new RoundedBoxGeometry(ribW * 1.45, 0.055, ribW * 1.45, 2, 0.018),
    metallicRibbonMat
  );
  knot.position.set(0, lidH * 0.5 + 0.025, lidD * 0.5);
  knot.rotation.y = Math.PI / 4;
  lidPivot.add(knot);

  return { boxGroup, lidPivot, lidBaseY };
}

function createPinkCushionCombModel() {
  const group = new THREE.Group();

  const pearlPinkMat = new THREE.MeshPhysicalMaterial({
    color: '#ea8eb8',
    roughness: 0.15,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    reflectivity: 0.95,
  });

  const cushionMat = new THREE.MeshPhysicalMaterial({
    color: '#efe2e8',
    roughness: 0.58,
    metalness: 0.02,
    sheen: 0.65,
  });

  const goldPinMat = new THREE.MeshStandardMaterial({
    color: '#f2ca8a',
    roughness: 0.18,
    metalness: 0.94,
  });

  const backShell = new THREE.Mesh(new THREE.SphereGeometry(0.38, 28, 20), pearlPinkMat);
  backShell.scale.set(0.86, 1.18, 0.25);
  backShell.position.set(0, 0.28, 0);
  group.add(backShell);

  const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), cushionMat);
  cushion.scale.set(0.82, 1.12, 0.17);
  cushion.position.set(0, 0.28, 0.068);
  group.add(cushion);

  const pinGeom = new THREE.CylinderGeometry(0.009, 0.012, 0.12, 8);
  const tipGeom = new THREE.SphereGeometry(0.018, 10, 10);

  const rows = 7;
  for (let r = 0; r < rows; r++) {
    const ny = (r / (rows - 1)) * 2 - 1;
    const y = 0.28 + ny * 0.27;
    const cols = Math.max(2, Math.round(5 * Math.sqrt(Math.max(0.15, 1 - ny * ny * 0.85))));
    for (let c = 0; c < cols; c++) {
      const nx = cols === 1 ? 0 : (c / (cols - 1)) * 2 - 1;
      const x = nx * 0.18 * Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.72));

      const pin = new THREE.Mesh(pinGeom, goldPinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(x, y, 0.145);
      group.add(pin);

      const tip = new THREE.Mesh(tipGeom, goldPinMat);
      tip.position.set(x, y, 0.205);
      group.add(tip);
    }
  }

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.082, 0.48, 20),
    pearlPinkMat
  );
  handle.position.set(0, -0.28, 0);
  group.add(handle);

  const handleEnd = new THREE.Mesh(new THREE.SphereGeometry(0.082, 20, 14), pearlPinkMat);
  handleEnd.position.set(0, -0.52, 0);
  group.add(handleEnd);

  group.rotation.z = -0.18;
  return group;
}

/**
 * 现实礼物 ② 专属 3D 迷你模型：2027 高定粉金台式新年日历
 */
function createNewYearCalendarModel() {
  const group = new THREE.Group();

  const standMat = new THREE.MeshPhysicalMaterial({
    color: '#d97ea8',
    roughness: 0.42,
    metalness: 0.08,
    sheen: 0.75,
    sheenColor: new THREE.Color('#ffd4ea'),
  });

  const ringMat = new THREE.MeshStandardMaterial({
    color: '#f2ca8a',
    roughness: 0.16,
    metalness: 0.94,
  });

  // 高清绘制 2027 奶油白烫金日历页面纹理
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 300;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fff9fc';
  ctx.fillRect(0, 0, 256, 300);

  // 顶栏暖粉装饰条
  const topG = ctx.createLinearGradient(0, 0, 256, 68);
  topG.addColorStop(0, '#f3a3c7');
  topG.addColorStop(1, '#e6b89c');
  ctx.fillStyle = topG;
  ctx.fillRect(0, 0, 256, 72);

  ctx.fillStyle = '#fff9fc';
  ctx.font = '600 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('JANUARY · 2027', 128, 46);

  // 居中大号烫金年份
  ctx.fillStyle = '#b9698e';
  ctx.font = '600 58px Georgia, serif';
  ctx.fillText('2027', 128, 144);

  // 精致日期圆点网格
  ctx.fillStyle = '#d7b4c6';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 7; col++) {
      const gx = 42 + col * 28.5;
      const gy = 178 + row * 22;
      ctx.beginPath();
      ctx.arc(gx, gy, row === 0 && col === 4 ? 5.5 : 3.2, 0, Math.PI * 2);
      if (row === 0 && col === 4) {
        ctx.fillStyle = '#e58ab4';
        ctx.fill();
        ctx.fillStyle = '#d7b4c6';
      } else {
        ctx.fill();
      }
    }
  }

  // 底部暖心署名
  ctx.fillStyle = '#a46484';
  ctx.font = '500 16px "Noto Serif SC", serif';
  ctx.fillText('To 祎祎 · 新年快乐', 128, 278);

  const pageTex = new THREE.CanvasTexture(c);
  pageTex.colorSpace = THREE.SRGBColorSpace;

  const pageMat = new THREE.MeshStandardMaterial({
    map: pageTex,
    roughness: 0.48,
    metalness: 0.04,
  });

  // A 字形台历三角背板支架
  const backBoard = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.66, 0.036, 2, 0.012), standMat);
  backBoard.position.set(0, 0.08, -0.1);
  backBoard.rotation.x = 0.24;
  group.add(backBoard);

  // 前侧微倾支架板
  const frontBoard = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.66, 0.036, 2, 0.012), standMat);
  frontBoard.position.set(0, 0.08, 0.1);
  frontBoard.rotation.x = -0.24;
  group.add(frontBoard);

  // 底部横撑底座
  const basePlate = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.035, 0.34, 2, 0.01), standMat);
  basePlate.position.set(0, -0.24, 0);
  group.add(basePlate);

  // 正面立体日历纸页叠层
  const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.54, 0.045), pageMat);
  pageBlock.position.set(0, 0.06, 0.145);
  pageBlock.rotation.x = -0.24;
  group.add(pageBlock);

  // 顶部 4 枚玫瑰金双线圈活页环
  const ringGeom = new THREE.TorusGeometry(0.056, 0.012, 10, 22);
  [-0.17, -0.06, 0.06, 0.17].forEach((rx) => {
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.position.set(rx, 0.4, 0.01);
    ring.rotation.y = Math.PI / 2;
    group.add(ring);
  });

  group.scale.setScalar(1.08);
  return group;
}

function createMiniCrystalStarModel(colorHex) {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    metalness: 0.38,
    clearcoat: 1.0,
  });
  const oct1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), mat);
  const oct2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), mat);
  oct2.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  group.add(oct1, oct2);
  return group;
}

function createLuxuryEnvelopeMesh(roseGoldMat) {
  const group = new THREE.Group();

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 176;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 256, 176);
  g.addColorStop(0, '#ecd8e2');
  g.addColorStop(1, '#d7a8be');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 176);

  ctx.strokeStyle = '#c89288';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 244, 164);

  ctx.strokeStyle = 'rgba(156, 94, 108, 0.58)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(6, 6);
  ctx.lineTo(128, 102);
  ctx.lineTo(250, 6);
  ctx.moveTo(6, 170);
  ctx.lineTo(100, 90);
  ctx.moveTo(250, 170);
  ctx.lineTo(156, 90);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  // 微增信封 3D 立体厚度并双面配玫瑰金火漆印，无顶部金属线
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.68, 0.06),
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.54,
      metalness: 0.05,
    })
  );
  group.add(body);

  const sealGeom = new THREE.CylinderGeometry(0.095, 0.105, 0.032, 24);
  const sealFront = new THREE.Mesh(sealGeom, roseGoldMat);
  sealFront.rotation.x = Math.PI / 2;
  sealFront.position.set(0, -0.04, 0.036);
  group.add(sealFront);

  const sealBack = new THREE.Mesh(sealGeom, roseGoldMat);
  sealBack.rotation.x = Math.PI / 2;
  sealBack.position.set(0, -0.04, -0.036);
  group.add(sealBack);

  return group;
}

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function tagInteractable(group, meta) {
  group.traverse((child) => {
    child.userData.interactable = meta;
  });
}

function loadTextureIntoMaterial(loader, url, material) {
  loader.load(url, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;

    // 自动按 object-fit: cover 居中裁切（竖图偏上保护人像头顶，绝不拉伸变形！）
    const img = tex.image;
    if (img && img.width && img.height) {
      const imgAspect = img.width / img.height;
      const frameAspect = 0.89 / 0.91;
      if (imgAspect > frameAspect) {
        const rx = frameAspect / imgAspect;
        tex.repeat.set(rx, 1);
        tex.offset.set((1 - rx) * 0.5, 0);
      } else {
        const ry = imgAspect / frameAspect;
        tex.repeat.set(1, ry);
        // 偏上裁切（0.64）保护人像头顶与笑颜居中
        tex.offset.set(0, (1 - ry) * 0.64);
      }
    }

    material.map = tex;
    material.needsUpdate = true;
  });
}
