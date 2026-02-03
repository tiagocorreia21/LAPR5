import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/*
 * parameters = {
 *  modelUrl: String,
 *  textures: {
 *    front: String,
 *    back: String,
 *    left: String,
 *    right: String,
 *    top: String,
 *    bottom: String
 *  },
 *  scale: Vector3,
 *  position: Vector3,
 *  rotation: Float (rotação em graus no eixo Y)
 * }
 */

export default class Container {
    constructor(parameters) {
        this.onLoad = function (description) {
            const container = description.scene;
            
            // Apply textures to specific faces
            container.traverse((child) => {
                if (child.isMesh) {
                    // Se tiver texturas específicas para cada face
                    if (this.textures) {
                        this.applyFaceTextures(child);
                    } else if (this.textureUrl) {
                        // Textura única para todo o container
                        const texture = new THREE.TextureLoader().load(this.textureUrl);
                        texture.colorSpace = THREE.SRGBColorSpace;
                        texture.wrapS = THREE.RepeatWrapping;
                        texture.wrapT = THREE.RepeatWrapping;
                        
                        child.material = new THREE.MeshPhongMaterial({ 
                            color: 0xffffff,
                            map: texture,
                            side: THREE.DoubleSide
                        });
                    } else {
                        // Material básico sem textura
                        child.material = new THREE.MeshPhongMaterial({ 
                            color: 0xffffff,
                            side: THREE.DoubleSide
                        });
                    }
                    
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            // Apply scale if provided
            if (this.scale) {
                container.scale.set(this.scale.x, this.scale.y, this.scale.z);
            }
            
            // Apply position if provided
            if (this.position) {
                container.position.set(this.position.x, this.position.y, this.position.z);
            }

            // Apply rotation if provided (converte de graus para radianos)
            if (this.rotation !== undefined) {
                container.rotateY(THREE.MathUtils.degToRad(this.rotation));
            }

            this.object.add(container);
            this.loaded = true;
        }

        this.onProgress = function (url, xhr) {
        }

        this.onError = function (url, error) {
        }

        for (const [key, value] of Object.entries(parameters)) {
            this[key] = value;
        }

        // Create a group to hold the model
        this.object = new THREE.Group();
        this.loaded = false;

        // Load the model
        this.loadModel();
    }

    // Aplica texturas específicas para cada face do container
    applyFaceTextures(mesh) {
        const materials = [];
        const faces = ['right', 'left', 'top', 'bottom', 'front', 'back'];
        
        faces.forEach(face => {
            if (this.textures[face]) {
                const texture = new THREE.TextureLoader().load(this.textures[face]);
                texture.colorSpace = THREE.SRGBColorSpace;
                texture.wrapS = THREE.RepeatWrapping;
                texture.wrapT = THREE.RepeatWrapping;
                
                materials.push(new THREE.MeshPhongMaterial({ 
                    color: 0xffffff,
                    map: texture,
                    side: THREE.DoubleSide
                }));
            } else {
                materials.push(new THREE.MeshPhongMaterial({ 
                    color: 0xffffff,
                    side: THREE.DoubleSide
                }));
            }
        });
        
        mesh.material = materials;
    }

    loadModel() {
        const loader = new GLTFLoader();

        loader.load(
            this.modelUrl,
            // onLoad callback - função chamada quando o modelo carrega com sucesso
            description => this.onLoad(description),

            // onProgress callback
            xhr => this.onProgress(this.modelUrl, xhr),

            // onError callback
            error => this.onError(this.modelUrl, error)
        );
    }
}
