import { Component, signal } from '@angular/core';
import {RouterOutlet} from '@angular/router';

// @Component({
//   selector: 'app-root',
//   imports: [RouterModule],
//   template: `
//     <main>
//       <a [routerLink]="['/']">
//         <header class="brand-name">
//           <img class="brand-logo" src="/assets/logo.svg" alt="logo" aria-hidden="true" />
//         </header>
//       </a>
//       <section class="content">
//         <router-outlet></router-outlet>
//       </section>
//     </main>
//   `,
//   styleUrl: './app.scss'
// })

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  // title is a signal used by app.html via {{ title() }}
  title = signal('Autoridade Portuária de Bilbao');
}
