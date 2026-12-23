import * as THREE from 'three';
import {
  createBokehSnowTexture,
  createDiamondParticleTexture,
  createSnowflakeCrystalTexture,
  createSoftMistTexture,
} from './textures.js';

/**
 * 电影级 f/1.4 大光圈散景暗夜背景世界（保留纯净午夜玫瑰粉钻基调 + 强烈空间纵深层次）
 * 1. 360° 深邃午夜玫瑰暗夜穹顶 + 高空柔美暗玫银河
 * 2. 3 层电影 f/1.4 虚焦散景灯火光斑（暖香槟 / 柔樱粉 / 淡丁香，缓慢呼吸漂浮，营造真实焦外景深）
 * 3. 树后柔美电影轮廓背光体积光晕（勾勒圣诞树与 3D 装饰立体剪影）
 * 4. 2,200 颗深空闪烁冬夜繁星 + 偶发深空微流星
 * 5. 双层细腻电影感飘雪（远景细雪尘 + 中景缓旋六角冰晶雪花）
 */
export function createWinterAuroraWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const particleTex = createDiamondParticleTexture();
  const crystalSnowTex = createSnowflakeCrystalTexture();
  const cinemaBokehTex = createBokehSnowTexture();

  // =============== 1. 360° 深邃午夜玫瑰暗夜穹顶 + 柔和暗玫银河 ===============
  const skyUniforms = {
    uTime: { value: 0 },
    uWorldReveal: { value: 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uWorldReveal;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float y = clamp(vDir.y, -0.35, 1.0);

        // 丝绒质感深邃午夜玫瑰暗夜渐变（上下暗角衬托中心舞台层次）
        vec3 darkTop = vec3(0.014, 0.006, 0.032);
        vec3 darkMid = vec3(0.052, 0.019, 0.088);
        vec3 darkHorizon = vec3(0.11, 0.042, 0.148);
        vec3 darkBelow = vec3(0.032, 0.012, 0.052);

        vec3 col = mix(darkHorizon, darkMid, smoothstep(-0.04, 0.36, y));
        col = mix(col, darkTop, smoothstep(0.32, 0.88, y));
        col = mix(darkBelow, col, smoothstep(-0.32, -0.02, y));

        // 远景柔和斜向玫瑰星云暗雾（增加深空通透感）
        float bandCoord = vDir.x * 0.5 + vDir.y * 0.72 - vDir.z * 0.36;
        float milkyMask = exp(-pow((bandCoord - 0.28) * 3.6, 2.0)) * smoothstep(0.04, 0.38, y);
        vec2 uv = vec2(atan(vDir.z, vDir.x) * 2.4, vDir.y * 5.0);
        float cloud = fbm(uv + vec2(uTime * 0.005, 0.0));
        vec3 milkyCol = mix(vec3(0.18, 0.09, 0.26), vec3(0.38, 0.17, 0.34), cloud);
        col += milkyCol * milkyMask * pow(cloud, 1.4) * 0.45 * (0.4 + 0.6 * uWorldReveal);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  worldGroup.add(new THREE.Mesh(new THREE.SphereGeometry(105, 40, 28), skyMat));

  // =============== 2. 树后柔和电影轮廓背光体积光晕（立出圣诞树与 3D 彩球景深层次） ===============
  const backlightSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftMistTexture(),
      color: '#d86ea8',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  backlightSprite.position.set(0, 0.6, -9.5);
  backlightSprite.scale.set(22, 24, 1);
  worldGroup.add(backlightSprite);

  // =============== 3. 3 层电影 f/1.4 大光圈虚焦散景灯火光斑（暖香槟 / 樱花粉 / 淡丁香） ===============
  const bokehLayers = [
    // 远景大散景灯海（模拟圣诞夜远方温暖模糊的城市灯火）
    createCinemaBokehLayer({
      count: 68,
      radiusMin: 26,
      radiusMax: 52,
      yMin: -5.5,
      yMax: 15.5,
      sizeRange: [54, 130],
      opacity: 0.28,
      map: cinemaBokehTex,
    }),
    // 中景柔和散景光斑（树体四周柔和环绕，拉开空间纵深）
    createCinemaBokehLayer({
      count: 34,
      radiusMin: 15,
      radiusMax: 28,
      yMin: -4.2,
      yMax: 11.5,
      sizeRange: [34, 78],
      opacity: 0.24,
      map: cinemaBokehTex,
    }),
    // 极少量贴近前景边缘的电影虚焦大光斑
    createCinemaBokehLayer({
      count: 10,
      radiusMin: 9.5,
      radiusMax: 14.5,
      yMin: -3.0,
      yMax: 7.0,
      sizeRange: [64, 115],
      opacity: 0.14,
      map: cinemaBokehTex,
    }),
  ];
  bokehLayers.forEach((l) => worldGroup.add(l.points));

  // =============== 4. 2,200 颗深空闪烁冬夜繁星 + 偶发深空微流星 ===============
  const STAR_COUNT = 2200;
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  const starSizes = new Float32Array(STAR_COUNT);
  const starPhases = new Float32Array(STAR_COUNT);

  const starPalette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#ffe8f6'),
    new THREE.Color('#ffefc6'),
    new THREE.Color('#e2dcff'),
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(-0.2 + Math.random() * 1.2);
    const r = 78 + Math.random() * 14;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;

    const c = starPalette[i % starPalette.length];
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
    starSizes[i] = Math.random() > 0.92 ? 4.8 + Math.random() * 3.6 : 1.6 + Math.random() * 2.4;
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: particleTex },
  };
  const starGeom = new THREE.BufferGeometry();
  starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeom.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  starGeom.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeom.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

  worldGroup.add(
    new THREE.Points(
      starGeom,
      new THREE.ShaderMaterial({
        uniforms: starUniforms,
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
          varying float vAlpha;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vAlpha = 0.42 + 0.58 * pow(0.5 + 0.5 * sin(uTime * 1.9 + aPhase), 2.0);
            gl_PointSize = aSize * uPixelRatio * (54.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vec4 t = texture2D(uMap, gl_PointCoord);
            if (t.a < 0.03) discard;
            gl_FragColor = vec4(vColor * t.rgb, t.a * vAlpha);
          }
        `,
      })
    )
  );

  const shootingStar = createAmbientShootingStar(worldGroup, particleTex);

  // =============== 5. 双层细腻电影感飘雪 ===============
  const snowSystems = createSnowSystem(worldGroup, particleTex, crystalSnowTex);

  let currentWorldReveal = 0.0;

  function update(time, delta, morph, { worldReveal = 1, snowDensity = 1 } = {}) {
    const smoothMorph = morph * morph * (3 - 2 * morph);
    currentWorldReveal += (worldReveal - currentWorldReveal) * Math.min(1, delta * 1.8);

    skyUniforms.uTime.value = time;
    skyUniforms.uWorldReveal.value = currentWorldReveal;
    starUniforms.uTime.value = time;
    shootingStar.update(delta);

    // 树后柔和电影轮廓背光晕（聚合态托出树影，星河态轻柔化淡）
    backlightSprite.material.opacity =
      currentWorldReveal * (0.28 + 0.05 * Math.sin(time * 1.1)) * (1 - smoothMorph * 0.6);

    // 3 层大光圈虚焦散景灯火缓慢呼吸漂移
    bokehLayers.forEach((layer, idx) => {
      layer.uniforms.uTime.value = time;
      layer.uniforms.uOpacity.value = layer.baseOpacity * (0.35 + 0.65 * currentWorldReveal);
      layer.points.rotation.y = time * (idx === 0 ? 0.008 : idx === 1 ? -0.012 : 0.018);
    });

    snowSystems.update(time, delta, snowDensity);
  }

  return {
    worldGroup,
    update,
  };
}

/**
 * 电影 f/1.4 大光圈虚焦散景灯火层（暖香槟金 + 柔樱花粉 + 淡丁香紫）
 */
function createCinemaBokehLayer({ count, radiusMin, radiusMax, yMin, yMax, sizeRange, opacity, map }) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const palette = [
    new THREE.Color('#ffda9e'), // 温暖香槟圣诞灯火
    new THREE.Color('#ff9ecf'), // 柔美樱花粉散景
    new THREE.Color('#f7c4df'), // 浅珍珠粉
    new THREE.Color('#c892f0'), // 淡丁香紫夜灯
    new THREE.Color('#ffe8c4'), // 奶油暖白灯
  ];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const rad = radiusMin + Math.random() * (radiusMax - radiusMin);
    const y = yMin + Math.random() * (yMax - yMin);
    positions[i * 3] = Math.cos(angle) * rad;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * rad;

    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
    sizes[i] = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: map },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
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
      varying float vPulse;
      void main() {
        vColor = color;
        vec3 p = position;
        p.y += sin(uTime * 0.35 + aPhase) * 0.45;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vPulse = 0.55 + 0.45 * sin(uTime * 0.9 + aPhase);
        gl_PointSize = aSize * (0.9 + vPulse * 0.18) * uPixelRatio * (26.0 / max(6.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vPulse;
      void main() {
        vec4 t = texture2D(uMap, gl_PointCoord);
        if (t.a < 0.01) discard;
        gl_FragColor = vec4(vColor * t.rgb, t.a * uOpacity * vPulse);
      }
    `,
  });

  return {
    points: new THREE.Points(geom, mat),
    uniforms,
    baseOpacity: opacity,
  };
}

function createSnowSystem(parent, dotTex, crystalTex) {
  const layers = [
    createSnowLayer({
      count: 850,
      spreadX: 46,
      spreadY: 28,
      spreadZ: 38,
      sizeRange: [2.0, 4.4],
      speedRange: [0.32, 0.68],
      windAmp: 0.25,
      opacity: 0.62,
      map: dotTex,
      rotate: false,
    }),
    createSnowLayer({
      count: 150,
      spreadX: 36,
      spreadY: 24,
      spreadZ: 28,
      sizeRange: [10.0, 18.0],
      speedRange: [0.42, 0.82],
      windAmp: 0.42,
      opacity: 0.52,
      map: crystalTex,
      rotate: true,
    }),
  ];

  layers.forEach((l) => parent.add(l.points));

  function update(time, delta, density = 1) {
    const weights = [0.55 + 0.45 * density, 0.35 + 0.65 * density];
    layers.forEach((layer, idx) => {
      layer.uniforms.uTime.value = time;
      layer.uniforms.uOpacity.value = layer.baseOpacity * weights[idx];

      const posAttr = layer.geom.attributes.position;
      const arr = posAttr.array;
      const halfY = layer.spreadY * 0.5;
      const halfX = layer.spreadX * 0.5;

      for (let i = 0; i < layer.count; i++) {
        let x = arr[i * 3];
        let y = arr[i * 3 + 1];

        y -= layer.speeds[i] * delta;
        x += (Math.sin(time * 0.6 + layer.phases[i]) * layer.windAmp + 0.12) * delta;

        if (y < -halfY + 1.5) {
          y = halfY + 2.5;
          x = (Math.random() - 0.5) * layer.spreadX;
        }
        if (x > halfX) x = -halfX;
        if (x < -halfX) x = halfX;

        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;
    });
  }

  return { update };
}

function createSnowLayer({
  count,
  spreadX,
  spreadY,
  spreadZ,
  sizeRange,
  speedRange,
  windAmp,
  opacity,
  map,
  rotate,
}) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY + 2.0;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
    sizes[i] = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
    speeds[i] = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const uniforms = {
    uTime: { value: 0 },
    uOpacity: { value: opacity },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMap: { value: map },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vPhase;
      varying float vDepthAlpha;
      void main() {
        vPhase = aPhase;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDepthAlpha = smoothstep(2.0, 6.5, -mv.z);
        gl_PointSize = aSize * uPixelRatio * (19.0 / max(2.0, -mv.z));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uOpacity;
      varying float vPhase;
      varying float vDepthAlpha;
      void main() {
        vec2 uv = gl_PointCoord;
        ${
          rotate
            ? `
          float ang = uTime * 0.55 + vPhase;
          vec2 c = uv - 0.5;
          float cs = cos(ang);
          float sn = sin(ang);
          uv = mat2(cs, -sn, sn, cs) * c + 0.5;
          if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
        `
            : ''
        }
        vec4 tex = texture2D(uMap, uv);
        if (tex.a < 0.02) discard;
        gl_FragColor = vec4(tex.rgb, tex.a * uOpacity * vDepthAlpha);
      }
    `,
  });

  return {
    points: new THREE.Points(geom, mat),
    geom,
    uniforms,
    count,
    spreadX,
    spreadY,
    speeds,
    phases,
    windAmp,
    baseOpacity: opacity,
  };
}

function createAmbientShootingStar(parent, dotTex) {
  const DOTS = 24;
  const pos = new Float32Array(DOTS * 3);
  const cols = new Float32Array(DOTS * 3);
  for (let i = 0; i < DOTS; i++) {
    const f = 1 - i / (DOTS - 1);
    cols[i * 3] = 1.0 * f;
    cols[i * 3 + 1] = 0.92 * f;
    cols[i * 3 + 2] = 0.97 * f;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(cols, 3));

  const mat = new THREE.PointsMaterial({
    map: dotTex,
    size: 0.34,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const pts = new THREE.Points(geom, mat);
  parent.add(pts);

  let cooldown = 3.5;
  let active = false;
  let age = 0;
  let dur = 0.85;
  let start = new THREE.Vector3();
  let end = new THREE.Vector3();

  function spawn() {
    active = true;
    age = 0;
    dur = 0.75 + Math.random() * 0.35;
    const fromRight = Math.random() > 0.4;
    const sx = (fromRight ? 1 : -1) * (16 + Math.random() * 14);
    const sy = 14 + Math.random() * 12;
    const sz = -38 - Math.random() * 18;
    start.set(sx, sy, sz);
    end.set(sx + (fromRight ? -18 : 18), sy - (7 + Math.random() * 6), sz + 4);
  }

  function update(delta) {
    if (!active) {
      cooldown -= delta;
      if (cooldown <= 0) spawn();
      return;
    }

    age += delta;
    const t = age / dur;
    if (t >= 1) {
      active = false;
      mat.opacity = 0;
      cooldown = 5.5 + Math.random() * 4.5;
      return;
    }

    const arr = geom.attributes.position.array;
    for (let i = 0; i < DOTS; i++) {
      const kt = Math.max(0, t - i * 0.012);
      const p = new THREE.Vector3().lerpVectors(start, end, kt);
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    }
    geom.attributes.position.needsUpdate = true;
    mat.opacity = Math.sin(t * Math.PI) * 0.88;
  }

  return { update };
}
