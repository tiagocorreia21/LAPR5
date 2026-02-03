import { RouteReuseStrategy, ActivatedRouteSnapshot, DetachedRouteHandle } from '@angular/router';
import { Injectable } from '@angular/core';

/**
 * Custom Route Reuse Strategy that prevents route caching.
 * This ensures that components are always reinitialized when navigating,
 * which triggers ngOnInit and loads fresh data.
 */
@Injectable()
export class NoReuseRouteStrategy implements RouteReuseStrategy {

  shouldDetach(route: ActivatedRouteSnapshot): boolean {
    // Never detach/cache routes
    return false;
  }

  store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    // Don't store anything
  }

  shouldAttach(route: ActivatedRouteSnapshot): boolean {
    // Never reattach cached routes
    return false;
  }

  retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    // Never retrieve cached routes
    return null;
  }

  shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
    // ALWAYS return false to force component recreation
    // This ensures ngOnInit runs on every navigation
    return false;
  }
}

