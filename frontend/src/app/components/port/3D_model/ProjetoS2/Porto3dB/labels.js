import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

/**
 * Sistema de etiquetas 3D que ficam sempre viradas para a câmera
 * Usa CSS2DRenderer para renderizar HTML sobre a cena 3D
 */

export default class LabelManager {
    constructor() {
        this.labels = [];
    }

    /**
     * Cria uma etiqueta HTML que fica sempre virada para a câmera
     * @param {String} text - Texto da etiqueta
     * @param {Object} style - Estilos CSS personalizados (opcional)
     * @returns {CSS2DObject} - Objeto de etiqueta para adicionar à cena
     */
    createLabel(text, style = {}) {
        const labelDiv = document.createElement('div');
        labelDiv.className = 'port-label';
        labelDiv.textContent = text;
        
        // Estilos padrão
        const defaultStyle = {
            padding: '8px 12px',
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif',
            fontWeight: 'bold',
            borderRadius: '5px',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            pointerEvents: 'none',
            userSelect: 'none',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
            textAlign: 'center'
        };

        // Aplicar estilos (merge com personalizados)
        Object.assign(labelDiv.style, defaultStyle, style);

        const label = new CSS2DObject(labelDiv);
        this.labels.push(label);
        
        return label;
    }

    /**
     * Cria etiqueta de zona (título grande)
     */
    createZoneLabel(zoneName) {
        return this.createLabel(zoneName, {
            fontSize: '18px',
            padding: '10px 16px',
            background: 'rgba(0, 100, 200, 0.8)',
            border: '2px solid rgba(255, 255, 255, 0.5)',
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
        });
    }

    /**
     * Cria etiqueta de dock (identificação de cais)
     */
    createDockLabel(dockName) {
        return this.createLabel(dockName, {
            fontSize: '16px',
            padding: '8px 14px',
            background: 'rgba(200, 100, 0, 0.8)',
            border: '2px solid rgba(255, 200, 0, 0.6)'
        });
    }

    /**
     * Cria etiqueta de informação (pequena)
     */
    createInfoLabel(info) {
        return this.createLabel(info, {
            fontSize: '12px',
            padding: '6px 10px',
            background: 'rgba(50, 50, 50, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.3)'
        });
    }
}
