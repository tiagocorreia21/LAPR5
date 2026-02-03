/**
 * Sistema de gestão de música de fundo
 * - Toca músicas em ordem alfabética
 * - Cada música em loop até mudar manualmente
 * - Tecla 'M' muda para a próxima música
 */
export default class MusicManager {
    constructor() {
        // Lista de músicas em ordem alfabética
        this.musicFiles = [
            './Music/aambience_port_sons.mp3',
            './Music/hino-do-fc-porto-fc-porto-anthem.mp3'
        ].sort(); // Garantir ordem alfabética
        
        this.currentIndex = 0;
        this.audio = null;
        this.volume = 0.6; // Volume padrão 30%
        
        this.setupAudio();
    }
    
    setupAudio() {
        this.audio = new Audio(this.musicFiles[this.currentIndex]);
        this.audio.loop = true; // Loop na música atual
        this.audio.volume = this.volume;
        
        // Event listener para erros
        this.audio.addEventListener('error', (e) => {
            console.error('Erro ao carregar música:', e);
        });
        
        // Event listener para quando a música carrega
        this.audio.addEventListener('canplaythrough', () => {
            console.log('Música carregada:', this.musicFiles[this.currentIndex]);
        });
    }
    
    /**
     * Inicia a reprodução da música atual
     */
    play() {
        if (this.audio) {
            this.audio.play().catch(err => {
                console.warn('Reprodução automática bloqueada. Clique na página para ativar.', err);
            });
        }
    }
    
    /**
     * Pausa a música
     */
    pause() {
        if (this.audio) {
            this.audio.pause();
        }
    }
    
    /**
     * Muda para a próxima música (tecla M)
     */
    nextTrack() {
        // Parar música atual
        if (this.audio) {
            this.audio.pause();
            this.audio.currentTime = 0;
        }
        
        // Avançar para próxima música (circular)
        this.currentIndex = (this.currentIndex + 1) % this.musicFiles.length;
        
        // Criar novo audio element com a próxima música
        this.setupAudio();
        
        // Tocar do início
        this.play();
        
        console.log('Mudou para:', this.musicFiles[this.currentIndex]);
        return this.getCurrentTrackName();
    }
    
    /**
     * Define o volume (0.0 a 1.0)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.audio) {
            this.audio.volume = this.volume;
        }
    }
    
    /**
     * Retorna o nome da música atual
     */
    getCurrentTrackName() {
        const fullPath = this.musicFiles[this.currentIndex];
        const fileName = fullPath.split('/').pop();
        return fileName.replace('.mp3', '');
    }
    
    /**
     * Retorna informações da música atual
     */
    getCurrentTrackInfo() {
        return {
            index: this.currentIndex,
            total: this.musicFiles.length,
            name: this.getCurrentTrackName(),
            isPlaying: this.audio && !this.audio.paused
        };
    }
}
