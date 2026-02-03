import { Directive, Input, TemplateRef, ViewContainerRef, OnInit } from '@angular/core';
import { PermissionsService, Resource, Action } from '../services/permissions.service';

/**
 * Directive to conditionally show/hide elements based on permissions
 *
 * Usage:
 * <button *appHasPermission="{ resource: 'users', action: 'create' }">
 *   Create User
 * </button>
 *
 * Or with else template:
 * <div *appHasPermission="{ resource: 'docks', action: 'update' }; else noAccess">
 *   Edit Dock
 * </div>
 * <ng-template #noAccess>
 *   <div>You don't have permission to edit docks</div>
 * </ng-template>
 */
@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective implements OnInit {
  @Input() appHasPermission!: { resource: Resource; action: Action };
  @Input() appHasPermissionElse?: TemplateRef<any>;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private permissionsService: PermissionsService
  ) {}

  ngOnInit() {
    this.updateView();
  }

  private updateView() {
    const hasPermission = this.permissionsService.can(
      this.appHasPermission.resource,
      this.appHasPermission.action
    );

    this.viewContainer.clear();

    if (hasPermission) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else if (this.appHasPermissionElse) {
      this.viewContainer.createEmbeddedView(this.appHasPermissionElse);
    }
  }
}
