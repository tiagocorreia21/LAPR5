import * as THREE from "three";

/**
 * Sistema de gestão de iluminação com 3 modos:
 * - Ambiente: Luz ambiente + direcional (padrão)
 * - Sol: Luz solar com sombras fortes
 * - Foco: Spotlight que segue câmara e ilumina objeto selecionado
 */
export default class LightingManager {
    constructor(scene, camera, pickHelper) {
        this.scene = scene;
        this.camera = camera;
        this.pickHelper = pickHelper;
        this.currentMode = 'ambient'; // 'ambient', 'sun', 'focus'
        
        this.setupLights();
        
        // Iniciar com modo ambiente
        this.setMode('ambient');
    }
    
    setupLights() {
        // === LUZ AMBIENTE ===
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        
        this.directionalLight = new THREE.DirectionalLight(0xffffff, 5);
        this.directionalLight.position.set(10, 20, 10);
        this.directionalLight.castShadow = true;
        
        // === LUZ SOL ===
        this.sunLight = new THREE.DirectionalLight(0xfff4e6, 5);
        this.sunLight.position.set(100, 200, 50);
        this.sunLight.castShadow = true;
        
        // Configurar sombras do sol
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 800;
        this.sunLight.shadow.camera.left = -300;
        this.sunLight.shadow.camera.right = 300;
        this.sunLight.shadow.camera.top = 300;
        this.sunLight.shadow.camera.bottom = -300;
        this.sunLight.shadow.bias = -0.0001;
        
        this.sunAmbient = new THREE.AmbientLight(0xffffff, 0.3);
        
        // === LUZ FOCO (Spotlight) ===
        this.spotLight = new THREE.SpotLight(0xffffff, 4000); // Aumentar intensidade
        this.spotLight.angle = Math.PI / 6; // Ângulo maior para iluminar mais área
        this.spotLight.penumbra = 0.4;
        this.spotLight.decay = 1.5; // Menos decay para alcançar mais longe
        this.spotLight.distance = 800;
        this.spotLight.castShadow = true;
        this.spotLight.shadow.mapSize.width = 1024;
        this.spotLight.shadow.mapSize.height = 1024;
        
        // Luz ambiente fraca para modo Foco (evitar escuridão total)
        this.focusAmbient = new THREE.AmbientLight(0xffffff, 0.2);
    }
    
    /**
     * Define o modo de iluminação
     * @param {string} mode - 'ambient', 'sun', ou 'focus'
     */
    setMode(mode) {
        // Remover todas as luzes
        this.removeAllLights();
        
        this.currentMode = mode;
        
        switch(mode) {
            case 'ambient':
                this.scene.add(this.ambientLight);
                this.scene.add(this.directionalLight);
                break;
                
            case 'sun':
                this.scene.add(this.sunLight);
                this.scene.add(this.sunAmbient);
                break;
                
            case 'focus':
                this.scene.add(this.spotLight);
                this.scene.add(this.spotLight.target);
                this.scene.add(this.focusAmbient); // Adicionar luz ambiente fraca
                break;
        }
    }
    
    /**
     * Alterna entre os 3 modos: Ambiente -> Sol -> Foco -> Ambiente...
     */
    toggle() {
        if (this.currentMode === 'ambient') {
            this.setMode('sun');
            return 'Sol';
        } else if (this.currentMode === 'sun') {
            this.setMode('focus');
            return 'Foco';
        } else { // focus
            this.setMode('ambient');
            return 'Ambiente';
        }
    }
    
    /**
     * Ativa modo Foco para objeto selecionado (quando há seleção)
     * @param {THREE.Object3D} targetObject - Objeto a iluminar
     */
    activateFocus(targetObject) {
        // Sempre mudar para modo foco quando seleciona
        this.setMode('focus');
        
        // Atualizar target do spotlight para o objeto selecionado
        const center = this.pickHelper.getObjectCenter(targetObject);
        this.spotLight.target.position.copy(center);
        
        return 'Foco';
    }
    
    /**
     * Desativa modo Foco - não faz nada agora, modo Foco é normal
     */
    deactivateFocus() {
        // Não fazer nada - modo foco é um modo normal agora
        return this.getCurrentMode();
    }
    
    /**
     * Atualiza posição do spotlight no modo Foco
     * Deve ser chamado no loop de animação
     */
    update() {
        if (this.currentMode !== 'focus') return;
        
        // Posicionar spotlight atrás da câmara (como lanterna)
        const cameraDirection = new THREE.Vector3();
        this.camera.getWorldDirection(cameraDirection);
        
        // Spotlight fica 5 unidades atrás da câmara
        this.spotLight.position.copy(this.camera.position)
            .sub(cameraDirection.multiplyScalar(5));
        
        // Target continua a apontar para o objeto selecionado
        const selectedObj = this.pickHelper.getSelectedObject();
        if (selectedObj) {
            const center = this.pickHelper.getObjectCenter(selectedObj);
            this.spotLight.target.position.copy(center);
        }
    }
    
    /**
     * Remove todas as luzes da cena
     */
    removeAllLights() {
        this.scene.remove(this.ambientLight);
        this.scene.remove(this.directionalLight);
        this.scene.remove(this.sunLight);
        this.scene.remove(this.sunAmbient);
        this.scene.remove(this.spotLight);
        this.scene.remove(this.spotLight.target);
        this.scene.remove(this.focusAmbient);
    }
    
    /**
     * Retorna o modo atual
     */
    getCurrentMode() {
        return this.currentMode;
    }
}
