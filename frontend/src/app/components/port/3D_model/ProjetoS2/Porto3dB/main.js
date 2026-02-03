import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import base from "./base.js";
import { casinhasData } from "./casinhas_data.js";
import { containersData } from "./containers_data.js";
import { labelsData } from "./labels_data.js";
import ModelLoader from "./modelLoader.js";
import PortAPI from "./port_api.js";
import LabelManager from "./labels.js";
import VesselAnimator from "./vessel_animator.js";
import TruckAnimator from "./truck_animator.js";
import PickHelper from "./PickHelper.js";
import MenuInformations from "./menuInformations.js";
import LightingManager from "./LightingManager.js";
import MusicManager from "./MusicManager.js";
import TruckController from "./TruckController.js";

// === CENA, CÂMERA E RENDER ===
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Céu azul

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(30, 25, 30); 

// Guardar posição inicial da câmera
const initialCameraPosition = new THREE.Vector3(30, 25, 30);
const initialCameraTarget = new THREE.Vector3(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// === RENDERER DE ETIQUETAS CSS2D ===
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
document.body.appendChild(labelRenderer.domElement);

// === POSTPROCESSING (para outline) ===
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

// Output pass para manter gamma correction correto
const outputPass = new OutputPass();
composer.addPass(outputPass);

// === CHÃO E MODELO PORTO ===
const ground = new base({
  textureUrl: "./Textures/Cimento/ConcreteColor.jpg",
  roughnessMapUrl: "./Textures/Cimento/ConcreteRoughness.jpg",
  normalMapUrl: "./Textures/Cimento/ConcreteNormal.jpg",
  bumpMapUrl: "./Textures/Cimento/ConcreteBump.jpg",
  metalness: 0.2,
  roughness: 0.9,
  size: { width: 50, height: 50 },
  modelUrl: "./Objets/Porto.glb",
  modelScale: { x: 1, y: 1, z: 1 },
  modelPosition: { x: 0, y: 0, z: 0 }
});
ground.object.userData.selectable = false; // Chão não selecionável
scene.add(ground.object);

// === PICK HELPER (SELEÇÃO DE OBJETOS) ===
const pickHelper = new PickHelper(scene, camera, renderer);
composer.insertPass(pickHelper.outlinePass, 2); // Adicionar outline pass antes do output pass
const mouse = { x: 0, y: 0 };

// === SISTEMA DE ILUMINAÇÃO ===
const lightingManager = new LightingManager(scene, camera, pickHelper);

// === SISTEMA DE MÚSICA ===
const musicManager = new MusicManager();

// Tentar iniciar música imediatamente
musicManager.play();

// Fallback: garantir que começa no primeiro clique (caso bloqueado)
let musicStarted = false;
function tryStartMusic() {
  if (!musicStarted) {
    musicManager.play();
    musicStarted = true;
  }
}

document.addEventListener('click', tryStartMusic, { once: true });
document.addEventListener('keydown', tryStartMusic, { once: true });

// Função para alternar iluminação (botão UI)
function toggleLighting() {
  const newMode = lightingManager.toggle();
  document.getElementById('lightToggle').textContent = newMode;
}

// Animação da câmera
let cameraAnimation = {
  active: false,
  startPosition: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endPosition: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
  progress: 0,
  duration: 1.0 // 1 segundo
};

// Função para animar câmera para centrar em objeto
function focusOnObject(object) {
  // Obter centro do objeto
  const objectCenter = pickHelper.getObjectCenter(object);
  
  // Calcular nova posição da câmera (por cima e ligeiramente afastada)
  const offset = new THREE.Vector3(0, 50, 30); // Y=50 (altura), Z=30 (distância)
  const newCameraPosition = objectCenter.clone().add(offset);
  
  // Guardar posições iniciais
  cameraAnimation.startPosition.copy(camera.position);
  cameraAnimation.startTarget.copy(controls.target);
  
  // Definir posições finais
  cameraAnimation.endPosition.copy(newCameraPosition);
  cameraAnimation.endTarget.copy(objectCenter);
  
  // Iniciar animação
  cameraAnimation.active = true;
  cameraAnimation.progress = 0;
}

// Evento de movimento do mouse para atualizar coordenadas normalizadas
window.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Evento de clique para selecionar objeto
window.addEventListener('click', (event) => {
  const mouseClick = {
    x: (event.clientX / window.innerWidth) * 2 - 1,
    y: -(event.clientY / window.innerHeight) * 2 + 1
  };
  const selectedObj = pickHelper.selectObject(mouseClick, scene, camera);
  if (selectedObj) {
    focusOnObject(selectedObj); // Animar câmera para o objeto
    
    // Mudar automaticamente para modo Foco quando seleciona
    const newMode = lightingManager.activateFocus(selectedObj);
    document.getElementById('lightToggle').textContent = newMode;
  }
});

// === MENU DE INFORMAÇÕES ===
const menuInformations = new MenuInformations(pickHelper);

// === CARREGAMENTO DE OBJETOS ===
const modelLoader = new ModelLoader();
const portAPI = new PortAPI();
const labelManager = new LabelManager();
const vesselAnimator = new VesselAnimator(scene);
const truckAnimator = new TruckAnimator(scene);

// Arrays para armazenar camiões
let trucksEmptyObjects = [];
let trucksLoadedObjects = [];

// === EVENT LISTENER DO BOTÃO DE LUZ ===
document.getElementById('lightToggle').addEventListener('click', toggleLighting);

// === ETIQUETAS DAS ZONAS ===
// Carregar etiquetas de zonas
labelsData.zones.forEach(labelData => {
  const label = labelManager.createZoneLabel(labelData.text);
  label.position.set(labelData.position.x, labelData.position.y, labelData.position.z);
  scene.add(label);
});

// Carregar etiquetas de docks
labelsData.docks.forEach(labelData => {
  const label = labelManager.createDockLabel(labelData.text);
  label.position.set(labelData.position.x, labelData.position.y, labelData.position.z);
  scene.add(label);
});

// Carregar etiquetas de informação
labelsData.info.forEach(labelData => {
  const label = labelManager.createInfoLabel(labelData.text);
  label.position.set(labelData.position.x, labelData.position.y, labelData.position.z);
  scene.add(label);
});

// Função assíncrona para carregar todos os objetos
async function loadAllObjects() {
  // 1. CASINHAS (hardcoded - objetos estáticos)
  for (const data of casinhasData) {
    const casinha = await modelLoader.createInstance(data);
    if (casinha) {
      // Marcar água, estradas e Comunidade.glb como não selecionáveis
      if (data.textureUrl && (data.textureUrl.includes('WaterTexture.jpg') || data.textureUrl.includes('Spreto.jpg'))) {
        casinha.userData.selectable = false;
      } else if (data.modelUrl && (data.modelUrl.includes('Comunidade.glb')|| data.modelUrl.includes('Cubo.glb'))) {
        casinha.userData.selectable = false;
      } else {
        casinha.name = 'Casa';
      }
      scene.add(casinha);
    }
  }

  // 2. CONTAINERS (hardcoded - objetos estáticos)
  for (const data of containersData) {
    const container = await modelLoader.createInstance(data);
    if (container) {
      container.userData.textureUrl = data.textureUrl;
      container.name = 'Container';
      scene.add(container);
    }
  }

  // 3. OBJETOS DINÂMICOS DO JSON (geridos pelo backend C#)
  try {
    await portAPI.loadPortData();

    // Obter nível de segurança do utilizador
    const userSecurityLevel = portAPI.getUserSecurityLevel();
    
    // Atualizar MenuInformations com o nível de segurança
    menuInformations.setUserSecurityLevel(userSecurityLevel);

    // 3.1. Camiões vazios
    const trucksEmpty = portAPI.getTrucksEmpty();
    for (const truck of trucksEmpty) {
      const obj = await modelLoader.createInstance(truck);
      if (obj) {
        obj.userData.category = truck.category || 'vehicle';
        obj.userData.type = truck.type || 'truck_empty';
        obj.userData.id = truck.id;
        obj.userData.textureUrl = truck.textureUrl;
        obj.name = truck.id || 'Camião Vazio';
        trucksEmptyObjects.push(obj); // Armazenar para animação
        scene.add(obj);
      }
    }

    // 3.2. Camiões carregados
    const trucksLoaded = portAPI.getTrucksLoaded();
    for (const truck of trucksLoaded) {
      const obj = await modelLoader.createInstance(truck);
      if (obj) {
        obj.userData.category = truck.category || 'vehicle';
        obj.userData.type = truck.type || 'truck_loaded';
        obj.userData.id = truck.id;
        obj.userData.textureUrl = truck.textureUrl;
        obj.name = truck.id || 'Camião Carregado';
        trucksLoadedObjects.push(obj); // Armazenar para animação
        scene.add(obj);
      }
    }

    // 3.3. Guindastes
    const cranes = portAPI.getCranes();
    for (const crane of cranes) {
      const obj = await modelLoader.createInstance(crane);
      if (obj) {
        obj.userData.category = crane.category || 'crane';
        obj.userData.type = crane.type || 'container_crane';
        obj.userData.id = crane.id;
        obj.name = crane.id || 'Guindaste';
        scene.add(obj);
      }
    }

    // 3.4. Docks (plataformas dos cais)
    const docks = portAPI.getDocks();
    for (const dock of docks) {
      const obj = await modelLoader.createInstance(dock);
      if (obj) {
        obj.userData.type = 'Dock';
        obj.userData.name = dock.name;
        obj.userData.id = dock.id;
        obj.userData.numberOfCranes = dock.numberOfCranes || 0;
        obj.name = dock.name;
        scene.add(obj);
      }
    }

    // 3.5. Verifica notificação de navio e inicia animação
    const vesselNotification = portAPI.getVesselVisitNotification();
    if (vesselNotification) {
      vesselAnimator.startAnimation(vesselNotification);
      
      // Iniciar animação dos camiões baseado no status
      const status = vesselNotification.status;
      truckAnimator.startTruckAnimation(status, trucksEmptyObjects, trucksLoadedObjects);
    }
    
  } catch (error) {
    console.error('Erro ao carregar objetos dinâmicos:', error);
  }
}

// Iniciar carregamento
loadAllObjects();

const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
const cubeMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
cube.position.set(0, 0.5, 0);
cube.castShadow = true;
cube.receiveShadow = true;

// === CONTROLOS DE CÂMERA ===
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Limites de zoom (safe limits)
controls.minDistance = 30;
controls.maxDistance = 400;

// Limites de ângulo vertical
controls.maxPolarAngle = Math.PI / 2;

// === CONTROLADOR DE TRUCK ===
const truckController = new TruckController(camera, controls);

// === EVENT LISTENERS DE TECLADO ===
// Evento de teclado - Pressionar 'R' para resetar câmera
window.addEventListener('keydown', (event) => {
  console.log('Tecla pressionada:', event.key);
  
  if (event.key === 'r' || event.key === 'R') {
    console.log('🔄 R pressionado - Resetando câmera');
    
    // Se estiver em modo condução, sair primeiro
    if (truckController.isActive()) {
      truckController.stopControlling();
    }
    
    // Deselecionar objeto
    pickHelper.deselectObject();
    
    // Animar câmera para posição inicial
    cameraAnimation.startPosition.copy(camera.position);
    cameraAnimation.startTarget.copy(controls.target);
    cameraAnimation.endPosition.copy(initialCameraPosition);
    cameraAnimation.endTarget.copy(initialCameraTarget);
    cameraAnimation.active = true;
    cameraAnimation.progress = 0;
    
    // Mudar iluminação para modo Ambiente
    lightingManager.setMode('ambient');
    document.getElementById('lightToggle').textContent = 'Ambiente';
  }
  
  // Tecla 'M' para mudar música
  if (event.key === 'm' || event.key === 'M') {
    console.log('🎵 M pressionado - Mudando música');
    const trackName = musicManager.nextTrack();
  }
  
  // Tecla 'C' para entrar/sair do modo condução de truck
  if (event.key === 'c' || event.key === 'C') {
    console.log('🚛 C pressionado - Toggle modo condução');
    if (truckController.isActive()) {
      // Já está controlando - sair do modo
      console.log('Saindo do modo condução');
      truckController.stopControlling();
    } else {
      // Tentar entrar no modo condução
      const selectedObj = pickHelper.getSelectedObject();
      if (selectedObj && (selectedObj.userData.id?.includes('truck_') || selectedObj.name === 'Truck')) {
        console.log('Entrando no modo condução');
        truckController.startControlling(selectedObj);
      } else {
        console.log('⚠️ Seleciona um truck primeiro para conduzir!');
      }
    }
  }
});

// Botão direito para orbitar (como diz o requisito)
controls.mouseButtons = {
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE
};

// === BARREIRAS INVISÍVEIS PARA A CÂMERA ===
const cameraBounds = {
  minX: -100,
  maxX: 350,
  minZ: -300,
  maxZ: 150
};

// Função para aplicar limites à posição da câmera
function applyCameraBounds() {
  const target = controls.target;
  
  // Limitar o target (ponto para onde a câmera olha)
  target.x = Math.max(cameraBounds.minX, Math.min(cameraBounds.maxX, target.x));
  target.z = Math.max(cameraBounds.minZ, Math.min(cameraBounds.maxZ, target.z));
  
  // Recalcular posição da câmera se necessário
  controls.update();
}

// === LOOP DE ANIMAÇÃO ===
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  
  const deltaTime = clock.getDelta();
  const time = clock.getElapsedTime();
  
  // Atualizar animação da câmera
  if (cameraAnimation.active) {
    cameraAnimation.progress += deltaTime / cameraAnimation.duration;
    
    if (cameraAnimation.progress >= 1.0) {
      // Animação terminada
      cameraAnimation.progress = 1.0;
      cameraAnimation.active = false;
    }
    
    // Easing suave (easeInOutCubic)
    const t = cameraAnimation.progress;
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    
    // Interpolar posição da câmera
    camera.position.lerpVectors(cameraAnimation.startPosition, cameraAnimation.endPosition, eased);
    
    // Interpolar target dos controls
    controls.target.lerpVectors(cameraAnimation.startTarget, cameraAnimation.endTarget, eased);
    controls.update();
  }
  
  // Seleção de objetos com o mouse (hover)
  pickHelper.pick(mouse, scene, camera, time);
  
  // Atualizar controlador de truck (se estiver ativo)
  truckController.update(deltaTime);
  
  // Atualizar animação do navio
  vesselAnimator.update(deltaTime);
  
  // Atualizar animação dos camiões
  truckAnimator.update(deltaTime);
  
  // Atualizar sistema de iluminação (spotlight no modo foco)
  lightingManager.update();
  
  controls.update();
  
  // Aplicar barreiras invisíveis à câmera
  applyCameraBounds();
  
  composer.render(); // Usar composer em vez de renderer para incluir outline
  labelRenderer.render(scene, camera); // Renderizar etiquetas
}
animate();

// === AJUSTE DE JANELA ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});
