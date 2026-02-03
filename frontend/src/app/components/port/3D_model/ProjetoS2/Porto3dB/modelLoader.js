import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/*
 * Classe otimizada que carrega modelos e texturas com suporte a múltiplos mapas
 * Suporta: color map, roughness map, bump map, normal map
 * Usa MeshStandardMaterial para melhor qualidade PBR
 */

export default class ModelLoader {
    constructor() {
        this.loadedModels = new Map(); // Armazena modelos carregados
        this.loadedTextures = new Map(); // Armazena texturas carregadas
        this.gltfLoader = new GLTFLoader();
        this.textureLoader = new THREE.TextureLoader();
    }

    // Carrega ou retorna textura já carregada
    getTexture(url, isColorMap = false) {
        if (!url) return null;
        
        if (!this.loadedTextures.has(url)) {
            const texture = this.textureLoader.load(url);
            
            // Color maps usam sRGB, outros mapas usam Linear
            if (isColorMap) {
                texture.colorSpace = THREE.SRGBColorSpace;
            } else {
                texture.colorSpace = THREE.LinearSRGBColorSpace;
            }
            
            texture.wrapS = THREE.RepeatWrapping;
            texture.wrapT = THREE.RepeatWrapping;
            
            // Repetir textura da água para não ficar esticada
            if (url.includes('WaterTexture.jpg') || url.includes('WaterNormal.jpg')) {
                texture.repeat.set(50, 50); // Repetir 50x ao longo e ao comprido
            }
            
            texture.magFilter = THREE.LinearFilter;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            this.loadedTextures.set(url, texture);
        }
        
        return this.loadedTextures.get(url);
    }

    // Carrega modelo se ainda não foi carregado
    loadModel(url) {
        return new Promise((resolve, reject) => {
            if (this.loadedModels.has(url)) {
                resolve(this.loadedModels.get(url));
                return;
            }

            this.gltfLoader.load(
                url,
                (gltf) => {
                    this.loadedModels.set(url, gltf.scene);
                    resolve(gltf.scene);
                },
                undefined,
                (error) => reject(error)
            );
        });
    }

    // Cria material com múltiplos mapas de textura
    createMaterial(parameters) {
        const { 
            textureUrl, 
            roughnessMapUrl, 
            bumpMapUrl, 
            normalMapUrl,
            metalness = 0.0,
            roughness = 0.8
        } = parameters;

        const materialProps = {
            color: 0xffffff,
            side: THREE.DoubleSide,
            metalness: metalness,
            roughness: roughness
        };

        // Color map (obrigatório)
        if (textureUrl) {
            materialProps.map = this.getTexture(textureUrl, true);
        }

        // Roughness map (controla rugosidade da superfície)
        if (roughnessMapUrl) {
            materialProps.roughnessMap = this.getTexture(roughnessMapUrl, false);
        }

        // Bump map (simula relevo baseado em altura)
        if (bumpMapUrl) {
            materialProps.bumpMap = this.getTexture(bumpMapUrl, false);
            materialProps.bumpScale = 0.02;
        }

        // Normal map (simula detalhes de geometria)
        if (normalMapUrl) {
            materialProps.normalMap = this.getTexture(normalMapUrl, false);
            materialProps.normalScale = new THREE.Vector2(1, 1);
        }

        return new THREE.MeshStandardMaterial(materialProps);
    }

    // Cria uma instância de objeto com os parâmetros fornecidos
    async createInstance(parameters) {
        const { 
            modelUrl, 
            textureUrl, 
            roughnessMapUrl, 
            bumpMapUrl, 
            normalMapUrl,
            scale, 
            position, 
            rotation 
        } = parameters;

        try {
            // Carrega o modelo (ou usa o já carregado)
            const originalModel = await this.loadModel(modelUrl);
            
            // Clona o modelo
            const instance = originalModel.clone();

            // Aplica material com texturas
            if (textureUrl) {
                const material = this.createMaterial({
                    textureUrl,
                    roughnessMapUrl,
                    bumpMapUrl,
                    normalMapUrl,
                    metalness: parameters.metalness,
                    roughness: parameters.roughness
                });

                instance.traverse((child) => {
                    if (child.isMesh) {
                        child.material = material.clone();
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
            } else {
                instance.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
            }

            // Aplica escala
            if (scale) {
                instance.scale.set(scale.x, scale.y, scale.z);
            }

            // Aplica posição
            if (position) {
                instance.position.set(position.x, position.y, position.z);
            }

            // Aplica rotação
            if (rotation !== undefined) {
                instance.rotateY(THREE.MathUtils.degToRad(rotation));
            }

            return instance;

        } catch (error) {
            console.error(`Erro ao carregar modelo ${modelUrl}:`, error);
            return null;
        }
    }
}
