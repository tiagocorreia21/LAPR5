// import { Component } from '@angular/core';
//
// @Component({
//   selector: 'app-navbar',
//   imports: [],
//   templateUrl: './navbar.html',
//   styleUrl: './navbar.scss',
// })
// export class Navbar {
//
// }

import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';

interface NavItem {
  label: string;
  path: string;
  icon: string; // CSS class for an icon (font awesome or custom)
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class Navbar {
  // navigation items
  navItems: NavItem[] = [
    {label: 'Dashboard', path: '/dashboard', icon: 'fa fa-home'},
    {label: 'Vessel Notifications', path: '/vessel-notifications', icon: 'fa fa-ship'},
    {label: 'Docks', path: '/docks', icon: 'fa fa-anchor'},
    {label: 'Staff', path: '/staff', icon: 'fa fa-users'}
  ];
}
