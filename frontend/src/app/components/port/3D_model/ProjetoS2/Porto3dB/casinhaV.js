import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/*
 * parameters = {
 *  textureUrl: String,
 *  modelUrl: String,
 *  scale: Vector3,
 *  position: Vector3,
 *  rotation: Float (rotação em graus no eixo Y)
 * }
 */

export default class casinhaV {
    constructor(parameters) {
        for (const [key, value] of Object.entries(parameters)) {
            this[key] = value;
        }

        // Create a group to hold the model
        this.object = new THREE.Group();
        this.loaded = false;

        // Load the model
        this.loadModel();
    }

    loadModel() {
        const loader = new GLTFLoader();
        
        // Create material with texture
        let material;
        if (this.textureUrl) {
            const texture = new THREE.TextureLoader().load(this.textureUrl);
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            texture.magFilter = THREE.LinearFilter;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            
            material = new THREE.MeshPhongMaterial({ 
                color: 0xffffff,
                map: texture,
                side: THREE.DoubleSide
            });
        } else {
            material = new THREE.MeshPhongMaterial({ 
                color: 0xffffff,
                side: THREE.DoubleSide
            });
        }

        loader.load(
            this.modelUrl,
            // onLoad callback - função chamada quando o modelo carrega com sucesso
            (description) => {
                const casinha = description.scene;
                
                // Apply material to all meshes
                casinha.traverse((child) => {
                    if (child.isMesh) {
                        child.material = material.clone();
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                // Apply scale if provided
                if (this.scale) {
                    casinha.scale.set(this.scale.x, this.scale.y, this.scale.z);
                }
                
                // Apply position if provided
                if (this.position) {
                    casinha.position.set(this.position.x, this.position.y, this.position.z);
                }

                // Apply rotation if provided (converte de graus para radianos)
                if (this.rotation !== undefined) {
                    casinha.rotateY(THREE.MathUtils.degToRad(this.rotation));
                }

                this.object.add(casinha);
                this.loaded = true;
            }
        );
    }
}