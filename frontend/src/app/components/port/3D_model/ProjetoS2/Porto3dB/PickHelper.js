import * as THREE from "three";
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';

/**
 * Sistema de seleção de objetos com o rato
 * Destaca objetos quando o rato passa por cima (hover) e permite seleção (click)
 */
export default class PickHelper {
    constructor(scene, camera, renderer) {
        this.raycaster = new THREE.Raycaster();
        this.hoveredObject = null;
        this.hoveredObjectSavedColor = 0;
        this.selectedObject = null;
        
        // Guardar cores e intensidades ORIGINAIS de todos os meshes (antes de qualquer interação)
        this.originalMeshProperties = new Map(); // { uuid: { color, intensity } }
        
        // Configurar outline pass para contorno amarelo
        this.outlinePass = new OutlinePass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            scene,
            camera
        );
        this.outlinePass.edgeStrength = 3.0;
        this.outlinePass.edgeGlow = 0.5;
        this.outlinePass.edgeThickness = 2.0;
        this.outlinePass.pulsePeriod = 0;
        this.outlinePass.visibleEdgeColor.set('#ffff00'); // Amarelo
        this.outlinePass.hiddenEdgeColor.set('#ffff00');
    }
    
    // Guardar propriedades originais de um objeto (antes de qualquer efeito)
    saveOriginalProperties(object) {
        object.traverse((child) => {
            if (child.isMesh && child.material && child.material.emissive) {
                // Só guardar se ainda não foi guardado
                if (!this.originalMeshProperties.has(child.uuid)) {
                    this.originalMeshProperties.set(child.uuid, {
                        color: child.material.emissive.getHex(),
                        intensity: child.material.emissiveIntensity !== undefined ? 
                                   child.material.emissiveIntensity : 1.0
                    });
                }
            }
        });
    }
    
    // Restaurar propriedades originais de um objeto
    restoreOriginalProperties(object) {
        object.traverse((child) => {
            if (child.isMesh && child.material && child.material.emissive) {
                const original = this.originalMeshProperties.get(child.uuid);
                if (original) {
                    child.material.emissive.setHex(original.color);
                    if (child.material.emissiveIntensity !== undefined) {
                        child.material.emissiveIntensity = original.intensity;
                    }
                }
            }
        });
    }
    
    // Hover: destacar objeto quando o rato passa por cima
    pick(normalizedPosition, scene, camera, time) {
        // Restaurar a cor do objeto hover anterior
        if (this.hoveredObject && this.hoveredObject !== this.selectedObject) {
            this.restoreOriginalProperties(this.hoveredObject);
        }
        
        // Reset hover
        this.hoveredObject = null;
        this.hoveredObjectSavedColor = 0;

        // Lançar um raio através do frustum
        this.raycaster.setFromCamera(normalizedPosition, camera);

        // Obter lista de objetos que o raio intersectou
        const intersectedObjects = this.raycaster.intersectObjects(scene.children, true);

        if (intersectedObjects.length) {
            // Pegar o primeiro objeto (o mais próximo)
            let intersectedObject = intersectedObjects[0].object;
            
            // Subir na hierarquia até encontrar o grupo pai (não o scene)
            while (intersectedObject.parent && intersectedObject.parent.type !== 'Scene') {
                intersectedObject = intersectedObject.parent;
            }
            
            // Verificar se o objeto é selecionável
            if (intersectedObject.userData.selectable === false) {
                return null;
            }
            
            // Não aplicar hover se já está selecionado
            if (intersectedObject === this.selectedObject) {
                return intersectedObject;
            }
            
            // Guardar propriedades originais antes de aplicar hover
            this.saveOriginalProperties(intersectedObject);
            
            this.hoveredObject = intersectedObject;

            // Aplicar highlight hover
            this.hoveredObject.traverse((child) => {
                if (child.isMesh && child.material && child.material.emissive) {
                    // Hover: cor piscante vermelho/amarelo
                    child.material.emissive.setHex(
                        (time * 8) % 2 > 1 ? 0xFFFF00 : 0xFF0000
                    );
                }
            });
            
            return intersectedObject;
        }
        
        return null;
    }
    
    // Seleção: selecionar objeto com clique
    selectObject(normalizedPosition, scene, camera) {
        // Lançar um raio através do frustum
        this.raycaster.setFromCamera(normalizedPosition, camera);

        // Obter lista de objetos que o raio intersectou
        const intersectedObjects = this.raycaster.intersectObjects(scene.children, true);

        if (intersectedObjects.length) {
            // Pegar o primeiro objeto (o mais próximo)
            let intersectedObject = intersectedObjects[0].object;
            
            // Subir na hierarquia até encontrar o grupo pai
            while (intersectedObject.parent && intersectedObject.parent.type !== 'Scene') {
                intersectedObject = intersectedObject.parent;
            }
            
            // Verificar se o objeto é selecionável
            if (intersectedObject.userData.selectable === false) {
                return null;
            }
            
            // Se clicar no mesmo objeto, desselecionar
            if (this.selectedObject === intersectedObject) {
                this.deselectObject();
                return null;
            }
            
            // Guardar propriedades originais ANTES de qualquer efeito
            this.saveOriginalProperties(intersectedObject);
            
            // Desselecionar objeto anterior
            this.deselectObject();
            
            // Restaurar cor original do objeto (caso tenha hover ativo)
            this.restoreOriginalProperties(intersectedObject);
            
            // Selecionar novo objeto
            this.selectedObject = intersectedObject;
            
            // Aplicar outline amarelo
            const objectsToOutline = [];
            this.selectedObject.traverse((child) => {
                if (child.isMesh) {
                    objectsToOutline.push(child);
                }
            });
            this.outlinePass.selectedObjects = objectsToOutline;
            
            // Aplicar efeito de seleção - APENAS aumentar brilho, manter cor original
            this.selectedObject.traverse((child) => {
                if (child.isMesh && child.material && child.material.emissive) {
                    // Aumentar brilho emissivo mantendo a cor original
                    if (child.material.emissiveIntensity !== undefined) {
                        child.material.emissiveIntensity = 2.0;
                    }
                    
                    // NÃO mudar a cor - manter cor original
                }
            });
            
            return intersectedObject;
        }
        
        return null;
    }
    
    // Desselecionar objeto atual
    deselectObject() {
        if (this.selectedObject) {
            // Remover outline
            this.outlinePass.selectedObjects = [];
            
            // Restaurar propriedades originais
            this.restoreOriginalProperties(this.selectedObject);
            
            this.selectedObject = null;
        }
    }
    
    // Obter objeto selecionado atual
    getSelectedObject() {
        return this.selectedObject;
    }
    
    // Obter centro (bounding box) de um objeto
    getObjectCenter(object) {
        const box = new THREE.Box3().setFromObject(object);
        const center = new THREE.Vector3();
        box.getCenter(center);
        return center;
    }
}
