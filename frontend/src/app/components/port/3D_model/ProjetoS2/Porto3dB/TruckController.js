import * as THREE from "three";

/**
 * Sistema de controle manual de trucks
 * - C para entrar/sair do modo condução
 * - W/S = avançar/recuar
 * - A/D = virar esquerda/direita
 * - SPACE = acelerar
 */
export default class TruckController {
    constructor(camera, controls) {
        this.camera = camera;
        this.orbitControls = controls;
        this.isControlling = false;
        this.selectedTruck = null;
        
        // Velocidades
        this.speed = 0;
        this.maxSpeed = 20.0;
        this.acceleration = 3.0;
        this.deceleration = 1.5;
        this.turnSpeed = 0.03;
        
        // Teclas pressionadas
        this.keys = {
            w: false,
            s: false,
            a: false,
            d: false,
            space: false
        };
        
        // Posição da câmera em relação ao truck (atrás e acima)
        this.cameraOffset = new THREE.Vector3(0, 15, -25);
        
        this.setupKeyboardListeners();
    }
    
    setupKeyboardListeners() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            // Não capturar teclas C e R (são usadas para outras funções)
            if (key === 'c' || key === 'r') return;
            
            if (key === 'w') this.keys.w = true;
            if (key === 's') this.keys.s = true;
            if (key === 'a') this.keys.a = true;
            if (key === 'd') this.keys.d = true;
            if (key === ' ') {
                this.keys.space = true;
                e.preventDefault(); // Evitar scroll da página
            }
        });
        
        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key === 'w') this.keys.w = false;
            if (key === 's') this.keys.s = false;
            if (key === 'a') this.keys.a = false;
            if (key === 'd') this.keys.d = false;
            if (key === ' ') this.keys.space = false;
        });
    }
    
    /**
     * Ativa modo de condução para o truck selecionado
     */
    startControlling(truck) {
        if (!truck) return false;
        
        this.isControlling = true;
        this.selectedTruck = truck;
        this.speed = 0;
        
        // Desabilitar OrbitControls
        this.orbitControls.enabled = false;
        
        console.log('🚛 Modo condução ativado! WASD para controlar, SPACE para acelerar');
        return true;
    }
    
    /**
     * Desativa modo de condução
     */
    stopControlling() {
        if (!this.isControlling) return false;
        
        this.isControlling = false;
        this.selectedTruck = null;
        this.speed = 0;
        
        // Reabilitar OrbitControls
        this.orbitControls.enabled = true;
        
        console.log('🚛 Modo condução desativado');
        return true;
    }
    
    /**
     * Atualiza controle do truck (chamado no loop de animação)
     */
    update(deltaTime) {
        if (!this.isControlling || !this.selectedTruck) return;
        
        // Acelerar/desacelerar
        if (this.keys.space) {
            // SPACE acelera
            this.speed += this.acceleration * deltaTime;
            this.speed = Math.min(this.speed, this.maxSpeed);
        } else {
            // Desacelerar gradualmente quando não acelera
            if (this.speed > 0) {
                this.speed -= this.deceleration * deltaTime;
                this.speed = Math.max(this.speed, 0);
            } else if (this.speed < 0) {
                this.speed += this.deceleration * deltaTime;
                this.speed = Math.min(this.speed, 0);
            }
        }
        
        // Direção de movimento
        if (this.keys.w) {
            // W = avançar na direção que o truck está virado
            const direction = new THREE.Vector3(0, 0, 1);
            direction.applyQuaternion(this.selectedTruck.quaternion);
            this.selectedTruck.position.addScaledVector(direction, this.speed * deltaTime);
        }
        
        if (this.keys.s) {
            // S = recuar
            const direction = new THREE.Vector3(0, 0, 1);
            direction.applyQuaternion(this.selectedTruck.quaternion);
            this.selectedTruck.position.addScaledVector(direction, -this.speed * deltaTime * 0.5); // Recuar mais devagar
        }
        
        // Rotação (apenas se estiver em movimento)
        if (this.speed > 0.1 || this.keys.w || this.keys.s) {
            if (this.keys.a) {
                // A = virar esquerda
                this.selectedTruck.rotation.y += this.turnSpeed;
            }
            
            if (this.keys.d) {
                // D = virar direita
                this.selectedTruck.rotation.y -= this.turnSpeed;
            }
        }
        
        // Atualizar posição da câmera para seguir o truck
        this.updateCamera();
    }
    
    /**
     * Atualiza câmera para seguir o truck (visão terceira pessoa)
     */
    updateCamera() {
        if (!this.selectedTruck) return;
        
        // Calcular posição da câmera atrás do truck
        const offset = this.cameraOffset.clone();
        offset.applyQuaternion(this.selectedTruck.quaternion);
        
        const targetPosition = new THREE.Vector3();
        targetPosition.copy(this.selectedTruck.position).add(offset);
        
        // Posicionar câmera diretamente (sem lerp para seguir imediatamente)
        this.camera.position.copy(targetPosition);
        
        // Atualizar target do OrbitControls para seguir o truck
        const lookAtPosition = this.selectedTruck.position.clone();
        lookAtPosition.y += 5; // Olhar um pouco acima do centro do truck
        this.orbitControls.target.copy(lookAtPosition);
        this.orbitControls.update();
        
        // Câmera olha para o truck
        this.camera.lookAt(lookAtPosition);
    }
    
    /**
     * Verifica se está em modo de condução
     */
    isActive() {
        return this.isControlling;
    }
}
