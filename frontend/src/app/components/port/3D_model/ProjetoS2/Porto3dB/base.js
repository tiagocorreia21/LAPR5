import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/*
 * parameters = {
 *  textureUrl: String,
 *  roughnessMapUrl: String (optional),
 *  bumpMapUrl: String (optional),
 *  normalMapUrl: String (optional),
 *  size: Vector2,
 *  modelUrl: String (optional - URL do modelo Porto.glb),
 *  metalness: Number (optional, default 0.0),
 *  roughness: Number (optional, default 0.8)
 * }
 */

export default class base{
    constructor(parameters) {
        for (const [key, value] of Object.entries(parameters)) {
            this[key] = value;
        }

        // Create a group to hold both ground and model
        this.object = new THREE.Group();
        this.loaded = false;

        // Create color texture
        const texture = new THREE.TextureLoader().load(this.textureUrl);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(this.size.width, this.size.height);
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearMipmapLinearFilter;

        // Material properties for ground plane
        const groundMaterialProps = {
            color: 0xffffff,
            map: texture,
            metalness: this.metalness || 0.0,
            roughness: this.roughness || 0.8
        };

        // Add additional maps if provided
        if (this.roughnessMapUrl) {
            const roughnessMap = new THREE.TextureLoader().load(this.roughnessMapUrl);
            roughnessMap.colorSpace = THREE.LinearSRGBColorSpace;
            roughnessMap.wrapS = THREE.RepeatWrapping;
            roughnessMap.wrapT = THREE.RepeatWrapping;
            roughnessMap.repeat.set(this.size.width, this.size.height);
            groundMaterialProps.roughnessMap = roughnessMap;
        }

        if (this.bumpMapUrl) {
            const bumpMap = new THREE.TextureLoader().load(this.bumpMapUrl);
            bumpMap.colorSpace = THREE.LinearSRGBColorSpace;
            bumpMap.wrapS = THREE.RepeatWrapping;
            bumpMap.wrapT = THREE.RepeatWrapping;
            bumpMap.repeat.set(this.size.width, this.size.height);
            groundMaterialProps.bumpMap = bumpMap;
            groundMaterialProps.bumpScale = 0.02;
        }

        if (this.normalMapUrl) {
            const normalMap = new THREE.TextureLoader().load(this.normalMapUrl);
            normalMap.colorSpace = THREE.LinearSRGBColorSpace;
            normalMap.wrapS = THREE.RepeatWrapping;
            normalMap.wrapT = THREE.RepeatWrapping;
            normalMap.repeat.set(this.size.width, this.size.height);
            groundMaterialProps.normalMap = normalMap;
            groundMaterialProps.normalScale = new THREE.Vector2(1, 1);
        }

        // Create ground plane with PBR material
        const geometry = new THREE.PlaneGeometry(this.size.width, this.size.height);
        const material = new THREE.MeshStandardMaterial(groundMaterialProps);
        const ground = new THREE.Mesh(geometry, material);
        ground.rotateX(-Math.PI / 2.0);
        ground.castShadow = false;
        ground.receiveShadow = true;
        this.object.add(ground);

        // Load Porto model
        const loader = new GLTFLoader();
        
        // Create cement texture for the model
        const cementTexture = new THREE.TextureLoader().load(this.textureUrl);
        cementTexture.colorSpace = THREE.SRGBColorSpace;
        cementTexture.wrapS = THREE.RepeatWrapping;
        cementTexture.wrapT = THREE.RepeatWrapping;
        cementTexture.magFilter = THREE.LinearFilter;
        cementTexture.minFilter = THREE.LinearMipmapLinearFilter;

        const cementMaterialProps = {
            color: 0xe8e8e8, 
            map: cementTexture,
            side: THREE.DoubleSide,
            metalness: this.metalness || 0.0,
            roughness: this.roughness || 0.8
        };

        const cementMaterial = new THREE.MeshStandardMaterial(cementMaterialProps);

        loader.load(
            this.modelUrl,
            (description) => {
                const porto = description.scene;
                
                // Apply cement texture to all meshes
                porto.traverse((child) => {
                    if (child.isMesh) {
                        child.material = cementMaterial.clone();
                        child.material.side = THREE.DoubleSide;
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                // Scale and position the model
                if (this.modelScale) {
                    porto.scale.set(this.modelScale.x, this.modelScale.y, this.modelScale.z);
                }
                if (this.modelPosition) {
                    porto.position.set(this.modelPosition.x, this.modelPosition.y, this.modelPosition.z);
                }

                this.object.add(porto);
                this.loaded = true;
            },
        );
    }
}