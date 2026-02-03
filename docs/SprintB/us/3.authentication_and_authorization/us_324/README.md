# US 3.2.4 – Restricting Access to Features Based on Role

> As a System User, I want the system to restrict access to actions and features based on my role, so that I cannot perform unauthorized operations.

## 1. Goal

This user story describes the role-based access control (RBAC) mechanism across backend and frontend:

- The backend must enforce role-based access on REST endpoints.
- The frontend must verify authorization before rendering protected pages and actions.
- Unauthorized operations must be blocked and clearly communicated.

---

## 2. Backend RBAC

### 2.1 Role Information

- User roles are included in JWTs issued by Auth0, in a custom claim, for example:
    - `https://schemas.portmanagement.com/roles`: `["Administrator"]`
- The .NET API configures `RoleClaimType` to read from this claim, enabling native role checks through `[Authorize]`.

### 2.2 Endpoint Protection

Controllers and actions are decorated with `[Authorize]` and role-specific attributes, for example:

```csharp
[ApiController]
[Route("api/system-users")]
[Authorize] // requires authentication
public class SystemUsersController : ControllerBase
{
    [HttpPost]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> CreateUser(CreateUserRequestDTO dto)
    {
        // Only users with Administrator role can reach this code
    }
}
```

This ensures:

- Requests must carry a valid JWT.
- Only users with the required role(s) can call specific operations.

### 2.3 HTTP Status Codes & Behaviour

- **Missing or invalid token:**
    - Handled by JWT middleware.
    - Returns `401 Unauthorized`.

- **Valid token but insufficient role:**
    - Authorization filter returns `403 Forbidden`.

Application code can still return business-level errors (400, 404 etc.), but cannot bypass the underlying RBAC enforcement.

### 2.4 Logging & Observability

- Authentication/authorization failures are integrated with ASP.NET Core logging.
- Additional middleware can be added to explicitly record unauthorized attempts as audit events:
    - User ID, roles, endpoint, HTTP method, timestamp, and reason for denial.

---

## 3. Frontend RBAC

### 3.1 Route Guards

Protected routes are defined with a combination of guards:

- **`authGuardFn`**  
  Ensures the user is authenticated (redirects to Auth0 login if not).

- **`roleGuardFn([...])`**  
  Ensures the user has at least one of the allowed roles for the route.

Example:

```typescript
{
  path: 'admin',
  canActivate: [authGuardFn, roleGuardFn(['Administrator'])],
  loadComponent: () => import('./pages/admin/admin-dashboard')
}
```

`roleGuardFn`:

- Reads roles from the Auth0 user object (custom claim).
- Compares them against the array of allowed roles passed in route configuration.
- If the user lacks the required role, navigation is blocked and the user is redirected to `/unauthorized`.

### 3.2 Access Denied Page

- Route `/unauthorized` renders a dedicated `UnauthorizedComponent` that:
    - Displays a clear "Access Denied / Not Authorized" message.
    - Optionally provides links back to a safe page (e.g. dashboard) or logout.

### 3.3 UI-Level Permissions

A central `PermissionsService` exposes a permission matrix:

- Maps `(resource, action)` → allowed roles.
- Examples:
    - `users.create` → `['ADMIN']`
    - `docks.read` → `['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR']`

Components use this service to conditionally render actions:

```html
<button *ngIf="(permissions.can$('users', 'create') | async)" (click)="openCreateUserModal()">
  Create User
</button>
```

This ensures that even when a user can open a page, specific actions are still restricted to the right roles.

---

## 4. Acceptance Criteria Mapping

**On the back-end side: each REST API route must enforce RBAC/ABAC**  
Implemented with `[Authorize]` and `[Authorize(Roles = "...")]` attributes, using role claims injected into JWTs by Auth0.

**On the back-end side: unauthorized requests must return proper HTTP status codes (e.g., 403 Forbidden)**  
Implemented:

- Missing/invalid token → `401 Unauthorized`.
- Valid token without required role → `403 Forbidden`.

**On the back-end side: logs must record unauthorized attempts**  
Supported:

- ASP.NET Core logging records auth failures.
- Can be extended with custom middleware for detailed audit logs (user, role, endpoint, time).

**On the front-end side: routes must check authorization before rendering pages**  
Implemented:

- `authGuardFn` and `roleGuardFn` guard access to all protected routes.

**On the front-end side: direct URL access to unauthorized pages must be prevented**  
Implemented:

- Even if the user types a URL directly, guards are executed and block navigation when roles do not match.

**On the front-end side: a default "Access Denied" or "Not Authorized" page must be shown when needed**  
Implemented:

- Unauthorized navigation results in redirect to `/unauthorized` showing a dedicated message.

---

## 5. Notes & Extensions

- Attribute-based access control (ABAC) can be layered on top of RBAC by:
    - Adding extra claims (for example, organization, project) to JWTs.
    - Performing additional checks in controllers or dedicated authorization handlers.

- Frontend and backend checks together provide defense in depth: even if UI is bypassed, the API still enforces the same rules.

