// import { Component } from '@angular/core';
//
// @Component({
//   selector: 'app-item-card',
//   imports: [],
//   templateUrl: './item-card.html',
//   styleUrl: './item-card.scss',
// })
// export class ItemCard {
//
// }

import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-item-card',
  standalone: true,
  templateUrl: './item-card.html',
  styleUrls: ['./item-card.scss']
})
export class ItemCard {
  @Input() title: string = '';
  @Input() value: string | number = '';
  @Input() icon: string = '';
  @Input() description: string = '';
}
