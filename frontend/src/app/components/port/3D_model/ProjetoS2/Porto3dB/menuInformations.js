import * as THREE from "three";

/**
 * Classe para gerenciar o painel de informações de objetos selecionados
 */
export default class MenuInformations {
    constructor(pickHelper) {
        this.pickHelper = pickHelper;
        this.isVisible = false;
        this.userSecurityLevel = 0; // 0 = Normal, 1 = Autorizado
        
        // Elementos do DOM
        this.panel = document.getElementById('objectInfoPanel');
        this.title = document.getElementById('objectInfoTitle');
        this.content = document.getElementById('objectInfoContent');
        this.closeBtn = document.getElementById('closeInfoPanel');
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    /**
     * Define o nível de segurança do utilizador
     * @param {number} level - 0 para Normal, 1 para Autorizado
     */
    setUserSecurityLevel(level) {
        this.userSecurityLevel = level;
    }
    
    /**
     * Extrai a cor do nome da textura (ex: "ContainerVerde" -> "Verde")
     * @param {Object} object - Objeto Three.js
     * @returns {string} - Nome da cor ou 'N/A'
     */
    extractColorFromTexture(object) {
        let textureUrl = null;
        
        // Tentar obter a textura URL do userData ou do material
        if (object.userData.textureUrl) {
            textureUrl = object.userData.textureUrl;
        } else {
            // Procurar na hierarquia do objeto
            object.traverse((child) => {
                if (child.isMesh && child.material && child.material.map && child.material.map.image) {
                    if (child.material.map.image.src) {
                        textureUrl = child.material.map.image.src;
                    }
                }
            });
        }
        
        if (!textureUrl) return 'N/A';
        
        // Extrair nome do arquivo da URL
        const fileName = textureUrl.split('/').pop().split('\\').pop();
        
        // Procurar por "Container" seguido da cor
        const match = fileName.match(/Container([A-Za-záéíóúÁÉÍÓÚãõÃÕçÇ]+)/i);
        
        if (match && match[1]) {
            // Remover extensão de arquivo se houver
            let color = match[1].replace(/\.(png|jpg|jpeg)$/i, '').trim();
            // Capitalizar primeira letra
            return color.charAt(0).toUpperCase() + color.slice(1);
        }
        
        return 'N/A';
    }
    
    setupEventListeners() {
        // Botão de fechar
        this.closeBtn.addEventListener('click', () => {
            this.hide();
        });
        
        // Tecla 'i' para toggle
        window.addEventListener('keydown', (event) => {
            if (event.key === 'i' || event.key === 'I') {
                this.toggle();
            }
            
            // ESC para fechar
            if (event.key === 'Escape') {
                this.hide();
            }
        });
    }
    
    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }
    
    show() {
        const selectedObj = this.pickHelper.getSelectedObject();
        if (!selectedObj) return;
        
        this.updateContent(selectedObj);
        this.panel.classList.add('visible');
        this.isVisible = true;
    }
    
    hide() {
        this.panel.classList.remove('visible');
        this.isVisible = false;
    }
    
    updateContent(object) {
        // Obter informações do userData
        const objectType = object.userData.type || 'Desconhecido';
        const objectName = object.name || 'Sem nome';
        const objectCategory = object.userData.category || null;
        
        // Atualizar título
        this.title.textContent = `Informações: ${objectName}`;
        
        // Renderizar menu específico baseado no tipo/categoria
        if (objectType === 'Dock' || objectCategory === 'dock') {
            this.renderDockMenu(object);
        } else if (objectCategory === 'vessel') {
            this.renderVesselMenu(object);
        } else if (objectCategory === 'vehicle') {
            this.renderVehicleMenu(object);
        } else if (objectCategory === 'crane') {
            this.renderCraneMenu(object);
        } else if (objectName.includes('Casinha') || objectName.includes('casinha') ||
                   objectName.includes('Casa')) {
            this.renderCasinhaMenu(object);
        } else if (objectName.includes('Container') || objectName.includes('container') ||
                   (object.userData.textureUrl && object.userData.textureUrl.includes('Container'))) {
            this.renderContainerMenu(object);
        } else {
            this.renderGenericMenu(object);
        }
    }
    
    // Menu para Docks
    renderDockMenu(object) {
        const center = this.pickHelper.getObjectCenter(object);
        const box = new THREE.Box3().setFromObject(object);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        const dockId = object.userData.id || 'N/A';
        const dockName = object.userData.name || object.name || 'N/A';
        const numberOfCranes = object.userData.numberOfCranes || 0;
        
        // Informação básica (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">Dock</span>
            </div>
            <div class="info-row">
                <span class="info-label">Nome:</span>
                <span class="info-value">${dockName}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição X:</span>
                <span class="info-value">${center.x.toFixed(2)}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição Z:</span>
                <span class="info-value">${center.z.toFixed(2)}</span>
            </div>
        `;
        
        // Informação restrita (apenas para userSecurityLevel >= 1)
        if (this.userSecurityLevel >= 1) {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="info-row">
                    <span class="info-label">ID:</span>
                    <span class="info-value">${dockId}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Nº de Guindastes:</span>
                    <span class="info-value">${numberOfCranes}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Comprimento:</span>
                    <span class="info-value">${size.x.toFixed(2)} m</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Largura:</span>
                    <span class="info-value">${size.z.toFixed(2)} m</span>
                </div>
            `;
        } else {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="restricted-notice">
                    <small>🔒 Informações restritas disponíveis apenas para utilizadores autorizados</small>
                </div>
            `;
        }
        
        this.content.innerHTML = htmlContent;
    }
    
    // Menu para Vessels (Navios)
    renderVesselMenu(object) {
        const vesselName = object.userData.name || object.name || 'N/A';
        const dock = object.userData.dock || 'N/A';
        const status = object.userData.status || 'N/A';
        const eta = object.userData.eta || 'N/A';
        const etd = object.userData.etd || 'N/A';
        const operation = object.userData.operation || 'N/A';
        
        // Formatar ETA e ETD se forem datas ISO
        const formatDateTime = (isoString) => {
            if (!isoString || isoString === 'N/A') return 'N/A';
            try {
                const date = new Date(isoString);
                return date.toLocaleString('pt-PT', { 
                    day: '2-digit', 
                    month: '2-digit', 
                    year: 'numeric',
                    hour: '2-digit', 
                    minute: '2-digit' 
                });
            } catch {
                return isoString;
            }
        };
        
        // Informação pública (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">Navio</span>
            </div>
            <div class="info-row">
                <span class="info-label">Nome:</span>
                <span class="info-value">${vesselName}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Cais de Destino:</span>
                <span class="info-value">${dock}</span>
            </div>
        `;
        
        // Informação restrita (apenas para userSecurityLevel >= 1)
        if (this.userSecurityLevel >= 1) {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="info-row">
                    <span class="info-label">Status:</span>
                    <span class="info-value">${status}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">ETA:</span>
                    <span class="info-value">${formatDateTime(eta)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">ETD:</span>
                    <span class="info-value">${formatDateTime(etd)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Operação:</span>
                    <span class="info-value">${operation}</span>
                </div>
            `;
        } else {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="restricted-notice">
                    <small>🔒 Informações restritas disponíveis apenas para autoridades portuárias</small>
                </div>
            `;
        }
        
        this.content.innerHTML = htmlContent;
    }
    
    // Menu para Veículos (Trucks)
    renderVehicleMenu(object) {
        const center = this.pickHelper.getObjectCenter(object);
        const vehicleType = object.userData.type || 'N/A';
        const vehicleId = object.userData.id || 'N/A';
        const color = this.extractColorFromTexture(object);
        
        const isLoaded = vehicleType.includes('loaded');
        const status = isLoaded ? 'Carregado' : 'Vazio';
        
        // Informação básica (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">Camião</span>
            </div>
            <div class="info-row">
                <span class="info-label">Cor:</span>
                <span class="info-value">${color}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição X:</span>
                <span class="info-value">${center.x.toFixed(2)}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição Z:</span>
                <span class="info-value">${center.z.toFixed(2)}</span>
            </div>
        `;
        
        // Informação restrita (apenas para userSecurityLevel >= 1)
        if (this.userSecurityLevel >= 1) {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="info-row">
                    <span class="info-label">Nome:</span>
                    <span class="info-value">${object.name || 'N/A'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">ID:</span>
                    <span class="info-value">${vehicleId}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Estado:</span>
                    <span class="info-value">${status}</span>
                </div>
            `;
        } else {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="restricted-notice">
                    <small>🔒 Informações restritas disponíveis apenas para operadores autorizados</small>
                </div>
            `;
        }
        
        this.content.innerHTML = htmlContent;
    }
    
    // Menu para Guindastes
    renderCraneMenu(object) {
        const center = this.pickHelper.getObjectCenter(object);
        const craneId = object.userData.id || 'N/A';
        const craneType = object.userData.type || 'N/A';
        
        // Informação básica (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">Guindaste</span>
            </div>
            <div class="info-row">
                <span class="info-label">Nome:</span>
                <span class="info-value">${object.name || 'N/A'}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição X:</span>
                <span class="info-value">${center.x.toFixed(2)}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição Z:</span>
                <span class="info-value">${center.z.toFixed(2)}</span>
            </div>
        `;
        
        // Informação restrita (apenas para userSecurityLevel >= 1)
        if (this.userSecurityLevel >= 1) {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="info-row">
                    <span class="info-label">ID:</span>
                    <span class="info-value">${craneId}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Subtipo:</span>
                    <span class="info-value">${craneType}</span>
                </div>
            `;
        } else {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="restricted-notice">
                    <small>🔒 Informações restritas disponíveis apenas para autoridades portuárias</small>
                </div>
            `;
        }
        
        this.content.innerHTML = htmlContent;
    }
    
    // Menu para Casinhas
    renderCasinhaMenu(object) {
        const center = this.pickHelper.getObjectCenter(object);
        const box = new THREE.Box3().setFromObject(object);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        let meshCount = 0;
        object.traverse((child) => {
            if (child.isMesh) meshCount++;
        });
        
        // Informação básica (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">Edifício</span>
            </div>
            <div class="info-row">
                <span class="info-label">Nome:</span>
                <span class="info-value">${object.name}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição X:</span>
                <span class="info-value">${center.x.toFixed(2)}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição Z:</span>
                <span class="info-value">${center.z.toFixed(2)}</span>
            </div>
        `;
        
        // Informação restrita (apenas para userSecurityLevel >= 1)
        if (this.userSecurityLevel >= 1) {
            htmlContent += `
                <div class="info-row">
                    <span class="info-label">Largura:</span>
                    <span class="info-value">${size.x.toFixed(2)} m</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Altura:</span>
                    <span class="info-value">${(size.y.toFixed(2) * 6)} m</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Comprimento:</span>
                    <span class="info-value">${size.z.toFixed(2)} m</span>
                </div>
            `;
        } else {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="restricted-notice">
                    <small>🔒 Informações restritas disponíveis apenas para autoridades portuárias</small>
                </div>
            `;
        }
        
        this.content.innerHTML = htmlContent;
    }
    
    // Menu para Containers
    renderContainerMenu(object) {
        const center = this.pickHelper.getObjectCenter(object);
        const box = new THREE.Box3().setFromObject(object);
        const size = new THREE.Vector3();
        box.getSize(size);
        const color = this.extractColorFromTexture(object);
        
        // Informação básica (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">Container</span>
            </div>
            <div class="info-row">
                <span class="info-label">Cor:</span>
                <span class="info-value">${color}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição X:</span>
                <span class="info-value">${center.x.toFixed(2)}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição Z:</span>
                <span class="info-value">${center.z.toFixed(2)}</span>
            </div>
            </div>
        `;
        
        this.content.innerHTML = htmlContent;
    }
    
    // Menu genérico para objetos não categorizados
    renderGenericMenu(object) {
        const center = this.pickHelper.getObjectCenter(object);
        const box = new THREE.Box3().setFromObject(object);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        let meshCount = 0;
        object.traverse((child) => {
            if (child.isMesh) meshCount++;
        });
        
        const objectType = object.userData.type || 'Desconhecido';
        const objectName = object.name || 'Sem nome';
        
        // Informação básica (sempre visível)
        let htmlContent = `
            <div class="info-row">
                <span class="info-label">Tipo:</span>
                <span class="info-value">${objectType}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Nome:</span>
                <span class="info-value">${objectName}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição X:</span>
                <span class="info-value">${center.x.toFixed(2)}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Posição Z:</span>
                <span class="info-value">${center.z.toFixed(2)}</span>
            </div>
        `;
        
        // Informação restrita (apenas para userSecurityLevel >= 1)
        if (this.userSecurityLevel >= 1) {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="info-row">
                    <span class="info-label">Posição Y:</span>
                    <span class="info-value">${center.y.toFixed(2)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Largura:</span>
                    <span class="info-value">${size.x.toFixed(2)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Altura:</span>
                    <span class="info-value">${size.y.toFixed(2)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Profundidade:</span>
                    <span class="info-value">${size.z.toFixed(2)}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Nº de Meshes:</span>
                    <span class="info-value">${meshCount}</span>
                </div>
            `;
        } else {
            htmlContent += `
                <div class="info-separator"></div>
                <div class="restricted-notice">
                    <small>🔒 Informações detalhadas disponíveis apenas para utilizadores autorizados</small>
                </div>
            `;
        }
        
        this.content.innerHTML = htmlContent;
    }
}


