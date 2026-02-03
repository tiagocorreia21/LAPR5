# Use Case 3.1.2 – Unified SPA Layout

## 1. Context and Position in the Project

Use case **3.1.2 – “As a System User, I want the SPA to provide a unified layout, so that navigation is consistent across the application”** belongs to the **Sprint B – Front-end Application** scope of the integrated port-management system.

The system already had, from **Sprint A**, the core **back-end REST API module(s)** to manage:

- Port facilities: **docks**, **storage areas** and **physical resources**
- Actors: **shipping agent organizations**, **representatives**, **staff members**
- Operational concepts: **vessels**, **vessel types**, **vessel visit notifications**

Sprint B introduces a **Single Page Application (SPA)** that consumes those APIs and centralizes the interaction for all roles:

- Port Authority Officer
- Shipping Agent Representative
- Logistics Operator
- System Administrator :contentReference[oaicite:2]{index=2}

Use case **3.1.2** is the “shell” of the SPA: the common layout that must stay visible and consistent while different feature pages (for other user stories such as 3.1.3, 3.1.5, 3.2.x, 3.3.x, 3.4.x, …) are loaded inside it.

---

## 2. Goals of the Unified Layout

The unified layout for the SPA was designed to satisfy the acceptance criteria of US 3.1.2: :contentReference[oaicite:3]{index=3}

1. **Always-visible structure**
    - Header bar with **logo + system name**.
    - Dedicated area for **primary navigation** (left sidebar).
    - These elements remain visible across all routes and views.

2. **Optional secondary navigation**
    - Support for **role-specific submenus**, tabs, and breadcrumbs inside the main content area.
    - Optional footer / auxiliary cards for “Quick actions”.

3. **Dynamic menus by role**
    - Primary and secondary menu options are **rendered dynamically** according to the authenticated user’s internal role.

4. **Consistent design system**
    - All agents share the **same visual language**: same color palette, spacing, border radius, typography and card structure.

5. **Multilingual support**
    - SPA supports **Portuguese (PT)** and **English (EN)** in the header and in main texts.

6. **Responsive behaviour**
    - Layout designed for **desktop first**, with support for **tablet / smaller widths** via adaptive behaviour (sidebar shrink / scrollable, fluid cards).

---

## 3. Global Architecture (Back-end / Front-end)

### 3.1 Back-end

The back-end module(s) from Sprint A expose REST APIs for:

- **Vessel Types** (US 2.2.1)
- **Vessels** (US 2.2.2)
- **Docks** (US 2.2.3)
- **Storage Areas** (US 2.2.4)
- **Shipping Agent Organizations & Representatives** (US 2.2.5, 2.2.6)
- **Vessel Visit Notifications** (US 2.2.7–2.2.10)
- **Resources, Staff and Qualifications** (US 2.2.11–2.2.13)

In Sprint B, these APIs are reused by the SPA. For US 3.1.2 specifically, the back-end is relevant to:

- Provide **role information** after IAM login (US 3.2.2). :contentReference[oaicite:5]{index=5}
- Serve translated texts / labels in the future, if needed.

### 3.2 Front-end SPA

The SPA is implemented with a **modern framework** (Angular in our case) following US 3.1.1: modular folders for **components**, **pages**, **services** and **routing**, plus an HTTP client for REST access. :contentReference[oaicite:6]{index=6}

The unified layout is implemented as a **layout shell** that wraps all feature routes:

- **Header area**
- **Sidebar (primary navigation)**
- **Content outlet** where each feature page is rendered
- Optional secondary areas (breadcrumbs / quick actions / cards / footer)

Technically, the SPA is structured around:

- A **root component** that initializes theming, routing and i18n.
- A **layout component** that contains the persistent header + sidebar and a router outlet for the inner views.
- A **navigation service** that exposes the menu structure per role.
- A **language service** that toggles PT / EN labels.
- Route guards for authentication + role-based access (in coordination with US 3.1.3 and 3.2.x). :contentReference[oaicite:7]{index=7}

---

## 4. Design System & Visual Language

### 4.1 Common visual principles

Across all roles, we keep:

- **Color palette**: dark navy background, blue gradients for highlights, white cards, subtle shadow.
- **Card design**: rounded corners, soft shadow, title + key metrics/icons, consistent internal padding.
- **Typography**: clear hierarchy (big bold titles, medium subtitles, smaller body text).
- **Grid layout**: sidebar on the left, content area organized in responsive rows of cards.

This ensures that any user switching role sees a different **semantic** focus but the **same language** of components.

---

## 5. Role-Specific Layout Variants & Mockups

To design the unified layout and its role variations, the team used a combination of:

- **AI-generated mockups and background images** (using ChatGPT and image generation tools).
- **Figma** to refine those ideas into consistent screens and export assets.

This approach was explicitly used to **save time on the initial visual brainstorm** and quickly explore multiple alternatives for the SPA shell before implementation.

Below are the concrete mockups used to reason about the layout for each role.

### 5.1 Generic SPA – Initial Exploration

**Screens used for brainstorm:**

- `SPA_inicial.png` – early SPA concept with:
    - Header with logo, name and language selector.
    - Left sidebar with main sections.
    - Central hero area with port photo background and cards for “Quick Actions” and “Port Overview”.

Purpose: validate the **side-menu + header** pattern and the idea of a **hero background image** per role.

### 5.2 Port Authority Officer

Mockup: `SPA_PA.png`

Characteristics:

- Background: **daytime port scene with cranes and container ship**, representing operations overview.
- Header: system logo/name on the left, `PT | EN` selector and IAM/profile bubble on the right.
- Sidebar sections: `Dashboard`, `Visits`, `Docks`, `Storage`, `3D View`.
- Main cards:
    - **Port Overview** (ships in port, dock occupancy)
    - **Pending Visits** (Approve / Reject)
    - **Storage Capacity**
    - **3D Visualization** entry card
    - Additional lower cards for history / logs

This mock directly supports:

- US **2.2.3–2.2.7** actions from the Port Authority perspective.
- US **3.3.x** where the 3D view is launched from the same unified layout.

### 5.3 Shipping Agent Representative

Mockup: `SPA_SA.png`

Characteristics:

- Same header and sidebar structure to keep **navigation consistent**.
- Sidebar sections: `Dashboard`, `Visit Notifications`, `Vessels`, `Documents`.
- Main area for this use case emphasises **login / activation** when the user comes from an invite link:
    - Large centered **Login card** with Email / Password, “Log in” button and “Forgot password?”.
- Background: ship on calm water, aligned with the agent’s focus on **visit submissions and documentation**.

Supports:

- US **2.2.8–2.2.10** (visit notification lifecycle).
- US **3.2.1–3.2.6** (authentication via IAM, activation flows, and role loading).

### 5.4 Logistics Operator

Mockup: `Logistic Operator.png`

Characteristics:

- Same shell: logo, header, sidebar, language switcher.
- Sidebar sections: `Dashboard`, `Dock Management`, `Staff Management`, plus placeholders for future scheduling pages.
- Main cards on the dashboard:
    - **Available Resources** (number and trend vs last month)
    - **Active Staff**
    - **Tasks Pending**
    - Quick access to “Staff Management”, “Resources Management”, “Qualifications” (some tagged “Coming Soon”).

This layout prepares the ground for US **3.4.x** (scheduling & planning) and connects visually with staff/resources APIs from Sprint A.

### 5.5 System Administrator

Mockup: `SPA_SystemA.png`

Characteristics:

- Theme darkened (night-time harbour / abstract port-at-night feeling) to convey a **“back-office / security”** mood.
- Sidebar sections: `Dashboard`, `Users`, `Roles`, `Settings`, `Logout`.
- Main cards:
    - **User Accounts**
    - **Roles & Permissions**
    - **Security Logs**
    - **IAM / Email Settings**
    - **Global Parameters** (duplicated card for alternative placement variants).

Aligns with US **3.2.5–3.2.6** (user activation, role assignment) and all US **3.5.x** related to system administration and business continuity.

---

## 6. Implementation Details for the Layout

### 6.1 Layout Shell Component

Conceptually, the SPA layout is split as:

- **`AppShell`** (or equivalent):
    - Renders the header + sidebar.
    - Contains the router outlet for feature pages.
    - Listens to authentication state and selected language.
- **`Header`**:
    - Shows logo, system name, language selector and user profile.
- **`Sidebar`**:
    - Renders primary navigation items retrieved from a role-aware menu service.
    - Highlights the current route.
- **`MainContent`**:
    - Displays the active page for the selected route.
    - Can include secondary navigation (tabs / breadcrumbs) specific to that feature.

The header and sidebar are kept outside of the inner router outlet so that **they never get destroyed** when navigating between pages, satisfying the “always visible” requirement of US 3.1.2. :contentReference[oaicite:12]{index=12}

### 6.2 Role-Based Navigation

- After IAM login, the SPA calls a **back-end endpoint** to retrieve the internal role and permissions (US 3.2.2).
- A **menu configuration** maps roles to menu entries, e.g.:

    - **Port Authority Officer**
        - Dashboard, Dock Management, Vessel Types, Vessel Records, Storage Areas, Shipping Agents, Representatives, Visit Notifications, Staff Management, 3D View
    - **Shipping Agent Representative**
        - Dashboard, Visit Notifications, Vessels, Documents, Logout
    - **Logistics Operator**
        - Dashboard, Dock Management, Staff Management, (future) Scheduling, Logout
    - **System Administrator**
        - Dashboard, User Management, Role Management, System Settings, Staff Management, Logout

- The sidebar subscribes to this configuration and only renders items allowed for the current role.

This implements US **3.1.2** and connects directly to US **3.1.3** (only relevant menus visible). :contentReference[oaicite:14]{index=14}

### 6.3 Internationalization (PT / EN)

- Text labels in the header (e.g., `PT | EN`) and menu options are stored in a **translation file / dictionary**.
- The **language service**:
    - Exposes the current language.
    - Notifies components to re-render translated labels when the language is switched.
- All main mocks and screens were designed with the **two languages visible** in the header to make this requirement explicit from the start.

This directly answers the multilingual requirement of US **3.1.2**.

### 6.4 Responsive Behaviour

Although the main focus is **desktop**, the layout is prepared to adapt:

- Sidebar has a fixed width and vertical scroll for smaller heights.
- The content area uses flexible grid rows so that cards wrap when the screen is narrower.
- The hero background section is constrained in height, preventing vertical overflow.

Tablet and mobile specific optimizations can be implemented later (e.g., collapsing the sidebar into an icon-only rail or hamburger menu), but the current implementation already respects the “desktop first, with planned support for tablet/mobile” requirement. :contentReference[oaicite:16]{index=16}

---

## 7. Usage Scenarios

### 7.1 Consistent Navigation Across Roles

1. A user authenticates via the IAM provider (US 3.2.1).
2. The SPA loads the **layout shell**:
    - Header + sidebar are rendered immediately.
3. The SPA queries the back-end for the user’s internal role.
4. Based on the role:
    - The sidebar menu changes (different set of entries).
    - The dashboard cards and copy change (Port Authority vs Shipping Agent vs Logistics Operator vs Administrator).
5. When navigating between pages (e.g., from “Dock Management” to “Storage Areas”), the **header and sidebar remain**; only the inner content changes.

### 7.2 Switching Language

1. The user clicks `PT` or `EN` in the header.
2. The language service updates the language state.
3. All layout texts (menu entries, labels, section titles) re-render in the chosen language.
4. Functional behaviour is unchanged; only textual content changes.

---

## 8. Testing & Validation

To validate US 3.1.2, the team considered the following checks:

1. **Structure**
    - For all routes of the SPA, verify that:
        - The header with logo + name is visible.
        - The primary navigation (sidebar) is visible.
2. **Role-based menus**
    - Log in with example users of each role and verify the menu options match the designed subset.
    - Try to access unauthorized routes directly via URL and confirm that guards redirect or show “access denied” (in collaboration with US 3.1.3 and 3.2.4). :contentReference[oaicite:18]{index=18}
3. **Design consistency**
    - Compare actual pages with the Figma mockups and AI-generated references to ensure spacing, colors, and typography are coherent between roles.
4. **Multilingual**
    - Switch PT/EN and confirm that labels and titles are updated while functionality remains intact.
5. **Responsiveness**
    - Manually resize the browser to typical desktop widths and ensure that the layout remains readable and that the header/sidebar are not lost.

---

## 9. Lessons Learned

- Starting with **AI-generated UI proposals and background images**, then refining them in **Figma**, allowed the team to:
    - Iterate quickly on different layout variations.
    - Decide early on a **unified visual language**.
    - Avoid spending too much time on low-level graphic experimentation and instead focus on aligning the UI with the user stories and domain.
- Designing from the beginning with **all roles in mind** (Port Authority, Shipping Agent, Logistics Operator, System Admin) prevented the SPA from turning into four unrelated mini-apps and kept a strong sense of **cohesion**.

Use case **3.1.2** is therefore implemented as the **foundation** of the SPA: a shared, role-aware, multilingual and responsive layout that guarantees consistent navigation for all subsequent features in Sprint B and future sprints.
