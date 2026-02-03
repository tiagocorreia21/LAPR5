import { AfterViewInit, Component, ElementRef, Input, ViewChild, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-cube',
  standalone: true,
  imports: [],
  templateUrl: './cube.html',
  styleUrls: ['./cube.scss'],
})
export class Cube implements AfterViewInit {

  //* Cube Properties
  @ViewChild('myCanvas') private canvasRef!: ElementRef;

  //* Stage Properties
  @Input() public rotationSpeedX: number = 0.05;
  @Input() public rotationSpeedY: number = 0.01;
  @Input() public size: number = 200;
  @Input() public texture: string = '/src/app/components/cube/DEI_logo.gif';

  //* Propriedades da cena / câmara
  @Input() public cameraZ: number = 10;
  @Input() public fieldOfView: number = 30;
  @Input('nearClipping') public nearClippingPane: number = 1;
  @Input('farClipping') public farClippingPane: number = 1000;

  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  // Helper: aceder ao canvas HTML
  private get canvas(): HTMLCanvasElement {
    return this.canvasRef.nativeElement;
  }

  // Three.JS objects / defaults
  private loader?: THREE.TextureLoader;
  private geometry?: THREE.BoxGeometry;
  private material?: THREE.MeshBasicMaterial;
  private cube?: THREE.Mesh;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;

  // Devolve a razão de aspecto do canvas
  private getAspectRatio(): number {
    return this.canvas.clientWidth / this.canvas.clientHeight;
  }

  /**
   * Cria a cena, a câmara e o renderer, e adiciona o cubo.
   */
  private createScene(): void {
    if (!this.isBrowser) return;

    // Initialize Three.js objects
    this.loader = new THREE.TextureLoader();
    this.geometry = new THREE.BoxGeometry(1, 1, 1);
    this.material = new THREE.MeshBasicMaterial({
      map: this.loader.load(this.texture)
    });
    this.cube = new THREE.Mesh(this.geometry, this.material);

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0000ff);
    this.scene.add(this.cube);

    // Camera
    const aspectRatio = this.getAspectRatio();
    this.camera = new THREE.PerspectiveCamera(
      this.fieldOfView,
      aspectRatio,
      this.nearClippingPane,
      this.farClippingPane
    );
    this.camera.position.z = this.cameraZ;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas });
    this.renderer.setPixelRatio(devicePixelRatio);
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
  }

  private animateCube(): void {
    if (!this.cube) return;
    this.cube.rotation.x += this.rotationSpeedX;
    this.cube.rotation.y += this.rotationSpeedY;
  }

  /**
   * Render loop da cena.
   */
  private render(): void {
    if (!this.isBrowser || !this.renderer || !this.scene || !this.camera) return;
    requestAnimationFrame(() => this.render());
    this.animateCube();
    this.renderer.render(this.scene, this.camera);
  }

  // Lifecycle hook — após a view estar pronta
  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.createScene();
    this.render();
  }
}


