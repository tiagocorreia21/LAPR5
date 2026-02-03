import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/**
 * Sistema de animação para navios baseado em VesselVisitNotification
 */

export default class VesselAnimator {
    constructor(scene) {
        this.scene = scene;
        this.vessel = null;
        this.isAnimating = false;
        this.currentPosition = new THREE.Vector3();
        this.targetPosition = new THREE.Vector3();
        this.animationProgress = 0;
        this.animationDuration = 15.0;
        this.loader = new GLTFLoader();
        this.vesselHeight = 5;  // Altura do barco atual
        
        this.dockPositions = {
            'A1': { x: -35, y: 15, z: -255 },
            'A2': { x: 30, y: 15, z: -255 },
            'A3': { x: 80, y: 15, z: -255 }
        };
        
        this.startPosition = { x: 200, y: 15, z: -255 };
    }

    createVessel() {
        if (this.vessel) {
            this.scene.remove(this.vessel);
        }

        // Usar sempre o mesmo modelo
        const modelUrl = "./Objets/cargo_ship_07.glb";
        this.vesselHeight = 13;

        this.loader.load(modelUrl, (gltf) => {
            this.vessel = gltf.scene;
            
            // Determinar textura baseada no status
            const status = this.vesselData?.status;
            let textureUrl;
            
            switch(status) {
                case 'Waiting':
                    textureUrl = "./Textures/ContainerVermelho.png";
                    break;
                case 'En Route':
                    textureUrl = "./Textures/ContainerAmarelo .png";
                    break;
                case 'Loading':
                    textureUrl = "./Textures/ContainerAzul.png";
                    break;
                case 'Unloading':
                    textureUrl = "./Textures/ContainerVerde.png";
                    break;
                default:
                    textureUrl = null;
            }
            
            // Carregar e aplicar textura
            let vesselTexture = null;
            if (textureUrl) {
                const textureLoader = new THREE.TextureLoader();
                vesselTexture = textureLoader.load(textureUrl);
                vesselTexture.colorSpace = THREE.SRGBColorSpace;
            }
            
            this.vessel.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    
                    // Aplicar textura se existir
                    if (vesselTexture) {
                        child.material = new THREE.MeshStandardMaterial({
                            map: vesselTexture,
                            metalness: 0.3,
                            roughness: 0.6,
                            side: THREE.DoubleSide,
                            transparent: false,
                            opacity: 1.0
                        });
                    }
                }
            });

            // Posição inicial depende do status
            let initialPos;
            
            if (status === 'Loading' || status === 'Unloading') {
                // Barco já está no cais
                const dockPos = this.dockPositions[this.vesselData.dock];
                initialPos = { x: dockPos.x, y: this.vesselHeight, z: dockPos.z };
            } else {
                // Barco começa longe (En Route ou Waiting)
                initialPos = { x: this.startPosition.x, y: this.vesselHeight, z: this.startPosition.z };
            }

            this.vessel.position.set(initialPos.x, initialPos.y, initialPos.z);
            
            this.vessel.scale.set(0.5, 1, 0.5);
            
            // ROTAÇÃO DO BARCO (ajustar aqui):
            // 0 = frente, Math.PI/2 = direita, Math.PI = trás, -Math.PI/2 = esquerda
            this.vessel.rotation.y = -Math.PI/2;
            
            // Adicionar userData com informações do vessel
            if (this.vesselData) {
                this.vessel.userData.category = 'vessel';
                this.vessel.userData.type = this.vesselData.type;
                this.vessel.userData.name = this.vesselData.name;
                this.vessel.userData.status = this.vesselData.status;
                this.vessel.userData.dock = this.vesselData.dock;
                this.vessel.userData.eta = this.vesselData.eta;
                this.vessel.userData.etd = this.vesselData.etd;
                this.vessel.userData.operation = this.vesselData.operation;
                this.vessel.name = this.vesselData.name;
            }
            
            this.currentPosition.copy(this.vessel.position);
            this.scene.add(this.vessel);
        });
    }

    startAnimation(notification) {
        const { operation, type, name, status, dock, eta, etd } = notification;
        
        // Se dock for null, não aparecer barco
        if (dock === null) return;
        if (!this.dockPositions[dock]) return;

        // Guardar dados da notificação para adicionar ao userData após criar o vessel
        this.vesselData = {
            type: type || 'vessel',
            name: name || 'Unknown Vessel',
            status: status || 'N/A',
            dock: dock,
            eta: eta || 'N/A',
            etd: etd || 'N/A',
            operation: operation || 'N/A'
        };

        this.createVessel();
        
        const dockPos = this.dockPositions[dock];
        this.targetPosition.set(dockPos.x, this.vesselHeight, dockPos.z);
        
        // Se status for "Loading" ou "Unloading", o barco aparece parado no cais
        if (status === 'Loading' || status === 'Unloading') {
            this.animationProgress = 1.0;  // Já no destino
            this.isAnimating = false;
            // Posicionar diretamente no cais
            if (this.vessel) {
                this.vessel.position.set(dockPos.x, this.vesselHeight, dockPos.z);
            }
        }
        // Se status for "Waiting", o barco fica parado no início (antes de chegar ao cais)
        else if (status === 'Waiting') {
            this.animationProgress = 0;
            this.isAnimating = false;
        } 
        // Se status for "En Route", o barco começa a animação
        else if (status === 'En Route') {
            this.animationProgress = 0;
            this.isAnimating = true;
        }
    }

    update(deltaTime) {
        if (!this.isAnimating || !this.vessel) return;

        this.animationProgress += deltaTime / this.animationDuration;

        if (this.animationProgress >= 1.0) {
            this.animationProgress = 1.0;
            this.isAnimating = false;
        }

        // Altura do barco mantém-se durante toda a animação
        this.currentPosition.lerpVectors(
            new THREE.Vector3(this.startPosition.x, this.vesselHeight, this.startPosition.z),
            this.targetPosition,
            this.easeInOutQuad(this.animationProgress)
        );

        this.vessel.position.copy(this.currentPosition);
    }

    easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }
}
