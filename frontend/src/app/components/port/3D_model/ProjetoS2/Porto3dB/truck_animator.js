import * as THREE from "three";

/**
 * Sistema de animação para camiões com waypoints (pontos sequenciais)
 * Agora podes definir manualmente: Camião A vai para X em T1, depois para Y em T2, etc.
 */

export default class TruckAnimator {
    constructor(scene) {
        this.scene = scene;
        this.animatingTrucks = [];
    }

    /**
     * Inicia animação dos camiões baseado no status do vessel
     * @param {string} status - Status do vessel ("Loading", "Unloading", "Waiting", "En Route")
     * @param {Array} trucksEmpty - Array de camiões vazios
     * @param {Array} trucksLoaded - Array de camiões carregados
     */
    startTruckAnimation(status, trucksEmpty, trucksLoaded) {
        // Limpar animações anteriores
        this.animatingTrucks = [];

        // Só ativa animações se o status for Loading ou Unloading
        if (status !== 'Loading' && status !== 'Unloading') {
            return; // Não faz nada se não for Loading ou Unloading
        }

        if (status === 'Unloading') {
            // Controlo individual de cada camião vazio
            const truck1 = trucksEmpty.find(t => t.userData.id === 'truck_empty_1');
            const truck2 = trucksEmpty.find(t => t.userData.id === 'truck_empty_2');
            const truck3 = trucksEmpty.find(t => t.userData.id === 'truck_empty_3');

            // CAMIÃO 1 - Define o caminho completo
            if (truck1) {
                const waypoints1 = [
                    { 
                        position: new THREE.Vector3(30, 12, -30), 
                        rotation: Math.PI ,
                        duration: 3.0 
                    },
                    { 
                        position: new THREE.Vector3(45, 12, -60), 
                        duration: 3.0 
                    },
                    { 
                        position: new THREE.Vector3(45, 12, -230), 
                        duration: 9.0 
                    },
                ];
                this.animatingTrucks.push({
                    truck: truck1,
                    waypoints: waypoints1,
                    currentWaypointIndex: 0,
                    startPosition: truck1.position.clone(),
                    startRotation: truck1.rotation.y, 
                    progress: 0,
                    isAnimating: true
                });
            }

            // CAMIÃO 2 - Define o caminho completo
            if (truck2) {
                const waypoints2 = [
                    { 
                        position: new THREE.Vector3(25, 12, -5), 
                        duration: 2.0 
                    },
                    { 
                        position: new THREE.Vector3(25, 12, -30), 
                        rotation: Math.PI , 
                        duration: 3.0 
                    },
                    { 
                        position: new THREE.Vector3(45, 12, -60), 
                        duration: 3.0 
                    },
                    { 
                        position: new THREE.Vector3(45, 12, -220), 
                        duration: 9.0 
                    },
                    
                ];
                this.animatingTrucks.push({
                    truck: truck2,
                    waypoints: waypoints2,
                    currentWaypointIndex: 0,
                    startPosition: truck2.position.clone(),
                    startRotation: truck2.rotation.y, 
                    progress: 0,
                    isAnimating: true
                });
            }

            // CAMIÃO 3 - Define o caminho completo
            if (truck3) {
                const waypoints3 = [
                    { 
                        position: new THREE.Vector3(20, 12, -5), 
                        duration: 4.0 
                    },
                    { 
                        position: new THREE.Vector3(20, 12, -30), 
                        rotation: Math.PI , 
                        duration: 3.0 
                    },
                    { 
                        position: new THREE.Vector3(45, 12, -60), 
                        duration: 3.0 
                    },
                    { 
                        position: new THREE.Vector3(45, 12, -210), 
                        duration: 9.0 
                    },
                ];
                this.animatingTrucks.push({
                    truck: truck3,
                    waypoints: waypoints3,
                    currentWaypointIndex: 0,
                    startPosition: truck3.position.clone(),
                    startRotation: truck3.rotation.y, 
                    progress: 0,
                    isAnimating: true
                });
            }
        } 
        else if (status === 'Loading') {
            // Controlo individual de cada camião carregado
            const truck17 = trucksLoaded.find(t => t.userData.id === 'truck_loaded_17');
            const truck18 = trucksLoaded.find(t => t.userData.id === 'truck_loaded_18');
            const truck19 = trucksLoaded.find(t => t.userData.id === 'truck_loaded_19');

            // CAMIÃO 17 - Define o caminho completo
            if (truck17) {
                const waypoints17 = [
                    { position: new THREE.Vector3(30, 11, -40), duration: 3.0 },
                    { position: new THREE.Vector3(40, 11, -210), duration: 9.5 },
                ];
                this.animatingTrucks.push({
                    truck: truck17,
                    waypoints: waypoints17,
                    currentWaypointIndex: 0,
                    startPosition: truck17.position.clone(),
                    progress: 0,
                    isAnimating: true
                });
            }

            // CAMIÃO 18 - Define o caminho completo
            if (truck18) {
                const waypoints18 = [
                    { position: new THREE.Vector3(35, 11, -40), duration: 3.0 },
                    { position: new THREE.Vector3(40, 11, -220), duration: 9.0 },

                ];
                this.animatingTrucks.push({
                    truck: truck18,
                    waypoints: waypoints18,
                    currentWaypointIndex: 0,
                    startPosition: truck18.position.clone(),
                    progress: 0,
                    isAnimating: true
                });
            }

            // CAMIÃO 19 - Define o caminho completo
            if (truck19) {
                const waypoints19 = [
                    { position: new THREE.Vector3(40, 11, -230), duration: 12.0 },
                ];
                this.animatingTrucks.push({
                    truck: truck19,
                    waypoints: waypoints19,
                    currentWaypointIndex: 0,
                    startPosition: truck19.position.clone(),
                    progress: 0,
                    isAnimating: true
                });
            }
        }
    }

    update(deltaTime) {
        this.animatingTrucks.forEach(animData => {
            if (!animData.isAnimating) return;

            const currentWaypoint = animData.waypoints[animData.currentWaypointIndex];
            if (!currentWaypoint) {
                animData.isAnimating = false;
                return;
            }

            // Avançar progresso baseado na duração do waypoint atual
            animData.progress += deltaTime / currentWaypoint.duration;

            if (animData.progress >= 1.0) {
                // Chegou ao waypoint atual
                animData.truck.position.copy(currentWaypoint.position);
                
                // Aplicar rotação se definida
                if (currentWaypoint.rotation !== undefined) {
                    animData.truck.rotation.y = currentWaypoint.rotation;
                }
                
                // Avançar para próximo waypoint
                animData.currentWaypointIndex++;
                
                if (animData.currentWaypointIndex >= animData.waypoints.length) {
                    // Terminou todos os waypoints
                    animData.isAnimating = false;
                } else {
                    // Preparar para próximo waypoint
                    animData.startPosition = currentWaypoint.position.clone();
                    animData.startRotation = currentWaypoint.rotation !== undefined ? currentWaypoint.rotation : animData.truck.rotation.y;
                    animData.progress = 0;
                }
            } else {
                // Interpolar entre posição inicial e waypoint atual
                const t = animData.progress;
                const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

                animData.truck.position.lerpVectors(
                    animData.startPosition,
                    currentWaypoint.position,
                    eased
                );

                // Interpolar rotação se definida
                if (currentWaypoint.rotation !== undefined && animData.startRotation !== undefined) {
                    animData.truck.rotation.y = animData.startRotation + (currentWaypoint.rotation - animData.startRotation) * eased;
                }
            }
        });
    }

    easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }
}
