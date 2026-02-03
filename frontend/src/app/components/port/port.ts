import { Component, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-port',
  standalone: true,
  imports: [],
  templateUrl: './port.html',
  styleUrl: './port.scss',
})
export class Port implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('port3dContainer', { static: false }) containerRef!: ElementRef;
  private iframe: HTMLIFrameElement | null = null;

  ngOnInit(): void {
    console.log('🚢 Port 3D Component initialized');
  }

  ngAfterViewInit(): void {
    console.log('🚢 Port 3D AfterViewInit - Loading 3D scene...');
    setTimeout(() => this.load3DScene(), 100);
  }

  ngOnDestroy(): void {
    if (this.iframe) {
      this.iframe.remove();
      console.log('🚢 Port 3D iframe removed');
    }
  }

  private load3DScene(): void {
    try {
      if (!this.containerRef) {
        console.error('❌ Container reference not found!');
        return;
      }

      const container = this.containerRef.nativeElement;
      console.log('📦 Container element:', container);

      // Create iframe to load the 3D scene
      this.iframe = document.createElement('iframe');
      this.iframe.src = '3d-port/Porto.html';
      this.iframe.style.width = '100%';
      this.iframe.style.height = '100%';
      this.iframe.style.border = 'none';
      this.iframe.style.display = 'block';
      this.iframe.style.minHeight = '600px';

      // Add error handler
      this.iframe.onerror = (error) => {
        console.error('❌ Error loading 3D iframe:', error);
      };

      // Add load handler
      this.iframe.onload = () => {
        console.log('✅ 3D scene iframe loaded successfully');
      };

      container.appendChild(this.iframe);
      console.log('✅ Iframe appended to container. Source:', this.iframe.src);
    } catch (error) {
      console.error('❌ Error in load3DScene:', error);
    }
  }
}
