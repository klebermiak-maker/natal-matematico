import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CameraPreset, OperationType } from '../types/game';

interface SantaWorkshop3DProps {
  num1: number;
  num2: number;
  operacao: OperationType;
  celebrating: boolean;
  cameraPreset: CameraPreset;
  phaseId: number;
}

// Pre-allocated math helpers at module scope (Zero GC in render loop)
const _tempMatrix = new THREE.Matrix4();
const _tempPos = new THREE.Vector3();
const _tempScale = new THREE.Vector3(1, 1, 1);
const _tempQuat = new THREE.Quaternion();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function createStripedCanvasTexture(colorA: string, colorB: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = colorB;
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 48, 128);
    ctx.lineTo(i - 64, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Composite 10-Part Santa's Sleigh (Grounded at y = 0)
function buildSantaSleigh(candyTexture: THREE.CanvasTexture): THREE.Group {
  const sleigh = new THREE.Group();

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.25,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.2,
    metalness: 0.85,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.8,
    metalness: 0.05,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.65,
    metalness: 0.1,
  });

  // 1 & 2: Left and Right Golden Runners
  [-0.95, 0.95].forEach((zOffset) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.12), goldMat);
    runner.position.set(0, 0.06, zOffset);
    runner.castShadow = true;
    sleigh.add(runner);

    // Front curl on runner
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 20, Math.PI * 1.15), goldMat);
    curl.position.set(1.9, 0.38, zOffset);
    sleigh.add(curl);

    // Support struts
    [-1.1, 0, 1.1].forEach((xPos) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), goldMat);
      strut.position.set(xPos, 0.35, zOffset);
      sleigh.add(strut);
    });
  });

  // 3: Main Sleigh Hull Base
  const hullBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 2.0), crimsonMat);
  hullBase.position.set(0, 0.78, 0);
  hullBase.castShadow = true;
  hullBase.receiveShadow = true;
  sleigh.add(hullBase);

  // 4 & 5: Side Walls with Gold Trim
  [-0.98, 0.98].forEach((zPos) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 0.12), crimsonMat);
    wall.position.set(-0.05, 1.22, zPos);
    wall.castShadow = true;
    sleigh.add(wall);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.08, 0.16), goldMat);
    rail.position.set(-0.05, 1.56, zPos);
    sleigh.add(rail);
  });

  // 6: High Curved Backrest
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 2.04), crimsonMat);
  backrest.position.set(-1.5, 1.4, 0);
  backrest.rotation.z = 0.14;
  backrest.castShadow = true;
  sleigh.add(backrest);

  // 7: Front Nose Hood
  const frontHood = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 2.0, 16, 1, false, 0, Math.PI / 2), crimsonMat);
  frontHood.rotation.x = Math.PI / 2;
  frontHood.position.set(1.4, 0.78, 0);
  frontHood.castShadow = true;
  sleigh.add(frontHood);

  // 8: Tufted Velvet Bench Seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.25, 1.76), velvetMat);
  seat.position.set(0.35, 1.1, 0);
  sleigh.add(seat);

  // 9: Cargo Bed Platform in Rear
  const cargoBed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.78), woodMat);
  cargoBed.position.set(-0.65, 1.04, 0);
  cargoBed.receiveShadow = true;
  sleigh.add(cargoBed);

  // 10: Candy Cane Hitch Posts & Warm Lantern
  const postMat = new THREE.MeshStandardMaterial({ map: candyTexture, roughness: 0.3 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 10), postMat);
  post.position.set(1.55, 1.45, 0.96);
  sleigh.add(post);

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), lanternMat);
  lantern.position.set(1.55, 2.05, 0.96);
  sleigh.add(lantern);

  return sleigh;
}

// Composite 9-Part 3D Elf Character (Tico & Teco) grounded at y = 0
function buildElfCharacter(tunicColor: number, hatColor: number): THREE.Group {
  const elf = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65, metalness: 0.05 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.55, metalness: 0.1 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.45, metalness: 0.15 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.85 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.0 });

  // 1 & 2: Boots
  [-0.18, 0.18].forEach((xOffset) => {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.34), bootMat);
    boot.position.set(xOffset, 0.12, 0.05);
    boot.castShadow = true;
    elf.add(boot);
  });

  // 3: Tunic Body
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.72, 12), tunicMat);
  torso.position.set(0, 0.58, 0);
  torso.castShadow = true;
  elf.add(torso);

  // 4: Belt & Gold Buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.36, 0.12, 12), bootMat);
  belt.position.set(0, 0.45, 0);
  elf.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), goldMat);
  buckle.position.set(0, 0.45, 0.34);
  elf.add(buckle);

  // 5 & 6: Articulated Arms
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.52, 8), tunicMat);
  leftArm.position.set(-0.38, 0.68, 0);
  leftArm.rotation.z = 0.45;
  leftArm.name = 'leftArm';
  elf.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.52, 8), tunicMat);
  rightArm.position.set(0.38, 0.68, 0);
  rightArm.rotation.z = -0.45;
  rightArm.name = 'rightArm';
  elf.add(rightArm);

  // 7: Head & Face details
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), skinMat);
  head.position.set(0, 1.15, 0);
  head.castShadow = true;
  elf.add(head);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf87171, roughness: 0.4 })
  );
  nose.position.set(0, 1.15, 0.27);
  elf.add(nose);

  [-0.1, 0.1].forEach((xEye) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), bootMat);
    eye.position.set(xEye, 1.2, 0.25);
    elf.add(eye);
  });

  // 8 & 9: Cone Hat + White Rim + Pom-Pom
  const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.065, 10, 20), whiteMat);
  hatRim.rotation.x = Math.PI / 2;
  hatRim.position.set(0, 1.34, 0);
  elf.add(hatRim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.62, 12), hatMat);
  hatCone.position.set(0, 1.64, -0.04);
  hatCone.rotation.x = -0.15;
  hatCone.castShadow = true;
  elf.add(hatCone);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), whiteMat);
  pomPom.position.set(0, 1.94, -0.09);
  elf.add(pomPom);

  return elf;
}

// Composite 6-Part Conveyor Belt (Grounded at y = 0)
function buildConveyorBelt(accentColor: number, rollersOut: THREE.Mesh[]): THREE.Group {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35, metalness: 0.45 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.15 });
  const rollerMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.5 });

  // 1: 4 Legs
  [
    [-1.4, -0.6],
    [1.4, -0.6],
    [-1.4, 0.6],
    [1.4, 0.6],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.55, 10), legMat);
    leg.position.set(lx, 0.275, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // 2: Belt Deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 1.5), beltMat);
  deck.position.set(0, 0.58, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  // 3 & 4: Side Rails
  [-0.8, 0.8].forEach((zSide) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 0.12), frameMat);
    rail.position.set(0, 0.62, zSide);
    rail.castShadow = true;
    group.add(rail);
  });

  // 5: Rotating Metallic Rollers
  for (let x = -1.4; x <= 1.4; x += 0.4) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.46, 10), rollerMat);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(x, 0.67, 0);
    group.add(roller);
    rollersOut.push(roller);
  }

  return group;
}

// Composite 5-Part Illuminated Christmas Pine Tree (Grounded at y = 0)
function buildPineTree(scale = 1): THREE.Group {
  const tree = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85, metalness: 0.05 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65, metalness: 0.08 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.02 });
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.2,
    roughness: 0.2,
    metalness: 0.7,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10), trunkMat);
  trunk.position.set(0, 0.45, 0);
  trunk.castShadow = true;
  tree.add(trunk);

  const tiers = [
    { r: 1.25, h: 1.4, y: 1.35 },
    { r: 0.98, h: 1.25, y: 2.2 },
    { r: 0.68, h: 1.05, y: 2.95 },
  ];

  const ornamentColors = [0xef4444, 0xfbbf24, 0x38bdf8, 0xa855f7];

  tiers.forEach((t, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 10), foliageMat);
    cone.position.set(0, t.y, 0);
    cone.castShadow = true;
    tree.add(cone);

    const snowCone = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.45, t.h * 0.38, 10), snowCapMat);
    snowCone.position.set(0, t.y + t.h * 0.32, 0);
    tree.add(snowCone);

    // Ornaments around each tier
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + idx * 0.5;
      const orbColor = ornamentColors[(i + idx) % ornamentColors.length];
      const orbMat = new THREE.MeshStandardMaterial({
        color: orbColor,
        emissive: orbColor,
        emissiveIntensity: 0.65,
        roughness: 0.15,
        metalness: 0.7,
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), orbMat);
      orb.position.set(Math.cos(angle) * (t.r * 0.78), t.y - t.h * 0.25, Math.sin(angle) * (t.r * 0.78));
      tree.add(orb);
    }
  });

  const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), starMat);
  topStar.position.set(0, 3.62, 0);
  tree.add(topStar);

  tree.scale.setScalar(scale);
  return tree;
}

// Create a composite 3-part Gift Box (box + cross ribbons)
function createGiftMesh(
  sizeX: number,
  sizeY: number,
  sizeZ: number,
  boxMat: THREE.Material,
  ribbonMat: THREE.Material
): THREE.Group {
  const gift = new THREE.Group();

  const box = new THREE.Mesh(new THREE.BoxGeometry(sizeX, sizeY, sizeZ), boxMat);
  box.position.set(0, sizeY / 2, 0);
  box.castShadow = true;
  box.receiveShadow = true;
  gift.add(box);

  const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(sizeX * 1.03, sizeY * 1.03, sizeZ * 0.2), ribbonMat);
  ribbon1.position.set(0, sizeY / 2, 0);
  gift.add(ribbon1);

  const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(sizeX * 0.2, sizeY * 1.03, sizeZ * 1.03), ribbonMat);
  ribbon2.position.set(0, sizeY / 2, 0);
  gift.add(ribbon2);

  return gift;
}

export const SantaWorkshop3D: React.FC<SantaWorkshop3DProps> = ({
  num1,
  num2,
  operacao,
  celebrating,
  cameraPreset,
  phaseId,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // Store latest props in refs so React updates never tear down the WebGL canvas
  const stateRef = useRef({
    num1,
    num2,
    operacao,
    celebrating,
    cameraPreset,
    phaseId,
    needsStackRebuild: true,
    celebrationClock: 0,
    userControllingCamera: false,
  });

  useEffect(() => {
    const prev = stateRef.current;
    if (prev.num1 !== num1 || prev.num2 !== num2 || prev.operacao !== operacao || prev.phaseId !== phaseId) {
      prev.needsStackRebuild = true;
    }
    if (!prev.celebrating && celebrating) {
      prev.celebrationClock = 2.8; // 2.8 seconds of celebration jump & camera zoom
      prev.needsStackRebuild = true;
    }
    prev.num1 = num1;
    prev.num2 = num2;
    prev.operacao = operacao;
    prev.celebrating = celebrating;
    if (prev.cameraPreset !== cameraPreset) {
      prev.cameraPreset = cameraPreset;
      prev.userControllingCamera = false;
    }
    prev.phaseId = phaseId;
  }, [num1, num2, operacao, celebrating, cameraPreset, phaseId]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // 1. Software-WebGL Guard (Three.js r160+ pattern)
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(0x09192c);
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(0x09192c, 0.024);

    // 2. Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(0, 6.4, 13.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 26;
    controls.target.set(0, 1.4, 0);

    controls.addEventListener('start', () => {
      stateRef.current.userControllingCamera = true;
    });

    // 3. Balanced 3-Point Studio Rig + Warm/Cool Contrast
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(8, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rimLight.position.set(-10, 8, -8);
    scene.add(rimLight);

    // Snowy Ground & Workshop Platform
    const snowGround = new THREE.Mesh(
      new THREE.CircleGeometry(42, 48),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0.04 })
    );
    snowGround.rotation.x = -Math.PI / 2;
    snowGround.position.y = 0;
    snowGround.receiveShadow = true;
    scene.add(snowGround);

    // Workshop Wooden Deck Platform (offset by +0.03 on Y to avoid coplanar Z-fighting)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const candyTex = createStripedCanvasTexture('#dc2626', '#f8fafc', maxAnisotropy);

    const platformDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.8, 0.14, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 })
    );
    platformDeck.position.set(0, 0.07, 0);
    platformDeck.receiveShadow = true;
    scene.add(platformDeck);

    // Golden Ring Border around platform
    const borderRing = new THREE.Mesh(
      new THREE.RingGeometry(8.2, 8.48, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.25,
        metalness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    borderRing.rotation.x = -Math.PI / 2;
    borderRing.position.y = 0.145;
    scene.add(borderRing);

    // Build Conveyor Belts (Left = Esteira 1 / Tico, Right = Esteira 2 / Teco)
    const rollers: THREE.Mesh[] = [];
    const leftConveyor = buildConveyorBelt(0x0284c7, rollers);
    leftConveyor.position.set(-3.1, 0.14, 1.3);
    leftConveyor.rotation.y = 0.18;
    scene.add(leftConveyor);

    const rightConveyor = buildConveyorBelt(0xdc2626, rollers);
    rightConveyor.position.set(3.1, 0.14, 1.3);
    rightConveyor.rotation.y = -0.18;
    scene.add(rightConveyor);

    // Build Santa's Sleigh in center-back waiting for the cargo
    const sleigh = buildSantaSleigh(candyTex);
    sleigh.position.set(0, 0.14, -2.5);
    scene.add(sleigh);

    // Build Elves: Duende Tico (Green/Red) and Duende Teco (Blue/Gold)
    const elfTico = buildElfCharacter(0x16a34a, 0xdc2626);
    elfTico.position.set(-3.2, 0.14, -0.35);
    elfTico.rotation.y = 0.25;
    scene.add(elfTico);

    const elfTeco = buildElfCharacter(0x0284c7, 0xf59e0b);
    elfTeco.position.set(3.2, 0.14, -0.35);
    elfTeco.rotation.y = -0.25;
    scene.add(elfTeco);

    // Natural perimeter of Illuminated Pine Trees & Snow Hills
    const treePositions = [
      { x: -8.5, z: -4.5, s: 1.15 },
      { x: -6.2, z: -7.2, s: 1.35 },
      { x: -2.5, z: -8.6, s: 1.05 },
      { x: 2.8, z: -8.4, s: 1.25 },
      { x: 6.5, z: -7.0, s: 1.3 },
      { x: 8.6, z: -4.2, s: 1.1 },
      { x: -9.5, z: 1.5, s: 0.95 },
      { x: 9.5, z: 1.5, s: 1.0 },
    ];
    treePositions.forEach((tp) => {
      const tree = buildPineTree(tp.s);
      tree.position.set(tp.x, 0, tp.z);
      scene.add(tree);
    });

    // Dynamic Gift Stack Containers
    const giftStacksGroup = new THREE.Group();
    scene.add(giftStacksGroup);

    // Shared materials for Base-10 Gift Blocks (Centenas = Gold/Red, Dezenas = Emerald/Gold, Unidades = Azure/Silver)
    const centenaBoxMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.25 });
    const centenaRibbonMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.85 });

    const dezenaBoxMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35, metalness: 0.2 });
    const dezenaRibbonMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.25, metalness: 0.7 });

    const unidadeBoxMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.2 });
    const unidadeRibbonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.5 });

    function populateBase10Stack(
      parent: THREE.Group,
      value: number,
      originX: number,
      originY: number,
      originZ: number,
      rotY: number
    ) {
      const stackHolder = new THREE.Group();
      stackHolder.position.set(originX, originY, originZ);
      stackHolder.rotation.y = rotY;

      const hundreds = Math.min(9, Math.floor(value / 100));
      const tens = Math.min(9, Math.floor((value % 100) / 10));
      const ones = Math.min(9, value % 10);

      // Centenas (Large crates on left side of conveyor: x around -0.95)
      for (let i = 0; i < hundreds; i++) {
        const col = i % 3;
        const level = Math.floor(i / 3);
        const crate = createGiftMesh(0.42, 0.34, 0.42, centenaBoxMat, centenaRibbonMat);
        crate.position.set(-1.1 + col * 0.46, level * 0.34, (col % 2 === 0 ? -0.15 : 0.15));
        stackHolder.add(crate);
      }

      // Dezenas (Medium boxes in middle of conveyor: x around 0.15)
      for (let i = 0; i < tens; i++) {
        const col = i % 3;
        const level = Math.floor(i / 3);
        const box = createGiftMesh(0.32, 0.26, 0.32, dezenaBoxMat, dezenaRibbonMat);
        box.position.set(-0.05 + col * 0.35, level * 0.26, (col % 2 === 0 ? 0.14 : -0.14));
        stackHolder.add(box);
      }

      // Unidades (Small gift cubes on right end of conveyor: x around 1.0)
      for (let i = 0; i < ones; i++) {
        const col = i % 3;
        const level = Math.floor(i / 3);
        const cube = createGiftMesh(0.22, 0.2, 0.22, unidadeBoxMat, unidadeRibbonMat);
        cube.position.set(0.85 + col * 0.24, level * 0.2, (i % 2 === 0 ? -0.12 : 0.12));
        stackHolder.add(cube);
      }

      parent.add(stackHolder);
    }

    function rebuildGiftStacks() {
      while (giftStacksGroup.children.length > 0) {
        const child = giftStacksGroup.children[0];
        giftStacksGroup.remove(child);
      }

      const { num1: n1, num2: n2, operacao: op, celebrating: isCeleb } = stateRef.current;

      // Stack 1 on Left Conveyor (top surface is at y = 0.14 + 0.66 = 0.80)
      populateBase10Stack(giftStacksGroup, n1, -3.1, 0.8, 1.3, 0.18);

      // Stack 2 on Right Conveyor
      populateBase10Stack(giftStacksGroup, n2, 3.1, 0.8, 1.3, -0.18);

      // Cargo inside Santa's Sleigh cargo bed (shows combined/remaining result when celebrating, or partial cargo)
      const sleighValue = isCeleb ? (op === '+' ? n1 + n2 : Math.abs(n1 - n2)) : Math.min(350, Math.round(n1 * 0.5));
      populateBase10Stack(giftStacksGroup, sleighValue, -0.65, 1.25, -2.5, 0);
    }

    rebuildGiftStacks();
    stateRef.current.needsStackRebuild = false;

    // InstancedMesh Snowflakes (150 particles)
    const SNOW_COUNT = 150;
    const snowGeo = new THREE.OctahedronGeometry(0.065, 0);
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    const snowInstanced = new THREE.InstancedMesh(snowGeo, snowMat, SNOW_COUNT);
    snowInstanced.frustumCulled = false;

    const snowPositions = new Float32Array(SNOW_COUNT * 3);
    const snowSpeeds = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 24;
      snowPositions[i * 3 + 1] = Math.random() * 11 + 0.5;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      snowSpeeds[i] = 0.9 + Math.random() * 1.1;

      _tempPos.set(snowPositions[i * 3], snowPositions[i * 3 + 1], snowPositions[i * 3 + 2]);
      _tempMatrix.compose(_tempPos, _tempQuat, _tempScale);
      snowInstanced.setMatrixAt(i, _tempMatrix);
    }
    snowInstanced.instanceMatrix.needsUpdate = true;
    snowInstanced.computeBoundingSphere();
    scene.add(snowInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 4. Paced Render Loop with afterDraw on Software WebGL
    let frameId = 0;
    let isDisposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (isDisposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (stateRef.current.needsStackRebuild) {
        rebuildGiftStacks();
        stateRef.current.needsStackRebuild = false;
      }

      // Rotate conveyor rollers
      for (let i = 0; i < rollers.length; i++) {
        rollers[i].rotation.z -= delta * 2.5;
      }

      // Animate Snowflakes
      for (let i = 0; i < SNOW_COUNT; i++) {
        snowPositions[i * 3 + 1] -= snowSpeeds[i] * delta;
        snowPositions[i * 3] += Math.sin(elapsed * 1.2 + i) * 0.25 * delta;
        if (snowPositions[i * 3 + 1] < 0.15) {
          snowPositions[i * 3 + 1] = 11.2;
        }
        _tempPos.set(snowPositions[i * 3], snowPositions[i * 3 + 1], snowPositions[i * 3 + 2]);
        _tempMatrix.compose(_tempPos, _tempQuat, _tempScale);
        snowInstanced.setMatrixAt(i, _tempMatrix);
      }
      snowInstanced.instanceMatrix.needsUpdate = true;

      // Animate Elves Tico & Teco (celebration jump + cheerful arm waving)
      if (stateRef.current.celebrationClock > 0) {
        stateRef.current.celebrationClock = Math.max(0, stateRef.current.celebrationClock - delta);
        const jumpHeight = Math.abs(Math.sin(elapsed * 9.5)) * 0.65;
        elfTico.position.y = 0.14 + jumpHeight;
        elfTeco.position.y = 0.14 + Math.abs(Math.cos(elapsed * 9.5)) * 0.65;
        elfTico.rotation.y = 0.25 + Math.sin(elapsed * 6) * 0.6;
        elfTeco.rotation.y = -0.25 - Math.sin(elapsed * 6) * 0.6;

        // Sleigh gentle celebratory bob
        sleigh.position.y = 0.14 + Math.abs(Math.sin(elapsed * 6)) * 0.18;
      } else {
        elfTico.position.y = THREE.MathUtils.damp(elfTico.position.y, 0.14 + Math.sin(elapsed * 2.4) * 0.04, 8, delta);
        elfTeco.position.y = THREE.MathUtils.damp(elfTeco.position.y, 0.14 + Math.cos(elapsed * 2.4) * 0.04, 8, delta);
        elfTico.rotation.y = THREE.MathUtils.damp(elfTico.rotation.y, 0.25, 6, delta);
        elfTeco.rotation.y = THREE.MathUtils.damp(elfTeco.rotation.y, -0.25, 6, delta);
        sleigh.position.y = THREE.MathUtils.damp(sleigh.position.y, 0.14, 6, delta);
      }

      // Smooth Camera Choreography (Exponential Damping) when user is not dragging OrbitControls
      if (!stateRef.current.userControllingCamera) {
        if (stateRef.current.celebrationClock > 0.4) {
          _targetCamPos.set(1.6, 4.3, 8.6);
          _targetLookAt.set(1.4, 1.5, -1.2);
        } else {
          switch (stateRef.current.cameraPreset) {
            case 'conveyors':
              _targetCamPos.set(1.8, 5.2, 9.6);
              _targetLookAt.set(1.6, 1.1, 1.2);
              break;
            case 'sleigh':
              _targetCamPos.set(3.6, 3.8, 5.2);
              _targetLookAt.set(1.2, 1.3, -2.5);
              break;
            case 'elves':
              _targetCamPos.set(1.6, 3.4, 8.0);
              _targetLookAt.set(1.4, 1.2, -0.35);
              break;
            case 'overview':
            default:
              _targetCamPos.set(2.2, 6.2, 14.2);
              _targetLookAt.set(1.8, 1.3, -0.3);
              break;
          }
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 3.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 3.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 3.5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 4.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 4.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 4.2, delta);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={canvasMountRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
      aria-label="Cenário 3D da Oficina do Papai Noel com esteiras de presentes, Duendes Tico e Teco e Trenó"
    />
  );
};
