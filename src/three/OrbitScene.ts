/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  buildSpiralOfTillauxPoints,
  buildWrappedMusclePath,
  computeMuscleActivations,
  gazeToQuaternion,
  rotateVec3ByQuat,
  sampleHTest,
} from '../anatomy/biomechanics';
import {
  CAMERA_PRESETS,
  CORNEA_APEX_Z,
  GLOBE_RADIUS,
  LIMBUS_RADIUS,
  MUSCLE_ANCHORS,
  OPTIC_NERVE_PATH,
  ORBITAL_APEX_CENTER,
  SPIRAL_OF_TILLAUX_MM,
  limbusArcToGlobePoint,
} from '../anatomy/constants';
import { MUSCLES, NERVES, STRUCTURES } from '../anatomy/data';
import type {
  CameraPresetId,
  ClinicalConditionId,
  GazeState,
  MuscleActivation,
  MuscleId,
  NerveId,
  OverlayOptions,
  StructureId,
  Vec3,
} from '../anatomy/types';
import {
  buildOrbitalBonesGeometry,
  buildUpperEyelidGeometry,
  createDynamicRibbonGeometry,
  createLevatorAponeurosisGeometry,
  updateDynamicRibbonGeometry,
} from './geometry';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export interface LabelScreenPoint {
  id: StructureId;
  text: string;
  subtext?: string;
  anchorX: number;
  anchorY: number;
  labelX: number;
  labelY: number;
  isSelected: boolean;
  side: 'left' | 'right';
}

export interface OrbitSceneCallbacks {
  onSelectStructure: (id: StructureId | null) => void;
  onHoverStructure: (id: StructureId | null) => void;
  onLabelsUpdate: (labels: LabelScreenPoint[]) => void;
  onHTestTick?: (progress01: number, label: string, primary: string, antagonist: string) => void;
  onActivationsUpdate?: (acts: Record<MuscleId, MuscleActivation>) => void;
  onWebGLContextError?: (message: string) => void;
}

export interface OrbitSceneStateInput {
  visibility: Record<StructureId, boolean>;
  selectedStructureId: StructureId | null;
  hoveredStructureId: StructureId | null;
  selectedNerveGroup: 'CN3' | 'CN4' | 'CN6' | null;
  selectedNerveDivision: NerveId | null;
  targetGaze: GazeState;
  clinicalCondition: ClinicalConditionId;
  overlays: OverlayOptions;
  hTestPlaying: boolean;
  hTestProgress: number;
  playbackSpeed: number;
  hideLabelsForQuiz: boolean;
}

const LENGTH_SEGMENTS = 36;
const RADIAL_SEGMENTS = 16;

// Module-scoped scratch helpers (zero GC inside animation frames)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _color = new THREE.Color();
const _baseColor = new THREE.Color();
const _activeColor = new THREE.Color('#df4b3e');
const _relaxColor = new THREE.Color('#6f3a3c');
const _emissiveHighlight = new THREE.Color('#2c6e91');
const _emissiveSelect = new THREE.Color('#38bdf8');
const _emissiveBlack = new THREE.Color('#000000');

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class OrbitSceneController {
  private container: HTMLElement;
  private callbacks: OrbitSceneCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private textures!: ProceduralTextureSet;
  private isSoftwareGl: boolean;
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  private structureObjects = new Map<StructureId, THREE.Object3D[]>();
  private structureMaterials = new Map<StructureId, THREE.MeshStandardMaterial[]>();
  private baseMaterialMeta = new WeakMap<
    THREE.Material,
    { color: number; opacity: number; transparent: boolean }
  >();
  private interactables: THREE.Mesh[] = [];

  // Dynamic anatomical groups & meshes
  private globeGroup = new THREE.Group();
  private eyelidPivot = new THREE.Group();
  private upperEyelidMesh!: THREE.Mesh;
  private levatorAponeurosisMesh!: THREE.Mesh;
  private spiralGroup = new THREE.Group();
  private originMarkersGroup = new THREE.Group();
  private insertionMarkersGroup = new THREE.Group();
  private actionVectorGroup = new THREE.Group();
  private nerveGroups = new Map<NerveId, THREE.Group>();
  private muscleRibbons = new Map<
    'SR' | 'IR' | 'MR' | 'LR' | 'SO_BELLY' | 'SO_TENDON' | 'IO' | 'LPS',
    THREE.Mesh
  >();
  private orbitalBoneMeshes: THREE.Mesh[] = [];
  private orbitalFatMeshes: THREE.Mesh[] = [];
  private globeShellMeshes: THREE.Mesh[] = [];
  private tendonMeshes: THREE.Mesh[] = [];

  // World-space insertion marker pins that move with the globe
  private insertionPinMeshes = new Map<MuscleId, THREE.Mesh>();
  private labelAnchors = new Map<StructureId, THREE.Vector3>();

  // Animation & rendering state
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private disposed = false;
  private lastTickMs = 0;
  private lastRaycastMs = 0;
  private lastLabelEmitMs = 0;
  private lastActivationEmitMs = 0;

  private pointerDownPos = { x: 0, y: 0 };
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private resizeObserver: ResizeObserver | null = null;

  private currentGaze: GazeState = {
    yawDeg: 0,
    pitchDeg: 0,
    torsionDeg: 0,
    eyelidOpen: 0.86,
  };
  private hTestProgress = 0;
  private cameraTargetPos: THREE.Vector3 | null = null;
  private cameraTargetLook: THREE.Vector3 | null = null;

  private state: OrbitSceneStateInput;

  constructor(
    container: HTMLElement,
    initialState: OrbitSceneStateInput,
    callbacks: OrbitSceneCallbacks,
  ) {
    this.container = container;
    this.state = { ...initialState };
    this.currentGaze = { ...initialState.targetGaze };
    this.hTestProgress = initialState.hTestProgress;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.initRendererAndScene();
    this.buildAnatomy();
    this.applyStateVisuals();
    this.updateDynamicAnatomy(this.currentGaze, 0);
    this.bindEvents();

    // Perform initial render
    this.requestRender(true);
  }

  private computeResponsiveFov(aspect: number): number {
    // Keep full horizontal orbit (cornea -> muscles -> Annulus of Zinn) framed on narrow/portrait screens
    if (aspect >= 1.32) return 36;
    const baseHalfRad = THREE.MathUtils.degToRad(18);
    const scaled = 2 * Math.atan((Math.tan(baseHalfRad) * 1.32) / Math.max(0.48, aspect));
    return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(scaled), 36, 64);
  }

  private initRendererAndScene(): void {
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const aspect = w / h;

    this.scene = new THREE.Scene();
    // Clean Clinical Daylight Studio background so sclera shading, crimson muscles & nerves pop clearly
    this.scene.background = new THREE.Color('#eaeff7');
    this.scene.fog = new THREE.Fog('#eaeff7', 18, 42);

    this.camera = new THREE.PerspectiveCamera(this.computeResponsiveFov(aspect), aspect, 0.1, 80);
    const defaultCam = CAMERA_PRESETS.find((p) => p.id === 'oblique')!;
    this.camera.position.set(defaultCam.position.x, defaultCam.position.y, defaultCam.position.z);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('data-testid', 'orbit-3d-canvas');
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // Procedural studio environment reflection (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    this.envRenderTarget = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    envScene.dispose();
    pmrem.dispose();

    // Clinical daylight 3-point medical studio lighting rig
    const hemi = new THREE.HemisphereLight('#ffffff', '#cbd5e1', 0.82);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#fffaf2', 1.36);
    key.position.set(4.5, 5.8, 6.2);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 18;
      key.shadow.camera.left = -4.5;
      key.shadow.camera.right = 4.5;
      key.shadow.camera.top = 4.5;
      key.shadow.camera.bottom = -4.5;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    this.scene.add(key);

    const fill = new THREE.DirectionalLight('#bae6fd', 0.62);
    fill.position.set(-5.8, -1.2, 2.2);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight('#cbd5e1', 0.78);
    rim.position.set(-2.5, 3.8, -6.2);
    this.scene.add(rim);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(defaultCam.target.x, defaultCam.target.y, defaultCam.target.z);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 13.5;
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this.cameraTargetPos = null;
      this.cameraTargetLook = null;
    });
    this.controls.addEventListener('change', () => {
      this.requestRender(false);
    });

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
  }

  private registerStructureObject(
    id: StructureId,
    obj: THREE.Object3D,
    mats: THREE.MeshStandardMaterial[] = [],
    clickable = true,
  ): void {
    const existing = this.structureObjects.get(id) ?? [];
    existing.push(obj);
    this.structureObjects.set(id, existing);

    const matArr = this.structureMaterials.get(id) ?? [];
    for (const m of mats) {
      if (!this.baseMaterialMeta.has(m)) {
        this.baseMaterialMeta.set(m, {
          color: m.color.getHex(),
          opacity: m.opacity,
          transparent: m.transparent,
        });
      }
      matArr.push(m);
    }
    this.structureMaterials.set(id, matArr);

    obj.userData.structureId = id;
    if (clickable && obj instanceof THREE.Mesh && STRUCTURES[id]?.selectable) {
      this.interactables.push(obj);
    }
  }

  private buildAnatomy(): void {
    // 1. Subtle anatomical orientation grid ring beneath the orbit for spatial grounding
    const floorRingGeo = new THREE.RingGeometry(2.6, 2.63, 72);
    floorRingGeo.rotateX(-Math.PI / 2);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: '#94a3b8',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.position.set(0.25, -2.05, -0.75);
    this.scene.add(floorRing);

    const crossMat = new THREE.LineBasicMaterial({
      color: '#94a3b8',
      transparent: true,
      opacity: 0.35,
    });
    const medLatGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.35, -2.04, -0.75),
      new THREE.Vector3(2.85, -2.04, -0.75),
    ]);
    const antPostGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.25, -2.04, -3.35),
      new THREE.Vector3(0.25, -2.04, 1.85),
    ]);
    this.scene.add(new THREE.Line(medLatGeo, crossMat));
    this.scene.add(new THREE.Line(antPostGeo, crossMat));

    // 2. Eyeball (Globe Group) centered at (0,0,0)
    this.scene.add(this.globeGroup);
    this.buildGlobe();

    // 3. Optic Nerve & Optic Nerve Head (posterior nasal exit)
    this.buildOpticNerve();

    // 4. Orbital Apex & Annulus of Zinn
    this.buildApexAndAnnulus();

    // 5. Extraocular Muscles (6 globe-rotating + LPS separate!)
    this.buildMuscles();

    // 6. Trochlea Pulley & IO Maxillary Origin Landmark
    this.buildPulleyAndOrigins();

    // 7. Upper Eyelid & Levator Aponeurosis (independent of globe rotation)
    this.buildEyelidAssembly();

    // 8. Orbital Bones (semi-transparent cutaway) & Optional Orbital Fat
    this.buildOrbitalSupport();

    // 9. Cranial Nerves (CN III Sup/Inf, CN IV, CN VI)
    this.buildCranialNerves();

    // 10. Spiral of Tillaux Curve (rotates with globe!)
    this.buildSpiralOfTillaux();

    // 11. Origin & Insertion Pins + Action Vector Arrow
    this.buildLandmarksAndVectors();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private buildGlobe(): void {
    // Sclera sphere with true circular anterior opening at the corneoscleral limbus
    // so the iris, pupil, and crystalline lens are clearly visible through the cornea!
    const limbusPolarAngle = Math.asin(Math.min(0.99, LIMBUS_RADIUS / GLOBE_RADIUS));
    const scleraGeo = new THREE.SphereGeometry(
      GLOBE_RADIUS,
      48,
      36,
      0,
      Math.PI * 2,
      limbusPolarAngle,
      Math.PI - limbusPolarAngle,
    );
    // Rotate sphere pole from +Y to +Z so the corneal window faces anteriorly (+Z)
    scleraGeo.rotateX(Math.PI / 2);
    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: this.textures.scleraMap,
      bumpMap: this.textures.scleraBump,
      bumpScale: 0.008,
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.42,
      clearcoatRoughness: 0.24,
      side: THREE.DoubleSide,
    });
    const scleraMesh = new THREE.Mesh(scleraGeo, scleraMat);
    scleraMesh.castShadow = !this.isSoftwareGl;
    scleraMesh.receiveShadow = !this.isSoftwareGl;
    this.globeGroup.add(scleraMesh);
    this.globeShellMeshes.push(scleraMesh);
    this.registerStructureObject('sclera', scleraMesh, [scleraMat]);

    // Cornea (prolate clear anterior dome)
    const corneaGeo = new THREE.SphereGeometry(
      0.64,
      36,
      20,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.42,
    );
    corneaGeo.rotateX(Math.PI / 2);
    corneaGeo.scale(1.0, 1.0, 0.85);
    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: '#dceeff',
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.16 : 0.18,
      ior: 1.376,
      reflectivity: 0.85,
      depthWrite: false,
    });
    const corneaMesh = new THREE.Mesh(corneaGeo, corneaMat);
    corneaMesh.position.z = CORNEA_APEX_Z - 0.56;
    corneaMesh.renderOrder = 3;
    this.globeGroup.add(corneaMesh);
    this.registerStructureObject('cornea', corneaMesh, [corneaMat]);

    // Subtle dark limbus ring at corneoscleral junction
    const limbusGeo = new THREE.TorusGeometry(LIMBUS_RADIUS - 0.004, 0.022, 10, 48);
    const limbusMat = new THREE.MeshStandardMaterial({
      color: '#1b2836',
      roughness: 0.48,
      metalness: 0.0,
    });
    const limbusMesh = new THREE.Mesh(limbusGeo, limbusMat);
    limbusMesh.position.z = Math.sqrt(GLOBE_RADIUS * GLOBE_RADIUS - LIMBUS_RADIUS * LIMBUS_RADIUS);
    this.globeGroup.add(limbusMesh);

    // Iris disc with radial stroma texture
    const irisGeo = new THREE.RingGeometry(0.175, LIMBUS_RADIUS - 0.008, 48, 2);
    const pos = irisGeo.attributes.position as THREE.BufferAttribute;
    const uv = irisGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, x / (LIMBUS_RADIUS * 2) + 0.5, y / (LIMBUS_RADIUS * 2) + 0.5);
    }
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.irisMap,
      roughness: 0.58,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const irisMesh = new THREE.Mesh(irisGeo, irisMat);
    irisMesh.position.z = Math.sqrt(GLOBE_RADIUS * GLOBE_RADIUS - LIMBUS_RADIUS * LIMBUS_RADIUS) + 0.005;
    irisMesh.renderOrder = 1;
    this.globeGroup.add(irisMesh);
    this.registerStructureObject('iris', irisMesh, [irisMat]);

    // 12 o'clock corneal orientation marker (shows torsion clearly!)
    const merGeo = new THREE.BoxGeometry(0.032, 0.13, 0.022);
    const merMat = new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      emissive: '#0284c7',
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const merTick = new THREE.Mesh(merGeo, merMat);
    merTick.position.set(0, LIMBUS_RADIUS - 0.06, 1.072);
    this.globeGroup.add(merTick);

    // Pupil aperture (deep dark disc inside iris)
    const pupilGeo = new THREE.CircleGeometry(0.185, 32);
    const pupilMat = new THREE.MeshStandardMaterial({
      color: '#03050a',
      roughness: 0.95,
      metalness: 0.0,
    });
    const pupilMesh = new THREE.Mesh(pupilGeo, pupilMat);
    pupilMesh.position.z = Math.sqrt(GLOBE_RADIUS * GLOBE_RADIUS - LIMBUS_RADIUS * LIMBUS_RADIUS) - 0.002;
    this.globeGroup.add(pupilMesh);
    this.registerStructureObject('pupil', pupilMesh, [pupilMat]);

    // Crystalline Lens (biconvex translucent behind iris)
    const lensGeo = new THREE.SphereGeometry(0.28, 28, 18);
    lensGeo.scale(1.0, 1.0, 0.44);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#d9ecfa',
      roughness: 0.12,
      metalness: 0.0,
      transparent: true,
      opacity: 0.72,
      clearcoat: 0.8,
    });
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    lensMesh.position.z = 0.84;
    this.globeGroup.add(lensMesh);
    this.registerStructureObject('lens', lensMesh, [lensMat]);
  }

  private buildOpticNerve(): void {
    // Optic nerve head collar attached to rotating globe (exits ~3mm nasal & inferior to posterior pole)
    const onhGeo = new THREE.CylinderGeometry(0.21, 0.25, 0.18, 24);
    onhGeo.rotateX(Math.PI / 2);
    const onhMat = new THREE.MeshStandardMaterial({
      color: '#ebd9ab',
      map: this.textures.nerveMap,
      roughness: 0.62,
    });
    const onhMesh = new THREE.Mesh(onhGeo, onhMat);
    onhMesh.position.set(0.28, -0.06, -1.16);
    onhMesh.lookAt(0.76, 0.14, -3.04);
    onhMesh.rotateX(Math.PI / 2);
    this.globeGroup.add(onhMesh);
    this.registerStructureObject('optic_nerve_head', onhMesh, [onhMat]);

    // Intraorbital & intracanalicular optic nerve sheath
    const curvePts = OPTIC_NERVE_PATH.map((p) => new THREE.Vector3(p.x, p.y, p.z));
    const nerveCurve = new THREE.CatmullRomCurve3(curvePts);
    const onGeo = new THREE.TubeGeometry(nerveCurve, 32, 0.19, 16, false);
    const onMat = new THREE.MeshStandardMaterial({
      color: '#dfce9e',
      map: this.textures.nerveMap,
      roughness: 0.58,
      metalness: 0.0,
    });
    const onMesh = new THREE.Mesh(onGeo, onMat);
    onMesh.castShadow = !this.isSoftwareGl;
    this.scene.add(onMesh);
    this.registerStructureObject('optic_nerve', onMesh, [onMat]);
  }

  private buildApexAndAnnulus(): void {
    // Annulus of Zinn (Common Tendinous Ring) sculpted oval fibrous collar
    const ringGeo = new THREE.TorusGeometry(0.35, 0.088, 16, 40);
    ringGeo.scale(1.16, 1.04, 1.1);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#e8e0cf',
      map: this.textures.tendonMap,
      roughness: 0.44,
      metalness: 0.0,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0.72, 0.13, -3.03);
    ringMesh.rotation.y = 0.24;
    this.scene.add(ringMesh);
    this.registerStructureObject('annulus_of_zinn', ringMesh, [ringMat]);

    // Inner optic canal collar highlight
    const canalGeo = new THREE.TorusGeometry(0.21, 0.025, 10, 28);
    const canalMat = new THREE.MeshStandardMaterial({
      color: '#c7bba3',
      roughness: 0.65,
    });
    const canalMesh = new THREE.Mesh(canalGeo, canalMat);
    canalMesh.position.set(0.82, 0.14, -3.08);
    canalMesh.rotation.y = 0.24;
    this.scene.add(canalMesh);
    this.registerStructureObject('orbital_apex', canalMesh, [canalMat]);
  }

  private createMuscleMaterial(baseHex: string, isTendon = false): THREE.MeshPhysicalMaterial {
    if (isTendon) {
      return new THREE.MeshPhysicalMaterial({
        color: baseHex,
        map: this.textures.tendonMap,
        roughness: 0.36,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: baseHex,
      map: this.textures.muscleMap,
      bumpMap: this.textures.muscleBump,
      bumpScale: 0.025,
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.32,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color('#f0c2ba'),
    });
  }

  private buildMuscles(): void {
    const entries: Array<{
      key: 'SR' | 'IR' | 'MR' | 'LR' | 'SO_BELLY' | 'SO_TENDON' | 'IO' | 'LPS';
      structureId: StructureId;
      colorHex: string;
      isTendon?: boolean;
    }> = [
      { key: 'SR', structureId: 'superior_rectus', colorHex: '#d4746d' },
      { key: 'IR', structureId: 'inferior_rectus', colorHex: '#cb6d66' },
      { key: 'MR', structureId: 'medial_rectus', colorHex: '#db766f' },
      { key: 'LR', structureId: 'lateral_rectus', colorHex: '#c66d74' },
      { key: 'SO_BELLY', structureId: 'superior_oblique', colorHex: '#c47a66' },
      { key: 'SO_TENDON', structureId: 'superior_oblique_tendon', colorHex: '#f1ebe0', isTendon: true },
      { key: 'IO', structureId: 'inferior_oblique', colorHex: '#d07d6a' },
      { key: 'LPS', structureId: 'levator_palpebrae', colorHex: '#de9082' },
    ];

    for (const item of entries) {
      const geo = createDynamicRibbonGeometry(LENGTH_SEGMENTS, RADIAL_SEGMENTS);
      const mat = this.createMuscleMaterial(item.colorHex, item.isTendon);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !this.isSoftwareGl;
      mesh.receiveShadow = !this.isSoftwareGl;
      this.scene.add(mesh);
      this.muscleRibbons.set(item.key, mesh);
      if (item.isTendon) this.tendonMeshes.push(mesh);
      this.registerStructureObject(item.structureId, mesh, [mat]);
    }
  }

  private buildPulleyAndOrigins(): void {
    // Trochlea (U-shaped fibrocartilaginous pulley anchored to superomedial frontal bone)
    const trochleaGroup = new THREE.Group();
    const tr = MUSCLE_ANCHORS.SO.trochlea;
    trochleaGroup.position.set(tr.x, tr.y, tr.z);

    const loopGeo = new THREE.TorusGeometry(0.145, 0.042, 12, 24, Math.PI * 1.45);
    const loopMat = new THREE.MeshPhysicalMaterial({
      color: '#d9ecfa',
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.5,
    });
    const loopMesh = new THREE.Mesh(loopGeo, loopMat);
    loopMesh.rotation.set(Math.PI * 0.48, -0.55, 0.35);
    trochleaGroup.add(loopMesh);

    // Small fibrous anchor strut attaching trochlea to superomedial orbital roof rim
    const strutGeo = new THREE.CylinderGeometry(0.032, 0.055, 0.34, 12);
    const strutMesh = new THREE.Mesh(strutGeo, loopMat);
    strutMesh.position.set(0.12, 0.16, 0.05);
    strutMesh.rotation.z = -0.62;
    trochleaGroup.add(strutMesh);

    this.scene.add(trochleaGroup);
    this.registerStructureObject('trochlea', loopMesh, [loopMat]);
    this.registerStructureObject('trochlea', strutMesh, [loopMat]);

    // Inferior Oblique maxillary origin pad (anteromedial orbital floor)
    const ioOri = MUSCLE_ANCHORS.IO.origin;
    const ioPadGeo = new THREE.CylinderGeometry(0.13, 0.16, 0.12, 18);
    const ioPadMat = new THREE.MeshStandardMaterial({
      color: '#e6dcc8',
      roughness: 0.5,
    });
    const ioPad = new THREE.Mesh(ioPadGeo, ioPadMat);
    ioPad.position.set(ioOri.x, ioOri.y - 0.04, ioOri.z);
    ioPad.rotation.z = 0.25;
    this.scene.add(ioPad);
    this.registerStructureObject('inferior_oblique_origin', ioPad, [ioPadMat]);
  }

  private buildEyelidAssembly(): void {
    // Pivot sits at globe center so curved eyelid glides naturally across anterior cornea
    this.eyelidPivot.position.set(0, 0, 0);
    this.scene.add(this.eyelidPivot);

    const lidGeo = buildUpperEyelidGeometry();
    const lidMat = new THREE.MeshPhysicalMaterial({
      color: '#cfa890',
      roughness: 0.62,
      metalness: 0.0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    this.upperEyelidMesh = new THREE.Mesh(lidGeo, lidMat);
    this.upperEyelidMesh.renderOrder = 5;
    this.eyelidPivot.add(this.upperEyelidMesh);
    this.registerStructureObject('upper_eyelid', this.upperEyelidMesh, [lidMat]);

    // Delicate arched eyelid margin contour along the lower border so ptosis reads clearly
    const marginPts: THREE.Vector3[] = [];
    const segAz = 28;
    const radius = 1.355;
    const azMin = -Math.PI * 0.34;
    const azMax = Math.PI * 0.34;
    const elMin = 0.24;
    for (let ia = 0; ia <= segAz; ia++) {
      const ta = ia / segAz;
      const az = azMin + (azMax - azMin) * ta;
      const canthusDrop = Math.pow(Math.abs(ta * 2 - 1), 2) * 0.24;
      marginPts.push(
        new THREE.Vector3(
          radius * Math.cos(elMin) * Math.sin(az) * 1.04,
          radius * (Math.sin(elMin) - canthusDrop),
          radius * Math.cos(elMin) * Math.cos(az) * 1.03,
        ),
      );
    }
    const marginGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(marginPts),
      32,
      0.018,
      8,
      false,
    );
    const marginMat = new THREE.MeshStandardMaterial({
      color: '#a97e68',
      roughness: 0.72,
      metalness: 0.0,
      transparent: true,
      opacity: 0.75,
    });
    const marginMesh = new THREE.Mesh(marginGeo, marginMat);
    marginMesh.renderOrder = 6;
    this.eyelidPivot.add(marginMesh);
    this.registerStructureObject('upper_eyelid', marginMesh, [marginMat]);

    // Levator Aponeurosis fan sheet connecting LPS muscle belly to upper eyelid
    const apoGeo = createLevatorAponeurosisGeometry(1.42, 0.42, 1.05, 1.18);
    const apoMat = new THREE.MeshPhysicalMaterial({
      color: '#efe7d8',
      map: this.textures.tendonMap,
      roughness: 0.42,
      metalness: 0.0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.levatorAponeurosisMesh = new THREE.Mesh(apoGeo, apoMat);
    this.levatorAponeurosisMesh.renderOrder = 4;
    this.scene.add(this.levatorAponeurosisMesh);
    this.tendonMeshes.push(this.levatorAponeurosisMesh);
    this.registerStructureObject('levator_aponeurosis', this.levatorAponeurosisMesh, [apoMat]);
  }

  private buildOrbitalSupport(): void {
    const { rim, walls, apexCone } = buildOrbitalBonesGeometry();
    const boneMat = new THREE.MeshStandardMaterial({
      color: '#d8ceb8',
      map: this.textures.boneMap,
      bumpMap: this.textures.boneBump,
      bumpScale: 0.018,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: this.state.overlays.boneOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rimMesh = new THREE.Mesh(rim, boneMat);
    const wallMesh = new THREE.Mesh(walls, boneMat);
    const coneMesh = new THREE.Mesh(apexCone, boneMat);
    rimMesh.renderOrder = 4;
    wallMesh.renderOrder = 4;
    coneMesh.renderOrder = 4;

    this.scene.add(rimMesh, wallMesh, coneMesh);
    this.orbitalBoneMeshes.push(rimMesh, wallMesh, coneMesh);
    this.registerStructureObject('orbital_bones', rimMesh, [boneMat]);
    this.registerStructureObject('orbital_bones', wallMesh, [boneMat]);
    this.registerStructureObject('orbital_bones', coneMesh, [boneMat]);

    // Optional Orbital Fat adipose lobules (hidden by default)
    const fatMat = new THREE.MeshStandardMaterial({
      color: '#f0d78b',
      roughness: 0.65,
      metalness: 0.0,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const fatPositions: Array<[number, number, number, number]> = [
      [0.45, 0.52, -1.65, 0.42],
      [-0.45, 0.45, -1.7, 0.4],
      [0.52, -0.45, -1.55, 0.42],
      [-0.42, -0.48, -1.62, 0.38],
      [0.12, 0.72, -1.25, 0.34],
      [0.18, -0.68, -1.22, 0.36],
      [0.88, 0.08, -1.45, 0.32],
      [-0.75, 0.08, -1.5, 0.34],
    ];
    for (const [x, y, z, r] of fatPositions) {
      const fg = new THREE.SphereGeometry(r, 14, 10);
      const fm = new THREE.Mesh(fg, fatMat);
      fm.position.set(x, y, z);
      fm.renderOrder = 2;
      this.scene.add(fm);
      this.orbitalFatMeshes.push(fm);
      this.registerStructureObject('orbital_fat', fm, [fatMat]);
    }
  }

  private addNerveBranch(
    group: THREE.Group,
    nerveId: NerveId,
    structureId: StructureId,
    pts: Vec3[],
    radius: number,
    mat: THREE.MeshStandardMaterial,
  ): void {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z)));
    const geo = new THREE.TubeGeometry(curve, 24, radius, 10, false);
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);
    this.registerStructureObject(structureId, mesh, [mat]);
    mesh.userData.nerveId = nerveId;
  }

  private buildCranialNerves(): void {
    // CN III Superior Division (#f5b841) -> enters INSIDE Annulus, supplies SR & LPS
    const cn3SupGroup = new THREE.Group();
    const cn3SupMat = new THREE.MeshStandardMaterial({
      color: '#f5b841',
      emissive: '#78500a',
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    this.addNerveBranch(
      cn3SupGroup,
      'CN3_SUP',
      'cn3_superior',
      [
        { x: 0.62, y: 0.25, z: -3.72 },
        { x: 0.64, y: 0.28, z: -2.98 },
        { x: 0.56, y: 0.56, z: -2.18 },
        { x: 0.44, y: 0.92, z: -1.35 },
      ],
      0.036,
      cn3SupMat,
    );
    // Branch up to LPS
    this.addNerveBranch(
      cn3SupGroup,
      'CN3_SUP',
      'cn3_superior',
      [
        { x: 0.52, y: 0.66, z: -1.96 },
        { x: 0.5, y: 1.02, z: -1.48 },
        { x: 0.42, y: 1.24, z: -1.05 },
      ],
      0.025,
      cn3SupMat,
    );
    this.scene.add(cn3SupGroup);
    this.nerveGroups.set('CN3_SUP', cn3SupGroup);

    // CN III Inferior Division (#e3962e) -> enters INSIDE Annulus, supplies MR, IR, IO (+ ciliary ganglion)
    const cn3InfGroup = new THREE.Group();
    const cn3InfMat = new THREE.MeshStandardMaterial({
      color: '#e3962e',
      emissive: '#6e3f08',
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    // Main trunk -> IO
    this.addNerveBranch(
      cn3InfGroup,
      'CN3_INF',
      'cn3_inferior',
      [
        { x: 0.56, y: 0.05, z: -3.72 },
        { x: 0.56, y: 0.04, z: -2.95 },
        { x: 0.42, y: -0.25, z: -2.1 },
        { x: 0.14, y: -0.68, z: -1.2 },
        { x: -0.18, y: -0.96, z: -0.45 },
      ],
      0.036,
      cn3InfMat,
    );
    // Branch to MR (enters intraconal/bulbar medial surface — never pierces outer belly)
    this.addNerveBranch(
      cn3InfGroup,
      'CN3_INF',
      'cn3_inferior',
      [
        { x: 0.54, y: -0.02, z: -2.75 },
        { x: 0.76, y: 0.02, z: -2.18 },
        { x: 0.92, y: 0.06, z: -1.58 },
      ],
      0.026,
      cn3InfMat,
    );
    // Branch to IR
    this.addNerveBranch(
      cn3InfGroup,
      'CN3_INF',
      'cn3_inferior',
      [
        { x: 0.44, y: -0.22, z: -2.25 },
        { x: 0.32, y: -0.64, z: -1.55 },
        { x: 0.22, y: -0.82, z: -1.05 },
      ],
      0.026,
      cn3InfMat,
    );
    // Tiny ciliary ganglion node lateral to optic nerve
    const cgGeo = new THREE.SphereGeometry(0.068, 12, 10);
    const cgMesh = new THREE.Mesh(cgGeo, cn3InfMat);
    cgMesh.position.set(0.28, 0.02, -2.02);
    cn3InfGroup.add(cgMesh);
    this.registerStructureObject('cn3_inferior', cgMesh, [cn3InfMat]);
    this.scene.add(cn3InfGroup);
    this.nerveGroups.set('CN3_INF', cn3InfGroup);

    // CN IV Trochlear Nerve (#0284c7) -> enters OUTSIDE Annulus (superolaterally!), supplies SO
    const cn4Group = new THREE.Group();
    const cn4Mat = new THREE.MeshStandardMaterial({
      color: '#0284c7',
      emissive: '#075985',
      emissiveIntensity: 0.18,
      roughness: 0.36,
    });
    this.addNerveBranch(
      cn4Group,
      'CN4',
      'cn4_trochlear',
      [
        { x: 0.24, y: 0.68, z: -3.72 },
        { x: 0.22, y: 0.72, z: -2.95 }, // Outside Annulus!
        { x: 0.48, y: 0.96, z: -2.18 },
        { x: 0.94, y: 0.94, z: -1.32 },
        { x: 1.06, y: 0.92, z: -0.78 },
      ],
      0.032,
      cn4Mat,
    );
    this.scene.add(cn4Group);
    this.nerveGroups.set('CN4', cn4Group);

    // CN VI Abducens Nerve (#059669) -> enters INSIDE Annulus, supplies LR medial surface
    const cn6Group = new THREE.Group();
    const cn6Mat = new THREE.MeshStandardMaterial({
      color: '#059669',
      emissive: '#065f46',
      emissiveIntensity: 0.18,
      roughness: 0.36,
    });
    this.addNerveBranch(
      cn6Group,
      'CN6',
      'cn6_abducens',
      [
        { x: 0.38, y: 0.08, z: -3.72 },
        { x: 0.36, y: 0.1, z: -2.95 },
        { x: -0.14, y: 0.11, z: -2.15 },
        { x: -0.54, y: 0.09, z: -1.35 },
      ],
      0.032,
      cn6Mat,
    );
    this.scene.add(cn6Group);
    this.nerveGroups.set('CN6', cn6Group);
  }

  private buildSpiralOfTillaux(): void {
    const pts = buildSpiralOfTillauxPoints(20);
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z)));
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.022, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: '#d97706',
      transparent: true,
      opacity: 0.95,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.spiralGroup.add(tubeMesh);

    // Insertion bars + distance marker dots for MR (5.5), IR (6.5), LR (6.9), SR (7.7)
    const recti: Array<{ id: 'MR' | 'IR' | 'LR' | 'SR'; angle: number }> = [
      { id: 'MR', angle: 0 },
      { id: 'IR', angle: -Math.PI / 2 },
      { id: 'LR', angle: Math.PI },
      { id: 'SR', angle: Math.PI / 2 },
    ];
    const dotGeo = new THREE.SphereGeometry(0.052, 12, 10);
    const dotMat = new THREE.MeshBasicMaterial({ color: '#b45309' });
    const limbusMat = new THREE.LineBasicMaterial({ color: '#d97706', transparent: true, opacity: 0.9 });

    for (const r of recti) {
      const pIns = limbusArcToGlobePoint(SPIRAL_OF_TILLAUX_MM[r.id], r.angle, 0.036);
      const pLimb = limbusArcToGlobePoint(0, r.angle, 0.036);
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(pIns.x, pIns.y, pIns.z);
      this.spiralGroup.add(dot);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(pLimb.x, pLimb.y, pLimb.z),
        new THREE.Vector3(pIns.x, pIns.y, pIns.z),
      ]);
      this.spiralGroup.add(new THREE.Line(lineGeo, limbusMat));
    }

    this.globeGroup.add(this.spiralGroup);
  }

  private buildLandmarksAndVectors(): void {
    const oriGeo = new THREE.SphereGeometry(0.075, 14, 12);
    const oriMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.7,
      roughness: 0.3,
    });
    const origins: Vec3[] = [
      MUSCLE_ANCHORS.SR.origin,
      MUSCLE_ANCHORS.IR.origin,
      MUSCLE_ANCHORS.MR.origin,
      MUSCLE_ANCHORS.LR.origin,
      MUSCLE_ANCHORS.SO.origin,
      MUSCLE_ANCHORS.IO.origin,
      MUSCLE_ANCHORS.LPS.origin,
    ];
    for (const o of origins) {
      const m = new THREE.Mesh(oriGeo, oriMat);
      m.position.set(o.x, o.y, o.z);
      this.originMarkersGroup.add(m);
    }
    this.scene.add(this.originMarkersGroup);

    const insGeo = new THREE.SphereGeometry(0.072, 14, 12);
    const insMat = new THREE.MeshStandardMaterial({
      color: '#f472b6',
      emissive: '#be185d',
      emissiveIntensity: 0.7,
      roughness: 0.3,
    });
    const insList: Array<{ id: MuscleId; pt: Vec3 }> = [
      { id: 'SR', pt: MUSCLE_ANCHORS.SR.insertion },
      { id: 'IR', pt: MUSCLE_ANCHORS.IR.insertion },
      { id: 'MR', pt: MUSCLE_ANCHORS.MR.insertion },
      { id: 'LR', pt: MUSCLE_ANCHORS.LR.insertion },
      { id: 'SO', pt: MUSCLE_ANCHORS.SO.insertion },
      { id: 'IO', pt: MUSCLE_ANCHORS.IO.insertion },
    ];
    for (const item of insList) {
      const m = new THREE.Mesh(insGeo, insMat);
      m.position.set(item.pt.x, item.pt.y, item.pt.z);
      this.insertionMarkersGroup.add(m);
      this.insertionPinMeshes.set(item.id, m);
    }
    this.scene.add(this.insertionMarkersGroup);

    this.scene.add(this.actionVectorGroup);
  }

  private updateDynamicAnatomy(gaze: GazeState, nowMs: number): void {
    const q = gazeToQuaternion(gaze);
    this.globeGroup.quaternion.set(q.x, q.y, q.z, q.w);

    // Compute activations for color tinting and subtle constant-volume belly bulging
    const acts = computeMuscleActivations(gaze, this.state.clinicalCondition);

    // Update Upper Eyelid independently from LPS activation / eyelidOpen
    // eyelidOpen = 1 -> lifted up exposing full cornea; eyelidOpen = 0 -> ptosis covering pupil
    const lidAngle = THREE.MathUtils.lerp(0.46, -0.32, gaze.eyelidOpen);
    this.eyelidPivot.rotation.x = lidAngle;

    // Update Rectus Muscles (dynamic wrapping around sclera so zero detachment/clipping)
    const recti: Array<{
      id: 'SR' | 'IR' | 'MR' | 'LR';
      structureId: StructureId;
      ori: Vec3;
      insLocal: Vec3;
      wOri: number;
      wBelly: number;
      wIns: number;
      thick: number;
      offset: number;
    }> = [
      {
        id: 'SR',
        structureId: 'superior_rectus',
        ori: MUSCLE_ANCHORS.SR.origin,
        insLocal: MUSCLE_ANCHORS.SR.insertion,
        wOri: MUSCLE_ANCHORS.SR.widthAtOrigin,
        wBelly: MUSCLE_ANCHORS.SR.widthAtBelly,
        wIns: MUSCLE_ANCHORS.SR.widthAtInsertion,
        thick: MUSCLE_ANCHORS.SR.thickness,
        offset: 0.074,
      },
      {
        id: 'IR',
        structureId: 'inferior_rectus',
        ori: MUSCLE_ANCHORS.IR.origin,
        insLocal: MUSCLE_ANCHORS.IR.insertion,
        wOri: MUSCLE_ANCHORS.IR.widthAtOrigin,
        wBelly: MUSCLE_ANCHORS.IR.widthAtBelly,
        wIns: MUSCLE_ANCHORS.IR.widthAtInsertion,
        thick: MUSCLE_ANCHORS.IR.thickness,
        offset: 0.068,
      },
      {
        id: 'MR',
        structureId: 'medial_rectus',
        ori: MUSCLE_ANCHORS.MR.origin,
        insLocal: MUSCLE_ANCHORS.MR.insertion,
        wOri: MUSCLE_ANCHORS.MR.widthAtOrigin,
        wBelly: MUSCLE_ANCHORS.MR.widthAtBelly,
        wIns: MUSCLE_ANCHORS.MR.widthAtInsertion,
        thick: MUSCLE_ANCHORS.MR.thickness,
        offset: 0.066,
      },
      {
        id: 'LR',
        structureId: 'lateral_rectus',
        ori: MUSCLE_ANCHORS.LR.origin,
        insLocal: MUSCLE_ANCHORS.LR.insertion,
        wOri: MUSCLE_ANCHORS.LR.widthAtOrigin,
        wBelly: MUSCLE_ANCHORS.LR.widthAtBelly,
        wIns: MUSCLE_ANCHORS.LR.widthAtInsertion,
        thick: MUSCLE_ANCHORS.LR.thickness,
        offset: 0.066,
      },
    ];

    for (const r of recti) {
      const insWorld = rotateVec3ByQuat(r.insLocal, q);
      const wrapPts = buildWrappedMusclePath(r.ori, insWorld, GLOBE_RADIUS + r.offset, LENGTH_SEGMENTS);
      const mesh = this.muscleRibbons.get(r.id)!;
      const act = acts[r.id].activation;
      updateDynamicRibbonGeometry(
        mesh.geometry,
        wrapPts,
        {
          originWidth: r.wOri,
          bellyWidth: r.wBelly,
          insertionWidth: r.wIns,
          thickness: r.thick,
          bellyPeakT: 0.45,
          bulgeFactor: 0.78 + act * 0.62,
          contractionLevel: act,
          globeClearanceRadius: GLOBE_RADIUS + 0.018,
        },
        LENGTH_SEGMENTS,
        RADIAL_SEGMENTS,
      );
      const mid = wrapPts[Math.floor(wrapPts.length * 0.56)];
      this.labelAnchors.set(r.structureId, new THREE.Vector3(mid.x, mid.y, mid.z));
      this.insertionPinMeshes.get(r.id)?.position.set(insWorld.x, insWorld.y, insWorld.z);
    }

    // Superior Oblique Belly (Origin -> Fixed Trochlea)
    const soBellyPts = buildWrappedMusclePath(
      MUSCLE_ANCHORS.SO.origin,
      MUSCLE_ANCHORS.SO.trochlea,
      GLOBE_RADIUS + 0.14,
      LENGTH_SEGMENTS,
    );
    const soBellyMesh = this.muscleRibbons.get('SO_BELLY')!;
    updateDynamicRibbonGeometry(
      soBellyMesh.geometry,
      soBellyPts,
      {
        originWidth: MUSCLE_ANCHORS.SO.widthAtOrigin,
        bellyWidth: MUSCLE_ANCHORS.SO.widthAtBelly,
        insertionWidth: MUSCLE_ANCHORS.SO.widthAtTendon,
        thickness: MUSCLE_ANCHORS.SO.thickness,
        bellyPeakT: 0.42,
        bulgeFactor: 0.8 + acts.SO.activation * 0.54,
        contractionLevel: acts.SO.activation,
        globeClearanceRadius: GLOBE_RADIUS + 0.03,
      },
      LENGTH_SEGMENTS,
      RADIAL_SEGMENTS,
    );
    const soMid = soBellyPts[Math.floor(soBellyPts.length * 0.55)];
    this.labelAnchors.set('superior_oblique', new THREE.Vector3(soMid.x, soMid.y, soMid.z));

    // Superior Oblique Reflected Tendon (Fixed Trochlea -> Rotating Posterosuperolateral Insertion UNDER SR!)
    const soInsWorld = rotateVec3ByQuat(MUSCLE_ANCHORS.SO.insertion, q);
    const soTendonPts = buildWrappedMusclePath(
      MUSCLE_ANCHORS.SO.trochlea,
      soInsWorld,
      GLOBE_RADIUS + 0.026, // Passes snugly beneath SR (+0.074)
      LENGTH_SEGMENTS,
    );
    const soTendonMesh = this.muscleRibbons.get('SO_TENDON')!;
    updateDynamicRibbonGeometry(
      soTendonMesh.geometry,
      soTendonPts,
      {
        originWidth: 0.085,
        bellyWidth: 0.1,
        insertionWidth: MUSCLE_ANCHORS.SO.widthAtInsertion,
        thickness: 0.052,
        isTendonOnly: true,
        globeClearanceRadius: GLOBE_RADIUS + 0.012,
      },
      LENGTH_SEGMENTS,
      RADIAL_SEGMENTS,
    );
    const sotMid = soTendonPts[Math.floor(soTendonPts.length * 0.52)];
    this.labelAnchors.set('superior_oblique_tendon', new THREE.Vector3(sotMid.x, sotMid.y, sotMid.z));
    this.insertionPinMeshes.get('SO')?.position.set(soInsWorld.x, soInsWorld.y, soInsWorld.z);

    // Inferior Oblique (Fixed Anteromedial Maxillary Origin -> Rotating Posterolateral Insertion BELOW IR!)
    const ioInsWorld = rotateVec3ByQuat(MUSCLE_ANCHORS.IO.insertion, q);
    const ioPts = buildWrappedMusclePath(
      MUSCLE_ANCHORS.IO.origin,
      ioInsWorld,
      GLOBE_RADIUS + 0.11, // Sweeps beneath IR (+0.068)
      LENGTH_SEGMENTS,
    );
    const ioMesh = this.muscleRibbons.get('IO')!;
    updateDynamicRibbonGeometry(
      ioMesh.geometry,
      ioPts,
      {
        originWidth: MUSCLE_ANCHORS.IO.widthAtOrigin,
        bellyWidth: MUSCLE_ANCHORS.IO.widthAtBelly,
        insertionWidth: MUSCLE_ANCHORS.IO.widthAtInsertion,
        thickness: MUSCLE_ANCHORS.IO.thickness,
        bellyPeakT: 0.5,
        bulgeFactor: 0.8 + acts.IO.activation * 0.56,
        contractionLevel: acts.IO.activation,
        globeClearanceRadius: GLOBE_RADIUS + 0.085,
      },
      LENGTH_SEGMENTS,
      RADIAL_SEGMENTS,
    );
    const ioMid = ioPts[Math.floor(ioPts.length * 0.45)];
    this.labelAnchors.set('inferior_oblique', new THREE.Vector3(ioMid.x, ioMid.y, ioMid.z));
    this.insertionPinMeshes.get('IO')?.position.set(ioInsWorld.x, ioInsWorld.y, ioInsWorld.z);

    // Levator Palpebrae Superioris (Courses ABOVE SR; does NOT attach to rotating globe!)
    const lidLiftY = THREE.MathUtils.lerp(1.06, 1.48, gaze.eyelidOpen);
    const lidFrontZ = THREE.MathUtils.lerp(1.02, 0.56, gaze.eyelidOpen);
    const lpsPts = buildWrappedMusclePath(
      MUSCLE_ANCHORS.LPS.origin,
      { x: 0.14, y: lidLiftY, z: lidFrontZ },
      GLOBE_RADIUS + 0.25,
      LENGTH_SEGMENTS,
    );
    const lpsMesh = this.muscleRibbons.get('LPS')!;
    updateDynamicRibbonGeometry(
      lpsMesh.geometry,
      lpsPts,
      {
        originWidth: MUSCLE_ANCHORS.LPS.widthAtOrigin,
        bellyWidth: MUSCLE_ANCHORS.LPS.widthAtBelly,
        insertionWidth: 0.52,
        thickness: MUSCLE_ANCHORS.LPS.thickness,
        bellyPeakT: 0.58,
        bulgeFactor: 0.82 + acts.LPS.activation * 0.45,
        contractionLevel: acts.LPS.activation,
        globeClearanceRadius: GLOBE_RADIUS + 0.18,
      },
      LENGTH_SEGMENTS,
      RADIAL_SEGMENTS,
    );
    const lpsMid = lpsPts[Math.floor(lpsPts.length * 0.52)];
    this.labelAnchors.set('levator_palpebrae', new THREE.Vector3(lpsMid.x, lpsMid.y, lpsMid.z));

    // Align Levator Aponeurosis gently with lid opening
    this.levatorAponeurosisMesh.position.y = (gaze.eyelidOpen - 0.86) * 0.34;
    this.levatorAponeurosisMesh.rotation.x = lidAngle * 0.45;

    // Static landmark label anchors
    this.labelAnchors.set(
      'trochlea',
      new THREE.Vector3(
        MUSCLE_ANCHORS.SO.trochlea.x,
        MUSCLE_ANCHORS.SO.trochlea.y,
        MUSCLE_ANCHORS.SO.trochlea.z,
      ),
    );
    this.labelAnchors.set('annulus_of_zinn', new THREE.Vector3(0.72, 0.32, -3.02));
    this.labelAnchors.set('optic_nerve', new THREE.Vector3(0.56, 0.05, -2.28));
    this.labelAnchors.set('cornea', new THREE.Vector3(0, 0.15, CORNEA_APEX_Z).applyQuaternion(this.globeGroup.quaternion));

    // Modulate muscle color subtly by activation level (natural physiological tone)
    this.applyActivationAndSelectionStyling(acts);

    // Update Action Vector Arrow if enabled & muscle selected
    this.updateActionVector(q);

    // Throttle React HUD activation updates to <= 12 Hz
    if (this.callbacks.onActivationsUpdate && nowMs - this.lastActivationEmitMs > 85) {
      this.lastActivationEmitMs = nowMs;
      this.callbacks.onActivationsUpdate(acts);
    }
  }

  private applyActivationAndSelectionStyling(acts: Record<MuscleId, MuscleActivation>): void {
    const {
      selectedStructureId,
      hoveredStructureId,
      selectedNerveGroup,
      selectedNerveDivision,
      overlays,
    } = this.state;

    // Determine which structures are currently highlighted via nerve selection
    const highlightedByNerve = new Set<StructureId>();
    if (selectedNerveDivision) {
      const nerve = NERVES.find((n) => n.id === selectedNerveDivision);
      if (nerve) {
        for (const mid of nerve.innervates) {
          const m = MUSCLES.find((mm) => mm.id === mid);
          if (m) highlightedByNerve.add(m.structureId);
          if (mid === 'SO') highlightedByNerve.add('superior_oblique_tendon');
          if (mid === 'LPS') highlightedByNerve.add('levator_aponeurosis');
        }
        const nStruct: Record<NerveId, StructureId> = {
          CN3_SUP: 'cn3_superior',
          CN3_INF: 'cn3_inferior',
          CN4: 'cn4_trochlear',
          CN6: 'cn6_abducens',
        };
        highlightedByNerve.add(nStruct[selectedNerveDivision]);
      }
    } else if (selectedNerveGroup) {
      for (const nerve of NERVES.filter((n) => n.group === selectedNerveGroup)) {
        for (const mid of nerve.innervates) {
          const m = MUSCLES.find((mm) => mm.id === mid);
          if (m) highlightedByNerve.add(m.structureId);
          if (mid === 'SO') highlightedByNerve.add('superior_oblique_tendon');
          if (mid === 'LPS') highlightedByNerve.add('levator_aponeurosis');
        }
        const nStruct: Record<NerveId, StructureId> = {
          CN3_SUP: 'cn3_superior',
          CN3_INF: 'cn3_inferior',
          CN4: 'cn4_trochlear',
          CN6: 'cn6_abducens',
        };
        highlightedByNerve.add(nStruct[nerve.id]);
      }
    }

    const hasFocus = Boolean(selectedStructureId) || highlightedByNerve.size > 0;
    const isolateId = overlays.isolatedStructureId;

    this.structureMaterials.forEach((mats, sid) => {
      const info = STRUCTURES[sid];
      const isSelected = sid === selectedStructureId || highlightedByNerve.has(sid);
      const isHovered = sid === hoveredStructureId;
      const isLinkedTendon =
        (selectedStructureId === 'superior_oblique' && sid === 'superior_oblique_tendon') ||
        (selectedStructureId === 'levator_palpebrae' && sid === 'levator_aponeurosis');

      for (const mat of mats) {
        const meta = this.baseMaterialMeta.get(mat);
        if (!meta) continue;

        // Apply dynamic physiological activation tint to muscles
        let activeMuscleEmissive = 0;
        if (info?.muscleId && sid !== 'superior_oblique_tendon' && sid !== 'levator_aponeurosis') {
          const act = acts[info.muscleId].activation;
          _baseColor.setHex(meta.color);
          _color.copy(_relaxColor).lerp(_baseColor, 0.45).lerp(_activeColor, act * 0.72);
          mat.color.copy(_color);
          if (act > 0.44) {
            activeMuscleEmissive = Math.min(0.26, (act - 0.44) * 0.46);
          }
        } else {
          mat.color.setHex(meta.color);
        }

        // Emissive selection/hover/contraction cues
        if (isSelected || isLinkedTendon) {
          mat.emissive.copy(_emissiveSelect);
          mat.emissiveIntensity = sid.startsWith('cn') ? 0.65 : 0.28;
        } else if (isHovered) {
          mat.emissive.copy(_emissiveHighlight);
          mat.emissiveIntensity = 0.24;
        } else if (sid.startsWith('cn')) {
          mat.emissive.setHex(meta.color);
          mat.emissiveIntensity = 0.22;
        } else if (activeMuscleEmissive > 0.01) {
          mat.emissive.setHex(0x6b141c);
          mat.emissiveIntensity = activeMuscleEmissive;
        } else {
          mat.emissive.copy(_emissiveBlack);
          mat.emissiveIntensity = 0.0;
        }

        // Opacity / dimming when isolating or selecting
        let targetOpacity = meta.opacity;
        if (sid === 'orbital_bones') {
          targetOpacity = overlays.boneOpacity;
        } else if (sid === 'orbital_fat') {
          targetOpacity = overlays.fatOpacity;
        } else if (sid === 'sclera') {
          targetOpacity = overlays.globeOpacity;
        } else if (sid === 'upper_eyelid' && mat === this.upperEyelidMesh?.material) {
          targetOpacity = THREE.MathUtils.lerp(0.72, 0.34, this.currentGaze.eyelidOpen);
        }

        if (isolateId && sid !== isolateId && sid !== 'sclera' && sid !== 'cornea' && sid !== 'iris') {
          targetOpacity *= 0.14;
        } else if (hasFocus && !isSelected && !isLinkedTendon && sid !== 'sclera' && sid !== 'cornea' && sid !== 'iris' && sid !== 'pupil') {
          targetOpacity *= sid === 'orbital_bones' ? 0.45 : 0.34;
        }

        const shouldBeTransparent = targetOpacity < 0.99 || meta.transparent;
        if (mat.transparent !== shouldBeTransparent) {
          mat.transparent = shouldBeTransparent;
          mat.needsUpdate = true;
        }
        mat.opacity = targetOpacity;
        if (sid === 'sclera') {
          mat.depthWrite = targetOpacity > 0.72;
        }
      }
    });
  }

  private updateActionVector(q: { x: number; y: number; z: number; w: number }): void {
    while (this.actionVectorGroup.children.length > 0) {
      const child = this.actionVectorGroup.children.pop()!;
      if (child instanceof THREE.ArrowHelper) {
        child.line.geometry.dispose();
        child.cone.geometry.dispose();
      }
    }
    if (!this.state.overlays.showActionVector) return;
    const sid = this.state.selectedStructureId;
    if (!sid) return;
    const info = STRUCTURES[sid];
    const mId = info?.muscleId;
    if (!mId) return;

    let start: Vec3;
    let pullToward: Vec3;
    if (mId === 'LPS') {
      start = { x: 0.0, y: 1.0, z: 1.2 };
      pullToward = { x: 0.1, y: 1.55, z: 0.1 };
    } else if (mId === 'SO') {
      start = rotateVec3ByQuat(MUSCLE_ANCHORS.SO.insertion, q);
      pullToward = MUSCLE_ANCHORS.SO.trochlea; // functional mechanical origin!
    } else {
      const anchor = MUSCLE_ANCHORS[mId];
      start = rotateVec3ByQuat(anchor.insertion, q);
      pullToward = anchor.origin;
    }

    _vecA.set(start.x, start.y, start.z);
    _vecB.set(pullToward.x - start.x, pullToward.y - start.y, pullToward.z - start.z).normalize();
    const arrow = new THREE.ArrowHelper(_vecB, _vecA, 1.18, 0x0284c7, 0.25, 0.15);
    this.actionVectorGroup.add(arrow);
  }

  private applyStateVisuals(): void {
    // Structure visibility
    this.structureObjects.forEach((objs, sid) => {
      let vis = this.state.visibility[sid] ?? true;
      if (sid.startsWith('cn') && !this.state.overlays.showCranialNerves) {
        vis = false;
      }
      if (
        this.state.overlays.isolatedStructureId &&
        sid !== this.state.overlays.isolatedStructureId &&
        sid !== 'sclera' &&
        sid !== 'cornea' &&
        sid !== 'iris' &&
        sid !== 'pupil'
      ) {
        // Keep dimly visible if it's globe context; hide unrelated orbital fat/bones
        if (sid === 'orbital_fat' || sid === 'orbital_bones') vis = false;
      }
      for (const obj of objs) {
        if (obj === this.levatorAponeurosisMesh || obj === this.muscleRibbons.get('SO_TENDON')) {
          obj.visible = vis && this.state.overlays.showTendons;
        } else {
          obj.visible = vis;
        }
      }
    });

    this.spiralGroup.visible = this.state.overlays.showSpiralOfTillaux;
    this.originMarkersGroup.visible = this.state.overlays.showOriginMarkers;
    this.insertionMarkersGroup.visible = this.state.overlays.showInsertionMarkers;
    this.actionVectorGroup.visible = this.state.overlays.showActionVector;
  }

  public updateState(next: OrbitSceneStateInput): void {
    const prevPlaying = this.state.hTestPlaying;
    this.state = { ...next };
    if (next.hTestProgress !== this.hTestProgress && !next.hTestPlaying) {
      this.hTestProgress = next.hTestProgress;
    }
    this.applyStateVisuals();
    this.requestRender(prevPlaying !== next.hTestPlaying);
  }

  public setCameraPreset(presetId: CameraPresetId): void {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.cameraTargetPos = new THREE.Vector3(
      preset.position.x,
      preset.position.y,
      preset.position.z,
    );
    this.cameraTargetLook = new THREE.Vector3(preset.target.x, preset.target.y, preset.target.z);
    this.requestRender(false);
  }

  public resetCamera(): void {
    this.setCameraPreset('oblique');
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onWebGLContextError?.(
      'WebGL context was interrupted. Please refresh or reset the viewport.',
    );
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = this.computeResponsiveFov(aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.requestRender(false);
  };

  private updatePointerNdc(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickStructure(): StructureId | null {
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const visibleInteractables = this.interactables.filter((m) => m.visible);
    const hits = this.raycaster.intersectObjects(visibleInteractables, false);
    for (const hit of hits) {
      const sid = hit.object.userData.structureId as StructureId | undefined;
      if (sid && sid !== 'orbital_bones' && sid !== 'orbital_fat') {
        return sid;
      }
    }
    return null;
  }

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent): void => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const maxDistSq = e.pointerType === 'touch' ? 225 : 36;
    if (dx * dx + dy * dy > maxDistSq) return; // Ignore orbit drags
    this.updatePointerNdc(e);
    const hit = this.pickStructure();
    if (hit) {
      this.callbacks.onSelectStructure(hit);
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - this.lastRaycastMs < 55) return;
    this.lastRaycastMs = now;
    this.updatePointerNdc(e);
    const hit = this.pickStructure();
    this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    if (hit !== this.state.hoveredStructureId) {
      this.callbacks.onHoverStructure(hit);
    }
  };

  private emitLabels(nowMs: number): void {
    if (nowMs - this.lastLabelEmitMs < 60) return;
    this.lastLabelEmitMs = nowMs;

    if (!this.state.overlays.showLabels || this.state.hideLabelsForQuiz) {
      this.callbacks.onLabelsUpdate([]);
      return;
    }

    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;

    // On mobile / narrow viewports, only show a single clean pill for the selected structure to prevent clutter
    if (w < 740) {
      const sel = this.state.selectedStructureId;
      if (!sel || !this.state.visibility[sel]) {
        this.callbacks.onLabelsUpdate([]);
        return;
      }
      const anchor = this.labelAnchors.get(sel);
      if (!anchor) {
        this.callbacks.onLabelsUpdate([]);
        return;
      }
      _vecC.copy(anchor).project(this.camera);
      if (_vecC.z < -1 || _vecC.z > 1) {
        this.callbacks.onLabelsUpdate([]);
        return;
      }
      const ax = ((_vecC.x + 1) * 0.5) * w;
      const ay = ((-_vecC.y + 1) * 0.5) * h;
      const info = STRUCTURES[sel];
      const side: 'left' | 'right' = ax > w * 0.55 ? 'left' : 'right';
      this.callbacks.onLabelsUpdate([
        {
          id: sel,
          text: info.abbreviation
            ? `${info.name.replace(/\s*\([^)]+\)/, '')} (${info.abbreviation})`
            : info.name.replace(/\s*\([^)]+\)/, ''),
          subtext: info.limbusDistanceMm ? `${info.limbusDistanceMm.toFixed(1)} mm from limbus` : undefined,
          anchorX: ax,
          anchorY: ay,
          labelX: side === 'left' ? Math.max(175, ax - 18) : Math.min(w - 175, ax + 18),
          labelY: THREE.MathUtils.clamp(ay - 24, 48, h - 72),
          isSelected: true,
          side,
        },
      ]);
      return;
    }

    const candidateIds: StructureId[] = [
      'superior_rectus',
      'inferior_rectus',
      'medial_rectus',
      'lateral_rectus',
      'superior_oblique',
      'trochlea',
      'inferior_oblique',
      'levator_palpebrae',
      'optic_nerve',
      'annulus_of_zinn',
    ];

    const sidePad = Math.min(215, w * 0.28);
    const raw: LabelScreenPoint[] = [];
    for (const sid of candidateIds) {
      if (!this.state.visibility[sid]) continue;
      if (this.state.overlays.isolatedStructureId && this.state.overlays.isolatedStructureId !== sid) {
        continue;
      }
      const anchor = this.labelAnchors.get(sid);
      if (!anchor) continue;
      _vecC.copy(anchor).project(this.camera);
      if (_vecC.z < -1 || _vecC.z > 1) continue;
      const ax = ((_vecC.x + 1) * 0.5) * w;
      const ay = ((-_vecC.y + 1) * 0.5) * h;
      if (ax < 24 || ax > w - 24 || ay < 24 || ay > h - 24) continue;

      const info = STRUCTURES[sid];
      const side: 'left' | 'right' = ax < w * 0.5 ? 'left' : 'right';
      raw.push({
        id: sid,
        text: info.abbreviation ? `${info.name.replace(/\s*\([^)]+\)/, '')} (${info.abbreviation})` : info.name.replace(/\s*\([^)]+\)/, ''),
        subtext: info.limbusDistanceMm ? `${info.limbusDistanceMm.toFixed(1)} mm from limbus` : undefined,
        anchorX: ax,
        anchorY: ay,
        labelX:
          side === 'left'
            ? THREE.MathUtils.clamp(ax - 72, sidePad, w * 0.45)
            : THREE.MathUtils.clamp(ax + 72, w * 0.55, w - sidePad),
        labelY: ay,
        isSelected: sid === this.state.selectedStructureId,
        side,
      });
    }

    // Anti-overlap vertical relaxation with 44px minimum spacing for 2-line bilingual pills
    const topSafe = 58;
    const bottomSafe = Math.max(topSafe + 80, h - 104);
    const minGap = 44;
    const relax = (list: LabelScreenPoint[]) => {
      list.sort((a, b) => a.labelY - b.labelY);
      for (let i = 0; i < list.length; i++) {
        list[i].labelY = Math.max(topSafe, list[i].labelY);
        if (i > 0 && list[i].labelY - list[i - 1].labelY < minGap) {
          list[i].labelY = list[i - 1].labelY + minGap;
        }
      }
      for (let i = list.length - 1; i >= 0; i--) {
        list[i].labelY = Math.min(bottomSafe, list[i].labelY);
        if (i < list.length - 1 && list[i + 1].labelY - list[i].labelY < minGap) {
          list[i].labelY = Math.max(topSafe, list[i + 1].labelY - minGap);
        }
      }
    };
    const left = raw.filter((l) => l.side === 'left');
    const right = raw.filter((l) => l.side === 'right');
    relax(left);
    relax(right);

    this.callbacks.onLabelsUpdate([...left, ...right]);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 6);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  public requestRender(immediate = false): void {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    const run = () => {
      if (this.disposed) return;
      this.renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.001, this.lastTickMs ? (now - this.lastTickMs) / 1000 : 0.016));
      this.lastTickMs = now;

      let keepAnimating = false;

      // H-Test trajectory playback
      if (this.state.hTestPlaying) {
        this.hTestProgress = (this.hTestProgress + dt * 0.075 * this.state.playbackSpeed) % 1;
        const sample = sampleHTest(this.hTestProgress);
        this.currentGaze = { ...sample.state };
        this.callbacks.onHTestTick?.(
          this.hTestProgress,
          sample.label,
          sample.primaryMuscle,
          sample.antagonistMuscle,
        );
        keepAnimating = true;
      } else {
        // Exponentially damp current gaze toward target gaze
        const k = 1 - Math.exp(-8.5 * dt);
        const t = this.state.targetGaze;
        this.currentGaze.yawDeg += (t.yawDeg - this.currentGaze.yawDeg) * k;
        this.currentGaze.pitchDeg += (t.pitchDeg - this.currentGaze.pitchDeg) * k;
        this.currentGaze.torsionDeg += (t.torsionDeg - this.currentGaze.torsionDeg) * k;
        this.currentGaze.eyelidOpen += (t.eyelidOpen - this.currentGaze.eyelidOpen) * k;

        if (
          Math.abs(t.yawDeg - this.currentGaze.yawDeg) > 0.08 ||
          Math.abs(t.pitchDeg - this.currentGaze.pitchDeg) > 0.08 ||
          Math.abs(t.torsionDeg - this.currentGaze.torsionDeg) > 0.08 ||
          Math.abs(t.eyelidOpen - this.currentGaze.eyelidOpen) > 0.004
        ) {
          keepAnimating = true;
        }
      }

      // Smooth camera preset damping
      if (this.cameraTargetPos && this.cameraTargetLook) {
        const ck = 1 - Math.exp(-6.5 * dt);
        this.camera.position.lerp(this.cameraTargetPos, ck);
        this.controls.target.lerp(this.cameraTargetLook, ck);
        if (
          this.camera.position.distanceTo(this.cameraTargetPos) < 0.025 &&
          this.controls.target.distanceTo(this.cameraTargetLook) < 0.025
        ) {
          this.camera.position.copy(this.cameraTargetPos);
          this.controls.target.copy(this.cameraTargetLook);
          this.cameraTargetPos = null;
          this.cameraTargetLook = null;
        } else {
          keepAnimating = true;
        }
      }

      if (this.controls.update()) {
        keepAnimating = true;
      }
      this.updateDynamicAnatomy(this.currentGaze, now);
      this.renderer.render(this.scene, this.camera);
      this.emitLabels(now);

      const finish = () => {
        this.renderBusy = false;
        if (this.renderDirty || keepAnimating) {
          this.requestRender(false);
        }
      };

      if (this.isSoftwareGl && !immediate) {
        this.afterDraw(finish);
      } else {
        finish();
      }
    };

    if (immediate) {
      run();
    } else {
      this.frameId = requestAnimationFrame(run);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    window.removeEventListener('resize', this.handleResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
        obj.geometry?.dispose();
        const mat = obj.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else {
          mat?.dispose();
        }
      }
    });

    this.textures.dispose();
    this.envRenderTarget?.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    canvas.parentNode?.removeChild(canvas);
  }
}

export const _unusedRef = { ORBITAL_APEX_CENTER, _quat };
