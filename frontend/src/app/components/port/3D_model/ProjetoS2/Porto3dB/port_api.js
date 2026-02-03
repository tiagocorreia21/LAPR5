/**
 * API REST Client para carregar objetos DINÂMICOS do porto
 * Este módulo carrega dados do JSON gerido pelo backend C#
 * Apenas para: guindastes, camiões vazios, camiões carregados, estradas
 * 
 * Casinhas e containers são geridos localmente (hardcoded)
 */

export default class PortAPI {
    constructor() {
        this.data = null;
        this.isLoaded = false;
    }

    /**
     * Carrega os dados dinâmicos do porto a partir do ficheiro JSON
     * @returns {Promise<Object>} Dados dos objetos dinâmicos
     */
    async loadPortData() {
        try {
            const response = await fetch('./port_data.json');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.data = await response.json();
            this.isLoaded = true;
            
            return this.data;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Retorna veículos
     * @param {String} type - 'truck_empty', 'truck_loaded' ou null para todos
     */
    getVehicles(type = null) {
        this.checkLoaded();
        
        if (type === 'truck_empty') {
            return this.data.vehicles.trucks_empty;
        }
        if (type === 'truck_loaded') {
            return this.data.vehicles.trucks_loaded;
        }
        
        return [
            ...this.data.vehicles.trucks_empty,
            ...this.data.vehicles.trucks_loaded
        ];
    }

    /**
     * Retorna camiões vazios
     */
    getTrucksEmpty() {
        this.checkLoaded();
        return this.data.vehicles.trucks_empty;
    }

    /**
     * Retorna camiões carregados
     */
    getTrucksLoaded() {
        this.checkLoaded();
        return this.data.vehicles.trucks_loaded;
    }

    /**
     * Retorna todos os guindastes
     * @param {Number} dock - Filtrar por dock ou null para todos
     */
    getCranes(dock = null) {
        this.checkLoaded();
        if (dock !== null) {
            return this.data.cranes.filter(c => c.dock === dock);
        }
        return this.data.cranes;
    }

    /**
     * Retorna guindastes sem dock atribuído
     */
    getCranesWithoutDock() {
        this.checkLoaded();
        return this.data.cranes.filter(c => c.dock === null);
    }

    /**
     * Retorna metadados sobre os objetos dinâmicos
     */
    getMetadata() {
        this.checkLoaded();
        return this.data.metadata;
    }

    /**
     * Retorna notificação de visita de navio
     */
    getVesselVisitNotification() {
        this.checkLoaded();
        return this.data.VesselVisitNotification || null;
    }

    /**
     * Retorna docks
     */
    getDocks() {
        this.checkLoaded();
        return this.data.docks || [];
    }

    /**
     * Retorna o nível de segurança do utilizador atual
     * 0 = Utilizador Normal (informação básica apenas)
     * 1 = Utilizador Autorizado (informação completa)
     */
    getUserSecurityLevel() {
        this.checkLoaded();
        return this.data.userSession?.securityLevel ?? 0;
    }

    /**
     * Retorna todos os objetos dinâmicos
     */
    getAllDynamicObjects() {
        this.checkLoaded();
        return {
            vehicles: this.data.vehicles,
            cranes: this.data.cranes,
            docks: this.data.docks
        };
    }

    /**
     * Verifica se os dados foram carregados
     */
    checkLoaded() {
        if (!this.isLoaded) {
            throw new Error('Dados ainda não foram carregados. Chame loadPortData() primeiro.');
        }
    }
}
