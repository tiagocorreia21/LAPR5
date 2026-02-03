# US 3.2.2 – Automatic Loading of Internal Authorization Role

> As a System User, I want the system to automatically load my internal authorization role after authentication, so that I gain access only to my permitted features.

## 1. Goal

This user story specifies how, after a successful IAM login, the system determines the user’s internal role and uses it to:

- Control which menus and features are visible in the SPA.
- Restrict access to pages and operations.
- Deny access when the user has no valid role or is not yet active.

---

## 2. Role Source & Representation

### 2.1 Role Storage

Roles are effectively represented in two layers:

1.**Auth0 (IAM layer)**

    - Each user is assigned one of the predefined roles:

    -`Administrator`

    -`PortAuthority`

    -`LogisticOperator`

    -`ShippingAgent`

    - These are Auth0 roles used for authorization policies.

2.**Internal System (domain layer)**

    - Each internal user has:

    -`ExternalId` (Auth0 `sub`)

    -`Email`, `Name`

    -`Role` (internal enum, aligned with Auth0 roles)

    -`Status` (e.g. `INVITED`, `ACTIVE`)

### 2.2 Role in Tokens

- An Auth0 Action runs at login time and injects roles into a custom claim in both ID and access tokens:

  -`https://schemas.portmanagement.com/roles`: `["Administrator"]`

---

## 3. SPA Behaviour After Authentication

### 3.1 Role Extraction

- The SPA subscribes to `auth.user$` from the Auth0 SDK.
- A `PermissionsService` extracts the role from the custom claim:

  - Maps Auth0 role names (e.g. `Administrator`) to an internal `UserRole` enum.
- The current role is stored in a `BehaviorSubject<UserRole | null>` and exposed as:

  - Synchronous getter (for guards and templates).
  - Observables (for reactive UI binding).

### 3.2 Menu & UI Rendering

- Layout components (navigation bar, side menu) use the `PermissionsService` to:

  - Show or hide menu sections depending on the current role.
  - Example: admin-only options are rendered conditionally based on `UserRole.ADMIN`.

### 3.3 Route-Level Protection

- Angular routes are defined with:

  -`canActivate: [authGuardFn, roleGuardFn([...])]`

-`roleGuardFn`:

    - Reads the role claim from the Auth0 user object.

    - Checks if the current user has one of the allowed roles for that route.

    - Redirects to`/unauthorized` when the user has no permitted role.

---

## 4. Backend Role & Status Support

- Internal users and their roles are persisted in the backend database.
- The backend validates JWTs and can use:

  -`ExternalId` (`sub`) to look up the internal user.

  -`Role` and `Status` to decide whether to allow operations.
- Endpoints are decorated with `[Authorize(Roles = "...")]`, which uses the role claim added to the token by Auth0, ensuring backend and frontend are aligned.

---

## 5. Acceptance Criteria Mapping

-**SPA calls backend to retrieve the user’s assigned role and render menu options**

  Realised through:

    - Roles made available via Auth0 token custom claim.

    - The SPA’s`PermissionsService` extracts and stores the role from the authenticated user’s token.

    - Navigation components and feature flags use this role to render appropriate menus and options.

-**If the user has no assigned role or it is inactive, access is denied with an appropriate message**

  Realised by:

    - Route-level`roleGuardFn` preventing navigation when no required role is present.

    - Redirection to a dedicated`/unauthorized` page that explains the lack of permissions.

    - Backend`[Authorize(Roles = ...)]` attributes ensuring that, even if the SPA is bypassed, calls without the proper role result in `403 Forbidden`.

---

## 6. Notes & Extensions

- The internal status (e.g. `INVITED` vs `ACTIVE`) is part of the domain model and can be enforced on the backend side to block users that have not completed their activation.
- If more complex scenarios are needed (e.g. users with multiple roles or attribute-based rules), the same pattern can be extended by:

  - Adding more claims to the token.
  - Expanding the `PermissionsService` mapping logic.
