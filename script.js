
    (function () {
      const SLIDE_NAMES = ['Resin Necklace', 'Resin Bracelet', 'Resin Anklet', 'Resin Earrings'];
      const HERO_FALLBACK_IMGS = [
        'https://lh3.googleusercontent.com/aida/ALJJyrA3qbBqzpGgiqUb977Dw8MejtSYeT6adsnERnn16K-2ww613JLle2oBIek5ReeYRcx9PM7uMCOzF74wIoBaZPRRWjpVw7EPMTBI7NWgqSWWsCCadGjd0F91JoVOVXl3nAUOAkd-CM1g8QVFCsFtC_KHCbd-3EcOTlSxQM0OqzO9lY9fcOSjVrnoAMElRiSDUOj7r8nLPn6N-dX_EeDOqtB3H0c78neiMMV8HagjhCUXeDDVbG4JY4FPWY_bXw',
        'https://lh3.googleusercontent.com/aida/ALJJyrCQQFR12cK1wjPDLm43fuuAQ27AHlD95Bs5JvWMtYY68NRdeYdXlpNNKG8utV3gF4LCN0dW7-K9tRpeoyvjuDRlwcQyoyF7IwuIalXfGPqA6pZ1aMedHhoCBc9123raLmF4hS1Y6hzfxAFP8PVRh3u46rznGd_Z2oH9b_sCcicMIVHFqZNf_BaAErwdgdbRhlj1X1YioHTXlvR3Cy4xA6cLEzes55bIAsFiPnV4bwmD2mUlya5WYJBn2QiP1f0',
        'https://lh3.googleusercontent.com/aida/ALJJyrCj4DlBb7nBg7ne6oOP3T_jz2aWQpWcL9vu0wNTZ-oKnJ_0fqtfMCbkQ6EuBNs9DokFTVa3TUpF-61PT3ytQjVEId0obZjXgJ5ICF5bZaOQZDJGc_WvbB-gON2bmyAnqXzo5ztQdy9fdK927hdiT24VRDct7hTfhopYGr70YKBG7D2WBWwKWYG-sp-mUu0QteKir65lqi8_bTB-Cwi4a_nTrdQeEaC6dV6ImPW533hy4vRoA3UViyb1N6Jd',
        'https://lh3.googleusercontent.com/aida/ALJJyrAHYYVTUVsfq0hi2327TLdNoF60msLHEsG-uB53f3aneh5HOA1dvjjw_yV4WxAUBdzVXosJxF1-YSL4398fmfajAIUf3Uuphy8HylzfhNeOE0xu0DO-OQrgWb7ubik0cpFL2LRyeLuiXjo7U4_9WrmSiv_jE2Zu1K883xkoJiG-AGZLt5kJQR3ckrtFEBbPfF_8hIGc80MTUSmi_lcGWcDPHvNhRvodX3E3dEOD9tE1I-a1yzkCM5Mj7BScpg'
      ];

      const CRYSTAL_HEX = {
        transparent: 0xF5F8FC,
        golden: 0xE6B84C,
        purple: 0xB89CE8,
        pink: 0xEB9CB3
      };

      const TINT_CONFIG = {
        transparent: { hex: null, label: 'White / Clear Crystal' },
        golden: { hex: '#E0A422', label: 'Golden Crystal' },
        purple: { hex: '#9C6FE8', label: 'Light Purple Crystal' },
        pink: { hex: '#E86388', label: 'Floral Pink Crystal' }
      };

      const SHADE_NAMES = {
        transparent: 'White / Clear Crystal',
        golden: 'Golden Crystal',
        purple: 'Light Purple Crystal',
        pink: 'Floral Pink Crystal'
      };

      function applyResinTint(imgEl, overlayEl, colourKey) {
        if (!imgEl || !overlayEl) return;
        const cfg = TINT_CONFIG[colourKey] || TINT_CONFIG.transparent;
        if (!cfg.hex) {
          overlayEl.style.opacity = '0';
          overlayEl.style.backgroundColor = 'transparent';
        } else {
          overlayEl.style.backgroundColor = cfg.hex;
          overlayEl.style.opacity = '0.92';
        }
      }

      // --- THREE.JS STUDIO ENVIRONMENT & FLAT-DOMED CRYSTAL CABOCHON BUILDERS ---
      function buildStudioEnvMap(renderer) {
        if (!window.THREE || !THREE.PMREMGenerator) return null;
        try {
          const pmrem = new THREE.PMREMGenerator(renderer);
          pmrem.compileEquirectangularShader();
          const envScene = new THREE.Scene();
          envScene.background = new THREE.Color(0x1E1C22);

          const addSoftbox = function (color, intensity, pos, rot, size) {
            const mat = new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide });
            mat.color.multiplyScalar(intensity);
            const panel = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), mat);
            panel.position.set(pos[0], pos[1], pos[2]);
            panel.rotation.set(rot[0], rot[1], rot[2]);
            envScene.add(panel);
          };

          // Warm ivory overhead softbox + champagne & cool rim softboxes for realistic glass reflections
          addSoftbox(0xFFFDF8, 3.2, [0, 6, 2], [Math.PI / 2.4, 0, 0], [10, 6]);
          addSoftbox(0xF6DFB0, 2.4, [5.5, 2.5, 3], [0, -Math.PI / 3, 0], [5, 7]);
          addSoftbox(0xE8EEFF, 2.2, [-5.5, 1.5, 3], [0, Math.PI / 3, 0], [5, 7]);
          addSoftbox(0xFFFFFF, 1.8, [0, -5, 2], [-Math.PI / 2, 0, 0], [8, 5]);

          const rt = pmrem.fromScene(envScene, 0.04);
          pmrem.dispose();
          return rt.texture;
        } catch (e) {
          return null;
        }
      }

      function createCrystalMaterial(hexColor, isGlitter) {
        const isClear = hexColor === CRYSTAL_HEX.transparent;
        const mat = new THREE.MeshPhysicalMaterial({
          color: hexColor,
          metalness: 0.0,
          roughness: isGlitter ? 0.08 : 0.02,
          clearcoat: 1.0,
          clearcoatRoughness: 0.01,
          reflectivity: 1.0,
          transparent: true,
          opacity: isClear ? 0.45 : 0.68,
          envMapIntensity: 2.5,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        mat.userData.isResinCrystal = true;
        return mat;
      }

      function createInvisibleThreadMaterial() {
        return new THREE.MeshPhysicalMaterial({
          color: 0xECE8E1,
          roughness: 0.25,
          transparent: true,
          opacity: 0.36,
          reflectivity: 0.6
        });
      }

      function createGoldMetalMaterial() {
        return new THREE.MeshStandardMaterial({
          color: 0xD8B46E,
          metalness: 0.92,
          roughness: 0.18,
          envMapIntensity: 1.6
        });
      }

      function createFlatCrystalCabochon(radius, resinMat, isTeardrop) {
        const group = new THREE.Group();
        const geo = new THREE.SphereGeometry(radius, 28, 20);
        const drop = new THREE.Mesh(geo, resinMat);
        // Flat, round and slightly domed like real hand-poured resin drops
        drop.scale.set(1.0, isTeardrop ? 1.38 : 1.0, 0.34);
        group.add(drop);
        return group;
      }

      function createNecklaceModel(hexColor, isGlitter) {
        const root = new THREE.Group();
        const resinMat = createCrystalMaterial(hexColor, isGlitter);
        const threadMat = createInvisibleThreadMaterial();
        const goldMat = createGoldMetalMaterial();

        // Natural downward U-drape curve
        const pts = [];
        for (let i = 0; i <= 48; i++) {
          const t = (i / 48) * Math.PI * 1.45 - Math.PI * 0.725;
          const x = Math.sin(t) * 1.18;
          const y = -Math.cos(t) * 0.58 + 0.38;
          const z = Math.cos(t * 1.6) * 0.14;
          pts.push(new THREE.Vector3(x, y, z));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const cord = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.012, 8, false), threadMat);
        root.add(cord);

        // Graduated flat-domed resin drops along the U-drape
        const dropParams = [0.22, 0.32, 0.41, 0.5, 0.59, 0.68, 0.78];
        dropParams.forEach(function (u) {
          const p = curve.getPointAt(u);
          const distCenter = Math.abs(u - 0.5);
          const r = 0.078 + (1 - distCenter * 2) * 0.042;
          const cab = createFlatCrystalCabochon(r, resinMat, false);
          cab.position.copy(p);
          cab.lookAt(p.x, p.y, p.z + 2);
          root.add(cab);
        });

        // Delicate Y-drop connecting cleanly from the lowest point (u=0.5, y=-0.20)
        const centerPt = curve.getPointAt(0.5);
        const dropCurve = new THREE.CatmullRomCurve3([
          centerPt,
          new THREE.Vector3(0, centerPt.y - 0.24, centerPt.z + 0.04),
          new THREE.Vector3(0, centerPt.y - 0.52, centerPt.z + 0.02)
        ]);
        root.add(new THREE.Mesh(new THREE.TubeGeometry(dropCurve, 16, 0.011, 8, false), threadMat));

        const midDrop = createFlatCrystalCabochon(0.088, resinMat, false);
        midDrop.position.set(0, centerPt.y - 0.25, centerPt.z + 0.04);
        root.add(midDrop);

        // Champagne gold bail & teardrop pendant
        const bail = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 10, 20), goldMat);
        bail.position.set(0, centerPt.y - 0.52, centerPt.z + 0.02);
        root.add(bail);

        const pendant = createFlatCrystalCabochon(0.145, resinMat, true);
        pendant.position.set(0, centerPt.y - 0.69, centerPt.z + 0.02);
        root.add(pendant);

        return root;
      }

      function createBraceletModel(hexColor, isGlitter) {
        const root = new THREE.Group();
        const resinMat = createCrystalMaterial(hexColor, isGlitter);
        const threadMat = createInvisibleThreadMaterial();
        const goldMat = createGoldMetalMaterial();

        const band = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.012, 10, 64), threadMat);
        band.rotation.x = Math.PI / 2.25;
        root.add(band);

        const count = 9;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const r = i === 0 ? 0.115 : 0.082;
          const cab = createFlatCrystalCabochon(r, resinMat, false);
          const x = Math.cos(angle) * 0.86;
          const z = Math.sin(angle) * 0.86;
          cab.position.set(x, -z * Math.cos(Math.PI / 2.25) * 0.2, z);
          cab.lookAt(x * 2, 0, z * 2);
          root.add(cab);
        }

        const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 10, 20), goldMat);
        clasp.position.set(-0.86, 0, 0);
        root.add(clasp);

        root.rotation.x = 0.35;
        return root;
      }

      function createAnkletModel(hexColor, isGlitter) {
        const root = new THREE.Group();
        const resinMat = createCrystalMaterial(hexColor, isGlitter);
        const threadMat = createInvisibleThreadMaterial();
        const goldMat = createGoldMetalMaterial();

        const band = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.01, 10, 64), threadMat);
        band.rotation.x = Math.PI / 2.4;
        root.add(band);

        for (let i = 0; i < 7; i++) {
          const angle = (i / 7) * Math.PI * 2;
          const cab = createFlatCrystalCabochon(0.072, resinMat, false);
          const x = Math.cos(angle) * 0.95;
          const z = Math.sin(angle) * 0.95;
          cab.position.set(x, 0, z);
          cab.lookAt(x * 2, 0, z * 2);
          root.add(cab);
        }

        const charm = createFlatCrystalCabochon(0.095, resinMat, true);
        charm.position.set(0, -0.16, 0.95);
        root.add(charm);

        const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), goldMat);
        clasp.position.set(0, 0, -0.95);
        root.add(clasp);

        root.rotation.x = 0.42;
        return root;
      }

      function createEarringsModel(hexColor, isGlitter) {
        const root = new THREE.Group();
        const resinMat = createCrystalMaterial(hexColor, isGlitter);
        const goldMat = createGoldMetalMaterial();

        [-0.46, 0.46].forEach(function (offsetX) {
          const pair = new THREE.Group();
          const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 12, 28, Math.PI * 1.4), goldMat);
          hook.position.set(0, 0.62, 0);
          hook.rotation.z = 0.25;
          pair.add(hook);

          const topStud = createFlatCrystalCabochon(0.085, resinMat, false);
          topStud.position.set(0, 0.42, 0);
          pair.add(topStud);

          const link = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), goldMat);
          link.position.set(0, 0.25, 0);
          pair.add(link);

          const drop = createFlatCrystalCabochon(0.165, resinMat, true);
          drop.position.set(0, 0.02, 0);
          pair.add(drop);

          pair.position.x = offsetX;
          root.add(pair);
        });
        return root;
      }

      function createHijabPinModel(hexColor, isGlitter) {
        const root = new THREE.Group();
        const resinMat = createCrystalMaterial(hexColor, isGlitter);
        const goldMat = createGoldMetalMaterial();

        // Delicate champagne-gold pin shaft angled gracefully
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.008, 1.75, 14), goldMat);
        shaft.rotation.z = -0.58;
        root.add(shaft);

        // Safety pearl/gold end cap
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 16), goldMat);
        cap.position.set(-0.48, -0.73, 0);
        root.add(cap);

        // Clustered flat-domed crystal cabochons at the pin head
        const head = new THREE.Group();
        head.position.set(0.48, 0.73, 0.02);

        const mainCab = createFlatCrystalCabochon(0.15, resinMat, false);
        head.add(mainCab);

        const sideA = createFlatCrystalCabochon(0.092, resinMat, false);
        sideA.position.set(-0.15, -0.1, 0.02);
        head.add(sideA);

        const sideB = createFlatCrystalCabochon(0.082, resinMat, false);
        sideB.position.set(0.14, -0.12, 0.02);
        head.add(sideB);

        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 12, 32), goldMat);
        head.add(bezel);

        root.add(head);
        return root;
      }

      function buildModelByType(type, hexColor, isGlitter) {
        if (type === 'bracelet') return createBraceletModel(hexColor, isGlitter);
        if (type === 'anklet') return createAnkletModel(hexColor, isGlitter);
        if (type === 'earrings') return createEarringsModel(hexColor, isGlitter);
        if (type === 'hijabpin') return createHijabPinModel(hexColor, isGlitter);
        return createNecklaceModel(hexColor, isGlitter);
      }

      function updateModelResinColor(modelGroup, hexColor) {
        if (!modelGroup) return;
        const isClear = hexColor === CRYSTAL_HEX.transparent;
        modelGroup.traverse(function (child) {
          if (child.isMesh && child.material && child.material.userData && child.material.userData.isResinCrystal) {
            child.material.color.setHex(hexColor);
            child.material.opacity = isClear ? 0.45 : 0.68;
            child.material.needsUpdate = true;
          }
        });
      }

      // Reusable Three.js interactive 360° stage factory
      function createInteractive3DStage(canvas, options) {
        if (!canvas || !window.THREE) return null;
        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
        } catch (err) {
          return null;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;

        const scene = new THREE.Scene();
        const envMap = buildStudioEnvMap(renderer);
        if (envMap) scene.environment = envMap;

        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
        camera.position.set(0, 0.05, options.camZ || 3.4);

        scene.add(new THREE.AmbientLight(0xFFFDF8, 0.85));
        const keyLight = new THREE.DirectionalLight(0xFFF7E8, 2.2);
        keyLight.position.set(3, 5, 4);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xD8C9ED, 1.4);
        rimLight.position.set(-4, 2, -3);
        scene.add(rimLight);

        const warmFill = new THREE.PointLight(0xC7A46A, 1.2, 10);
        warmFill.position.set(2, -2, 3);
        scene.add(warmFill);

        const state = {
          renderer: renderer,
          scene: scene,
          camera: camera,
          model: null,
          rotY: 0,
          rotX: 0,
          isDragging: false,
          lastX: 0,
          lastY: 0,
          autoRotate: true,
          floatPhase: 0
        };

        function resize() {
          const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
          const w = Math.max(rect.width, 220);
          const h = Math.max(rect.height, 220);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        }
        resize();
        window.addEventListener('resize', resize);

        canvas.addEventListener('pointerdown', function (e) {
          state.isDragging = true;
          state.lastX = e.clientX;
          state.lastY = e.clientY;
          if (options.onInteract) options.onInteract();
          if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
        });
        canvas.addEventListener('pointermove', function (e) {
          if (!state.isDragging) return;
          const dx = e.clientX - state.lastX;
          const dy = e.clientY - state.lastY;
          state.lastX = e.clientX;
          state.lastY = e.clientY;
          state.rotY += dx * 0.012;
          state.rotX = Math.max(-0.9, Math.min(0.9, state.rotX + dy * 0.01));
        });
        const stopDrag = function () { state.isDragging = false; };
        canvas.addEventListener('pointerup', stopDrag);
        canvas.addEventListener('pointercancel', stopDrag);

        function animate() {
          requestAnimationFrame(animate);
          if (state.model) {
            state.floatPhase += 0.025;
            state.model.position.y = Math.sin(state.floatPhase) * 0.055;
            if (!state.isDragging && state.autoRotate) {
              state.rotY += 0.0055;
            }
            state.model.rotation.y = state.rotY;
            state.model.rotation.x = state.rotX;
          }
          renderer.render(scene, camera);
        }
        animate();

        return {
          setModel: function (type, hexColor, isGlitter, resetRot) {
            if (state.model) scene.remove(state.model);
            state.model = buildModelByType(type, hexColor, isGlitter);
            if (resetRot) {
              state.rotY = 0;
              state.rotX = 0;
            }
            scene.add(state.model);
          },
          setColor: function (hexColor) {
            updateModelResinColor(state.model, hexColor);
          },
          resetView: function () {
            state.rotY = 0;
            state.rotX = 0;
          },
          resize: resize
        };
      }

      // --- 1. HERO 3D FLOATING PRODUCT SLIDER ---
      const HERO_TYPES = ['necklace', 'bracelet', 'anklet', 'earrings'];
      let currentSlide = 0;
      let heroColorKey = 'transparent';
      let autoPlay = true;
      let slideTimer = null;

      const heroCanvas = document.getElementById('hero-three-canvas');
      const heroLoader = document.getElementById('hero-3d-loader');
      const heroFallback = document.getElementById('hero-3d-fallback');
      const heroStage = createInteractive3DStage(heroCanvas, {
        camZ: 3.35,
        onInteract: function () { pauseAutoPlay(); }
      });

      if (heroStage) {
        if (heroLoader) heroLoader.classList.add('hidden');
        heroStage.setModel(HERO_TYPES[0], CRYSTAL_HEX[heroColorKey], false, true);
      } else {
        if (heroLoader) heroLoader.classList.add('hidden');
        if (heroCanvas) heroCanvas.classList.add('hidden');
        if (heroFallback) heroFallback.classList.remove('hidden');
      }

      function setHeroSlide(idx, userTriggered) {
        currentSlide = (idx + 4) % 4;
        if (heroStage) {
          heroStage.setModel(HERO_TYPES[currentSlide], CRYSTAL_HEX[heroColorKey], false, true);
        } else if (heroFallback) {
          heroFallback.src = HERO_FALLBACK_IMGS[currentSlide];
          heroFallback.alt = SLIDE_NAMES[currentSlide];
        }
        document.getElementById('hero-slide-counter').textContent = SLIDE_NAMES[currentSlide];
        document.querySelectorAll('.hero-dot').forEach(function (dot, i) {
          const active = i === currentSlide;
          dot.setAttribute('aria-pressed', active ? 'true' : 'false');
          dot.classList.toggle('w-8', active);
          dot.classList.toggle('bg-champagne', active);
          dot.classList.toggle('w-3', !active);
          dot.classList.toggle('bg-dark-outline', !active);
        });
        if (userTriggered) pauseAutoPlay();
      }

      function pauseAutoPlay() {
        autoPlay = false;
        if (slideTimer) clearInterval(slideTimer);
        document.getElementById('hero-autoplay-toggle').textContent = 'Auto-Play: Paused';
      }

      function startAutoPlay() {
        if (slideTimer) clearInterval(slideTimer);
        autoPlay = true;
        document.getElementById('hero-autoplay-toggle').textContent = 'Auto-Play: On';
        slideTimer = setInterval(function () {
          if (autoPlay) setHeroSlide(currentSlide + 1, false);
        }, 5500);
      }

      document.getElementById('hero-prev-btn').addEventListener('click', function () { setHeroSlide(currentSlide - 1, true); });
      document.getElementById('hero-next-btn').addEventListener('click', function () { setHeroSlide(currentSlide + 1, true); });
      document.querySelectorAll('.hero-dot').forEach(function (dot) {
        dot.addEventListener('click', function () {
          setHeroSlide(Number(dot.getAttribute('data-hero-dot')), true);
        });
      });
      document.getElementById('hero-autoplay-toggle').addEventListener('click', function () {
        if (autoPlay) pauseAutoPlay(); else startAutoPlay();
      });
      document.getElementById('hero-reset-view').addEventListener('click', function () {
        if (heroStage) heroStage.resetView();
      });

      document.querySelectorAll('.hero-sw').forEach(function (btn) {
        btn.addEventListener('click', function () {
          heroColorKey = btn.getAttribute('data-hero-sw');
          if (heroStage) heroStage.setColor(CRYSTAL_HEX[heroColorKey]);
          document.querySelectorAll('.hero-sw').forEach(function (b) {
            const active = b === btn;
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
            b.classList.toggle('ring-2', active);
            b.classList.toggle('ring-champagne', active);
            b.classList.toggle('ring-offset-2', active);
            b.classList.toggle('ring-offset-dark-surface', active);
            b.classList.toggle('border', !active);
            b.classList.toggle('border-dark-outline', !active);
          });
        });
      });

      startAutoPlay();

      // --- 2. THE RESIN ROOM: INTERACTIVE TABS & 3D STUDIO ---
      const studioCanvas = document.getElementById('studio-three-canvas');
      let studioStage = null;
      let studioReady = false;

      function updateStudioPreview() {
        if (!studioStage) {
          studioStage = createInteractive3DStage(studioCanvas, { camZ: 3.3 });
        }
        const type = document.getElementById('studio-type').value;
        const colour = document.getElementById('studio-colour').value;
        const finish = document.getElementById('studio-finish').value;
        const isGlitter = finish === 'glitter';
        if (studioStage) {
          studioStage.resize();
          studioStage.setModel(type, CRYSTAL_HEX[colour] || CRYSTAL_HEX.transparent, isGlitter, !studioReady);
          studioReady = true;
        }
        const price = type === 'necklace' ? 450 : 300;
        document.getElementById('studio-preview-badge').textContent = `${type.charAt(0).toUpperCase() + type.slice(1)} · ${SHADE_NAMES[colour]} · ${isGlitter ? 'Subtle Glitter' : 'Pure Transparent'}`;
        document.getElementById('studio-add-cart').querySelector('span').textContent = `Create Your Design · Rs. ${price}`;
      }

      document.querySelectorAll('.room-tab-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const target = btn.getAttribute('data-room-tab');
          document.querySelectorAll('.room-tab-btn').forEach(function (b) {
            const active = b === btn;
            b.setAttribute('aria-selected', active ? 'true' : 'false');
            b.classList.toggle('bg-light-primary', active);
            b.classList.toggle('text-light-on-primary', active);
            b.classList.toggle('bg-blush-nude', !active);
            b.classList.toggle('text-light-on-surface', !active);
            b.classList.toggle('border', !active);
            b.classList.toggle('border-light-outline-variant', !active);
          });
          document.querySelectorAll('.room-panel').forEach(function (p) {
            p.classList.toggle('hidden', p.id !== `panel-${target}`);
          });
          if (target === 'studio') updateStudioPreview();
        });
      });

      ['studio-type', 'studio-colour', 'studio-finish', 'studio-arrangement'].forEach(function (id) {
        document.getElementById(id).addEventListener('change', updateStudioPreview);
      });
      document.getElementById('studio-add-cart').addEventListener('click', function () {
        const type = document.getElementById('studio-type').value;
        const colour = document.getElementById('studio-colour').value;
        const finish = document.getElementById('studio-finish').value;
        const price = type === 'necklace' ? 450 : 300;
        addToCart(`Custom ${type.charAt(0).toUpperCase() + type.slice(1)} (${SHADE_NAMES[colour]}, ${finish})`, price);
      });

      // Discover Your Colour Quiz (Single-Asset Tinting)
      const QUIZ_IMG = {
        necklace: 'https://lh3.googleusercontent.com/aida/ALJJyrA3qbBqzpGgiqUb977Dw8MejtSYeT6adsnERnn16K-2ww613JLle2oBIek5ReeYRcx9PM7uMCOzF74wIoBaZPRRWjpVw7EPMTBI7NWgqSWWsCCadGjd0F91JoVOVXl3nAUOAkd-CM1g8QVFCsFtC_KHCbd-3EcOTlSxQM0OqzO9lY9fcOSjVrnoAMElRiSDUOj7r8nLPn6N-dX_EeDOqtB3H0c78neiMMV8HagjhCUXeDDVbG4JY4FPWY_bXw',
        bracelet: 'https://lh3.googleusercontent.com/aida/ALJJyrCQQFR12cK1wjPDLm43fuuAQ27AHlD95Bs5JvWMtYY68NRdeYdXlpNNKG8utV3gF4LCN0dW7-K9tRpeoyvjuDRlwcQyoyF7IwuIalXfGPqA6pZ1aMedHhoCBc9123raLmF4hS1Y6hzfxAFP8PVRh3u46rznGd_Z2oH9b_sCcicMIVHFqZNf_BaAErwdgdbRhlj1X1YioHTXlvR3Cy4xA6cLEzes55bIAsFiPnV4bwmD2mUlya5WYJBn2QiP1f0',
        anklet: 'https://lh3.googleusercontent.com/aida/ALJJyrCj4DlBb7nBg7ne6oOP3T_jz2aWQpWcL9vu0wNTZ-oKnJ_0fqtfMCbkQ6EuBNs9DokFTVa3TUpF-61PT3ytQjVEId0obZjXgJ5ICF5bZaOQZDJGc_WvbB-gON2bmyAnqXzo5ztQdy9fdK927hdiT24VRDct7hTfhopYGr70YKBG7D2WBWwKWYG-sp-mUu0QteKir65lqi8_bTB-Cwi4a_nTrdQeEaC6dV6ImPW533hy4vRoA3UViyb1N6Jd',
        earrings: 'https://lh3.googleusercontent.com/aida/ALJJyrAHYYVTUVsfq0hi2327TLdNoF60msLHEsG-uB53f3aneh5HOA1dvjjw_yV4WxAUBdzVXosJxF1-YSL4398fmfajAIUf3Uuphy8HylzfhNeOE0xu0DO-OQrgWb7ubik0cpFL2LRyeLuiXjo7U4_9WrmSiv_jE2Zu1K883xkoJiG-AGZLt5kJQR3ckrtFEBbPfF_8hIGc80MTUSmi_lcGWcDPHvNhRvodX3E3dEOD9tE1I-a1yzkCM5Mj7BScpg'
      };
      const PIECE_PRICES = { necklace: 450, bracelet: 300, anklet: 300, earrings: 550 };
      let quizMatch = { name: 'White / Clear Crystal Necklace', price: 450 };

      document.getElementById('quiz-submit-btn').addEventListener('click', function () {
        const shade = document.getElementById('quiz-wardrobe').value;
        const piece = document.getElementById('quiz-piece').value;
        const price = PIECE_PRICES[piece];
        const title = `${SHADE_NAMES[shade]} ${piece.charAt(0).toUpperCase() + piece.slice(1)}`;
        quizMatch = { name: title, price: price };
        const imgEl = document.getElementById('quiz-result-img');
        const tintEl = document.getElementById('quiz-result-tint');
        imgEl.src = QUIZ_IMG[piece];
        if (tintEl) {
          tintEl.classList.toggle('resin-tint-mask-earrings', piece === 'earrings');
          applyResinTint(imgEl, tintEl, shade);
        }
        document.getElementById('quiz-result-title').textContent = title;
        document.getElementById('quiz-add-btn').textContent = `Add to Cart · Rs. ${price}`;
      });
      document.getElementById('quiz-add-btn').addEventListener('click', function () {
        addToCart(quizMatch.name, quizMatch.price);
      });

      // Virtual Try-On (Single-Asset Tinting)
      document.getElementById('tryon-upload').addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
          const bg = document.getElementById('tryon-bg-img');
          bg.src = ev.target.result;
          bg.classList.remove('object-contain');
          bg.classList.add('object-cover');
        };
        reader.readAsDataURL(file);
      });
      function updateTryonOverlay() {
        const pieceSrc = document.getElementById('tryon-piece-select').value;
        const colourKey = document.getElementById('tryon-colour-select').value;
        const imgEl = document.getElementById('tryon-overlay-img');
        const tintEl = document.getElementById('tryon-overlay-tint');
        imgEl.src = pieceSrc;
        tintEl.classList.toggle('resin-tint-mask-earrings', pieceSrc.indexOf('earrings') >= 0);
        applyResinTint(imgEl, tintEl, colourKey);
      }
      document.getElementById('tryon-piece-select').addEventListener('change', updateTryonOverlay);
      document.getElementById('tryon-colour-select').addEventListener('change', updateTryonOverlay);

      // Stacking Playground
      function updateStackSummary() {
        const checked = Array.from(document.querySelectorAll('.stack-check:checked'));
        const names = checked.map(function (c) { return c.getAttribute('data-stack-label'); });
        const total = checked.reduce(function (s, c) { return s + Number(c.getAttribute('data-stack-price')); }, 0);
        document.getElementById('stack-items-summary').textContent = names.length ? names.join(' + ') : 'Select at least 1 piece';
        document.getElementById('stack-total-price').textContent = `Rs. ${total}`;
      }
      document.querySelectorAll('.stack-check').forEach(function (cb) {
        cb.addEventListener('change', updateStackSummary);
      });
      document.querySelectorAll('.stack-preset-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const list = btn.getAttribute('data-stack-preset').split(',');
          document.querySelectorAll('.stack-check').forEach(function (cb) {
            cb.checked = list.indexOf(cb.value) >= 0;
          });
          updateStackSummary();
        });
      });
      document.getElementById('stack-add-cart').addEventListener('click', function () {
        const checked = Array.from(document.querySelectorAll('.stack-check:checked'));
        if (!checked.length) return;
        const names = checked.map(function (c) { return c.getAttribute('data-stack-label'); }).join(' + ');
        const total = checked.reduce(function (s, c) { return s + Number(c.getAttribute('data-stack-price')); }, 0);
        addToCart(`Stacked Set (${names})`, total);
      });

      // Category Filtering & Single-Asset Featured Swatches
      document.querySelectorAll('.cat-card').forEach(function (card) {
        card.addEventListener('click', function () {
          const cat = card.getAttribute('data-cat-filter');
          document.querySelectorAll('.feat-card').forEach(function (fc) {
            fc.classList.toggle('hidden', fc.getAttribute('data-prod-cat') !== cat);
          });
        });
      });
      document.getElementById('reset-category-filter').addEventListener('click', function () {
        document.querySelectorAll('.feat-card').forEach(function (fc) {
          fc.classList.remove('hidden');
        });
      });

      function updateSwatchButtons(buttons, activeKey, attrName) {
        buttons.forEach(function (s) {
          const active = s.getAttribute(attrName) === activeKey;
          s.setAttribute('aria-pressed', active ? 'true' : 'false');
          s.classList.toggle('ring-2', active);
          s.classList.toggle('ring-light-primary', active);
          s.classList.toggle('ring-offset-2', active);
          s.classList.toggle('ring-offset-light-surface', active);
        });
      }

      document.querySelectorAll('.feat-card').forEach(function (card) {
        const imgEl = card.querySelector('.resin-tint-img');
        const tintEl = card.querySelector('.resin-tint-overlay');
        const swBtns = card.querySelectorAll('.feat-sw');
        applyResinTint(imgEl, tintEl, card.getAttribute('data-prod-key') || 'transparent');

        swBtns.forEach(function (sw) {
          sw.addEventListener('click', function () {
            const key = sw.getAttribute('data-sw');
            const label = sw.getAttribute('data-sw-label');
            applyResinTint(imgEl, tintEl, key);
            card.querySelector('.feat-shade-text').textContent = label;
            card.setAttribute('data-prod-shade', label);
            card.setAttribute('data-prod-key', key);
            updateSwatchButtons(swBtns, key, 'data-sw');
          });
        });

        card.querySelector('.feat-add-btn').addEventListener('click', function () {
          addToCart(`${card.getAttribute('data-prod-name')} (${card.getAttribute('data-prod-shade')})`, Number(card.getAttribute('data-prod-price')));
        });

        card.querySelector('.feat-view-btn').addEventListener('click', function () {
          openProductModal(card);
        });
      });

      // --- 3. PRODUCT QUICK-VIEW MODAL (360° 3D VIEWER + FALLBACK) ---
      const modal = document.getElementById('product-modal');
      const modalCanvas = document.getElementById('modal-three-canvas');
      const modalFallback = document.getElementById('modal-3d-fallback');
      const modalImg = document.getElementById('modal-prod-img');
      const modalTint = document.getElementById('modal-prod-tint');
      const modalBadge = document.getElementById('modal-view-badge');
      let modalStage = null;
      let modalProd = { name: '', cat: 'necklace', price: 0, shade: 'White / Clear Crystal', key: 'transparent' };

      function openProductModal(card) {
        const name = card.getAttribute('data-prod-name');
        const cat = card.getAttribute('data-prod-cat') || 'necklace';
        const price = Number(card.getAttribute('data-prod-price'));
        const shade = card.getAttribute('data-prod-shade');
        const key = card.getAttribute('data-prod-key') || 'transparent';
        const img = card.getAttribute('data-prod-img');
        const mask = card.getAttribute('data-prod-mask') || '';
        const desc = card.getAttribute('data-prod-desc') || '';

        modalProd = { name: name, cat: cat, price: price, shade: shade, key: key };
        document.getElementById('modal-prod-title').textContent = name;
        document.getElementById('modal-prod-price').textContent = `Rs. ${price}`;
        document.getElementById('modal-prod-desc').textContent = desc;
        document.getElementById('modal-prod-shade').textContent = shade;

        updateSwatchButtons(document.querySelectorAll('.modal-sw'), key, 'data-modal-sw');
        modal.classList.remove('hidden');

        if (!modalStage) {
          modalStage = createInteractive3DStage(modalCanvas, { camZ: 3.15 });
        }

        if (modalStage) {
          if (modalCanvas) modalCanvas.classList.remove('hidden');
          if (modalFallback) modalFallback.classList.add('hidden');
          if (modalBadge) modalBadge.textContent = '360° Interactive 3D';
          modalStage.resize();
          modalStage.setModel(cat, CRYSTAL_HEX[key] || CRYSTAL_HEX.transparent, false, true);
        } else {
          if (modalCanvas) modalCanvas.classList.add('hidden');
          if (modalFallback) modalFallback.classList.remove('hidden');
          if (modalBadge) modalBadge.textContent = 'Studio Render';
          modalImg.src = img;
          modalTint.classList.remove('resin-tint-mask-earrings', 'resin-tint-mask-hijabpin');
          if (mask === 'earrings') modalTint.classList.add('resin-tint-mask-earrings');
          if (mask === 'hijabpin') modalTint.classList.add('resin-tint-mask-hijabpin');
          applyResinTint(modalImg, modalTint, key);
        }
      }

      document.getElementById('modal-reset-view').addEventListener('click', function () {
        if (modalStage) modalStage.resetView();
      });

      document.querySelectorAll('.modal-sw').forEach(function (sw) {
        sw.addEventListener('click', function () {
          const key = sw.getAttribute('data-modal-sw');
          const label = sw.getAttribute('data-modal-label');
          modalProd.key = key;
          modalProd.shade = label;
          document.getElementById('modal-prod-shade').textContent = label;
          if (modalStage) {
            modalStage.setColor(CRYSTAL_HEX[key] || CRYSTAL_HEX.transparent);
          } else {
            applyResinTint(modalImg, modalTint, key);
          }
          updateSwatchButtons(document.querySelectorAll('.modal-sw'), key, 'data-modal-sw');
        });
      });

      document.getElementById('modal-add-btn').addEventListener('click', function () {
        addToCart(`${modalProd.name} (${modalProd.shade})`, modalProd.price);
        modal.classList.add('hidden');
      });

      document.getElementById('modal-close-btn').addEventListener('click', function () {
        modal.classList.add('hidden');
      });
      modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.classList.add('hidden');
      });

      document.querySelectorAll('.look-add-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          addToCart(btn.getAttribute('data-look-add'), Number(btn.getAttribute('data-look-price')));
        });
      });

      // Cart & Checkout
      const cart = [];
      function addToCart(name, price) {
        cart.push({ name: name, price: price });
        renderCart();
      }

      function renderCart() {
        document.getElementById('header-cart-count').textContent = `Cart (${cart.length})`;
        const container = document.getElementById('cart-items-container');
        const total = cart.reduce(function (s, i) { return s + i.price; }, 0);
        document.getElementById('cart-total-display').textContent = `Rs. ${total}`;
        document.getElementById('checkout-status').classList.add('hidden');

        container.innerHTML = '';
        if (!cart.length) {
          container.innerHTML = '<span class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Your bag is empty — add any ready-made piece, custom design, or stack above.</span>';
        } else {
          cart.forEach(function (item, idx) {
            const pill = document.createElement('span');
            pill.className = 'inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface';
            pill.innerHTML = `<span>${item.name} · Rs. ${item.price}</span><button type="button" aria-label="Remove item" class="text-light-on-surface-variant hover:text-light-primary"><span class="material-symbols-outlined text-label-lg" aria-hidden="true">close</span></button>`;
            pill.querySelector('button').addEventListener('click', function () {
              cart.splice(idx, 1);
              renderCart();
            });
            container.appendChild(pill);
          });
        }
      }

      document.getElementById('checkout-btn').addEventListener('click', function () {
        const status = document.getElementById('checkout-status');
        const total = cart.reduce(function (s, i) { return s + i.price; }, 0);
        if (!cart.length) {
          status.textContent = 'Your bag is currently empty. Add a piece from the collection above to proceed.';
        } else {
          status.textContent = `Demo checkout \u2014 no payment was taken and no order was placed. Order summary: ${cart.length} item(s), Rs. ${total}. This is a front-end demo only.`;
        }
        status.classList.remove('hidden');
      });
    })();
  