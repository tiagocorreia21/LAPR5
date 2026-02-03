# US 423 – Toggle information overlay with “i” key

## 1. Context

As a **System User**, whenever I press the **“i”** key, I want to toggle an information overlay showing updated information about the currently selected element.  This overlay provides context and metadata for the selected facility, vessel or resource without obscuring the user’s ability to navigate the 3D scene.

## 2. Requirements

This functionality enables users to view additional data about a selected element:

- **Keyboard toggle** – pressing the **“i”** key toggles the visibility of the information overlay.
- **Data binding** – the overlay displays information about the current `SelectedElement` (name, description, identifiers and status).
- **Role‑based content** –
  - General data (e.g., name, description) is always shown.
  - Restricted data (e.g., facility status, vessel ETA/ETD, ongoing operations) is displayed only for **Port Authorities** or **Logistics Operators**.
- **Non‑intrusive UI** – the overlay must not block camera interaction; users can still rotate, pan and zoom while it is visible.

## 3. Analysis

**Domain elements**

| Element | Description |
| --- | --- |
| `InfoOverlay` | Entity representing the overlay UI component. |
| `SelectedElement` | Reference to the currently selected facility, vessel or resource. |
| `UserRole` | Value object determining which fields are visible to the user. |

**Validation rules**

- The overlay should only display when there is a `SelectedElement`.
- Role checks must be enforced to avoid leaking restricted data to unauthorised users.
- The overlay should update its content when the `SelectedElement` changes.

## 4. Design

Within the 3D scene environment, a DOM‑based overlay (e.g., using HTML/CSS layered over the canvas) is controlled by JavaScript:

1. A global keydown listener detects the **“i”** key and toggles the visibility of `InfoOverlay`.
2. When visible, the overlay queries the latest information from in‑memory data for the `SelectedElement` or performs a backend call to refresh details.
3. Role logic determines which fields are included in the overlay template.
4. CSS ensures the overlay floats over the canvas but allows pointer events to pass through where appropriate.

## 5. Acceptance Criteria

• The overlay must appear or disappear when pressing the **“i”** key.
• The displayed data must reflect the latest known information retrieved from the backend.
• The displayed data varies according to the system user role:
  - General data such as the name and description of the selected element are always displayed.
  - Restricted information such as facility status, vessel ETA, ETD and ongoing operations is only displayed for **Port Authorities** or **Logistics Operators**.
• The overlay must not block camera interaction.

## 6. Integration

The overlay is implemented within the 3D scene (HTML overlay or CSS2DRenderer).  It listens for global key events and uses the `SelectedElement` context shared with the picking subsystem (US 421/422).  Role information can be provided from the Angular application via query parameters or session storage.

## 7. Observations

If no element is selected, pressing **“i”** does nothing.  Additional keys or buttons could be introduced for other overlays in future stories.