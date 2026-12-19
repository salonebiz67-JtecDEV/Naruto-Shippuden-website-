import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ASSETS } from '../../data/assets.ts';
import { useApp } from '../../context/AppContext.tsx';

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function HeroScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { effectiveQuality, preferences } = useApp();
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const shouldUseFallback =
    webglUnavailable ||
    preferences.reducedMotion ||
    !preferences.backgroundAnimations ||
    effectiveQuality === 'low';

  useEffect(() => {
    if (shouldUseFallback) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && effectiveQuality === 'high',
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, effectiveQuality === 'high' ? 2 : 1.5),
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl && effectiveQuality === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    // Scene + Fog matched to obsidian twilight sky
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090A0E');
    scene.fog = new THREE.FogExp2('#0B0E17', 0.022);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 180);
    camera.position.set(0, 10.5, 30);
    camera.lookAt(0, 4.2, -6);

    // Lighting rig: cool moonlit hemisphere + warm amber key + crimson/orange rim
    const hemi = new THREE.HemisphereLight('#5E74A6', '#1B1A22', 0.9);
    scene.add(hemi);

    const moonKey = new THREE.DirectionalLight('#A6BFE8', 1.4);
    moonKey.position.set(-18, 28, 12);
    if (renderer.shadowMap.enabled) {
      moonKey.castShadow = true;
      moonKey.shadow.mapSize.set(1024, 1024);
      moonKey.shadow.bias = -0.0005;
      moonKey.shadow.normalBias = 0.02;
    }
    scene.add(moonKey);

    const lanternKey = new THREE.PointLight('#F47721', 32, 34, 1.4);
    lanternKey.position.set(0, 6.2, 1.5);
    scene.add(lanternKey);

    const crimsonRim = new THREE.DirectionalLight('#A91D2B', 0.75);
    crimsonRim.position.set(18, 10, -24);
    scene.add(crimsonRim);

    // Ground terrain (extended beyond view so no floating box edge)
    const terrainGeo = new THREE.PlaneGeometry(160, 160, 48, 48);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const ridge =
        z < -12 ? Math.pow((-z - 12) * 0.16, 1.55) * (0.7 + 0.35 * Math.sin(x * 0.11)) : 0;
      const hills = Math.sin(x * 0.09) * Math.cos(z * 0.09) * 0.9;
      const valley = Math.exp(-x * x * 0.015) * -0.9;
      pos.setY(i, ridge + hills + valley);
    }
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      color: '#171C24',
      roughness: 0.92,
      metalness: 0.05,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Reflective moonlit valley river
    const riverGeo = new THREE.PlaneGeometry(6.5, 90);
    riverGeo.rotateX(-Math.PI / 2);
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: '#111B2B',
      roughness: 0.16,
      metalness: 0.35,
      clearcoat: 0.85,
    });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.position.set(0, -0.55, 8);
    scene.add(river);

    // Hokage Rock Cliff silhouettes (composite stone monoliths in background)
    const cliffGroup = new THREE.Group();
    const rockMat = new THREE.MeshStandardMaterial({
      color: '#2A2524',
      roughness: 0.94,
      metalness: 0.04,
    });
    const rockTrimMat = new THREE.MeshStandardMaterial({
      color: '#3B322C',
      roughness: 0.88,
      metalness: 0.06,
    });
    for (let i = -3; i <= 3; i++) {
      const h = 13 + Math.cos(i * 0.55) * 4.5 + (i === 0 ? 3 : 0);
      const col = new THREE.Mesh(new THREE.BoxGeometry(6.5, h, 8), rockMat);
      col.position.set(i * 6.2, h * 0.45, -24 + Math.abs(i) * 1.4);
      col.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
      cliffGroup.add(col);
      // Carved ledge accent
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 1.4), rockTrimMat);
      ledge.position.set(i * 6.2, h * 0.62, -19.8 + Math.abs(i) * 1.4);
      cliffGroup.add(ledge);
    }
    scene.add(cliffGroup);

    // Composite Multi-Part Japanese Pagoda Builder (5-tiered Konoha shrine tower)
    const woodDarkMat = new THREE.MeshStandardMaterial({ color: '#1F1A18', roughness: 0.82, metalness: 0.08 });
    const roofTileMat = new THREE.MeshStandardMaterial({ color: '#262B38', roughness: 0.52, metalness: 0.25 });
    const windowGlowMat = new THREE.MeshStandardMaterial({
      color: '#F47721',
      emissive: '#F47721',
      emissiveIntensity: 1.9,
      roughness: 0.3,
    });
    const crimsonPostMat = new THREE.MeshStandardMaterial({
      color: '#8C1D28',
      roughness: 0.55,
      metalness: 0.1,
    });

    function buildPagoda(tiers: number, baseSize: number): THREE.Group {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(baseSize * 1.15, 1.2, baseSize * 1.15), rockTrimMat);
      base.position.y = 0.6;
      g.add(base);

      let y = 1.2;
      for (let t = 0; t < tiers; t++) {
        const s = baseSize * Math.pow(0.84, t);
        const coreH = 2.0 - t * 0.12;
        const body = new THREE.Mesh(new THREE.BoxGeometry(s, coreH, s), t % 2 === 0 ? woodDarkMat : crimsonPostMat);
        body.position.y = y + coreH / 2;
        body.castShadow = true;
        g.add(body);

        // Glowing shoji lantern strip
        const glow = new THREE.Mesh(new THREE.BoxGeometry(s * 0.72, coreH * 0.38, s + 0.06), windowGlowMat);
        glow.position.y = y + coreH * 0.52;
        g.add(glow);

        // Layered sloped roof
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(s * 1.04, 1.25, 4),
          roofTileMat,
        );
        roof.rotation.y = Math.PI / 4;
        roof.position.y = y + coreH + 0.55;
        roof.castShadow = true;
        g.add(roof);

        y += coreH + 0.72;
      }

      // Brass finial spire
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.18, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: '#D99B43', roughness: 0.22, metalness: 0.9 }),
      );
      spire.position.y = y + 1.4;
      g.add(spire);
      return g;
    }

    const mainPagoda = buildPagoda(5, 4.6);
    mainPagoda.position.set(8.5, -0.3, -4);
    scene.add(mainPagoda);

    const sideShrine = buildPagoda(3, 3.4);
    sideShrine.position.set(-9.2, -0.2, -2.5);
    scene.add(sideShrine);

    // Arched bridge spanning valley stream
    const bridgeGroup = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.45, 2.2), woodDarkMat);
    deck.position.set(0, 0.45, 6);
    bridgeGroup.add(deck);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.5, 0.18), crimsonPostMat);
    railL.position.set(0, 0.9, 5);
    bridgeGroup.add(railL);
    const railR = railL.clone();
    railR.position.z = 7;
    bridgeGroup.add(railR);
    scene.add(bridgeGroup);

    // Instanced pine & maple trees surrounding the village
    const treeCount = effectiveQuality === 'high' ? 88 : 48;
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.8, 6);
    const canopyGeo = new THREE.ConeGeometry(1.15, 2.8, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#261D17', roughness: 0.95 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    let placed = 0;
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    while (placed < treeCount) {
      const tx = (rand() - 0.5) * 56;
      const tz = (rand() - 0.5) * 38 - 4;
      if (Math.abs(tx) < 5.2 && tz > -8) continue;
      if (Math.hypot(tx - 8.5, tz + 4) < 5.5) continue;
      if (Math.hypot(tx + 9.2, tz + 2.5) < 4.5) continue;
      const s = 0.75 + rand() * 0.75;
      dummy.position.set(tx, 0.4 * s, tz);
      dummy.scale.set(s, s, s);
      dummy.rotation.y = rand() * Math.PI * 2;
      dummy.updateMatrix();
      trunks.setMatrixAt(placed, dummy.matrix);

      dummy.position.set(tx, 2.1 * s, tz);
      dummy.updateMatrix();
      canopies.setMatrixAt(placed, dummy.matrix);

      if (rand() > 0.78) {
        tint.set('#8F321B'); // Autumn maple
      } else {
        tint.set(rand() > 0.5 ? '#1B2F2A' : '#182422'); // Deep pine
      }
      canopies.setColorAt(placed, tint);
      placed++;
    }
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    canopies.computeBoundingSphere();
    scene.add(trunks, canopies);

    // Rising orange & crimson chakra embers (THREE.Points)
    const particleCount = effectiveQuality === 'high' ? 160 : 80;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const orangeC = new THREE.Color('#F47721');
    const crimsonC = new THREE.Color('#A91D2B');
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (rand() - 0.5) * 34;
      pPositions[i * 3 + 1] = rand() * 16;
      pPositions[i * 3 + 2] = (rand() - 0.5) * 26;
      const c = i % 4 === 0 ? crimsonC : orangeC;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(pGeo, pMat);
    scene.add(embers);

    // Moon orb in upper sky
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 20, 20),
      new THREE.MeshBasicMaterial({ color: '#DDE6F5' }),
    );
    moonMesh.position.set(-14, 18, -42);
    scene.add(moonMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Gentle pointer parallax
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      currentPointer.x = THREE.MathUtils.damp(currentPointer.x, targetPointer.x, 3, dt);
      currentPointer.y = THREE.MathUtils.damp(currentPointer.y, targetPointer.y, 3, dt);

      camera.position.x = Math.sin(t * 0.14) * 3.8 + currentPointer.x * 2.2;
      camera.position.y = 10.2 + Math.sin(t * 0.22) * 0.45 - currentPointer.y * 0.9;
      camera.position.z = 29 + Math.cos(t * 0.1) * 1.4;
      camera.lookAt(0, 4.0, -5);

      lanternKey.intensity = 30 + Math.sin(t * 2.4) * 5;

      const attr = pGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let py = attr.getY(i) + dt * (0.65 + (i % 5) * 0.16);
        let px = attr.getX(i) + Math.sin(t * 0.7 + i) * dt * 0.22;
        if (py > 16.5) py = 0.2;
        attr.setXY(i, px, py);
      }
      attr.needsUpdate = true;

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      terrainGeo.dispose();
      terrainMat.dispose();
      riverGeo.dispose();
      riverMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      trunkGeo.dispose();
      canopyGeo.dispose();
      trunkMat.dispose();
      canopyMat.dispose();
      renderer.dispose();
    };
  }, [effectiveQuality, shouldUseFallback]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#090A0E]">
      {shouldUseFallback ? (
        <img
          src={ASSETS.heroKonoha}
          alt="Konohagakure hidden leaf valley at twilight"
          className={`w-full h-full object-cover ${
            preferences.reducedMotion || !preferences.backgroundAnimations ? '' : 'animate-ken-burns'
          }`}
        />
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}
      {/* Measured contrast scrim so DOM headings stay crisp over both 3D and image fallback */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#090A0E] via-[#090A0E]/40 to-[#090A0E]/55" />
    </div>
  );
}
