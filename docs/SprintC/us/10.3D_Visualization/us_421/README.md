# US 421 – Selection of port facility with camera centering

## 1. Context

As a **System User**, I want to select a port facility by left‑clicking on its 3D representation (object picking) so that the camera repositions horizontally to centre the selected facility.  This feature builds upon the existing port structure visualisation by adding an interaction that makes it easy to focus on individual docks, yards or other facilities.

## 2. Requirements

This functionality allows the system user to pick a facility and recenter the view:

- **Object picking** – detect mouse interactions with 3D objects corresponding to docks, storage areas or other facilities.
- **Multiple entity types** – support picking on different facility models (e.g., docks A1–A3, container yards, warehouses) within the same scene.
- **Camera reposition** – move the camera horizontally to a position centred on the selected facility’s central coordinates without changing its altitude or tilt.
- **Visual feedback** – highlight or outline the selected facility so that the user can confirm the selection.

## 3. Analysis

**Domain elements**

| Element | Description |
| --- | --- |
| `SelectedFacility` | Entity representing the facility currently selected in the 3D scene. |
| `FacilityId` | Value object carrying the unique identifier of a facility (dock code, yard name, etc.). |
| `FacilityPosition` | Value object storing the 3D coordinates of a facility centre. |

**Validation rules**

- The picking mechanism must map 2D mouse coordinates to 3D objects reliably.
- Only facilities defined in the port layout JSON are selectable.
- Camera reposition should keep the horizon level (no tilt) and maintain the user’s height above the scene.

## 4. Design

The Angular component `Port` (`frontend/src/app/components/port/port.ts`) loads the 3D scene into an iframe.  Inside the 3D scene (implemented with Three.js), a ray‑casting mechanism listens for mouse clicks.  When a facility model is hit:

1. The `SelectedFacility` entity is updated with the facility’s ID and position.
2. The camera’s horizontal position is tweened to centre on the facility’s `FacilityPosition`, keeping the existing height and tilt.
3. A visual highlight (e.g., outline shader or emissive colour) is applied to the selected mesh while clearing the previous highlight.

## 5. Acceptance Criteria

• Object picking must detect mouse interactions with 3D models.
• Object picking must support multiple facility types (e.g., docks, storage areas).
• The camera must move horizontally to focus on the facility’s centre point.
• Visual feedback (highlight or outline) must confirm selection.

## 6. Integration

The 3D scene retrieves the port layout from the backend as JSON via the iframe source (`3d‑port/Porto.html`).  Facilities are created based on this layout and registered in a lookup table.  On selection, details about the facility can be requested from backend services if needed.

## 7. Observations

This user story assumes that object picking and camera control are implemented within the 3D scene using Three.js.  The Angular `Port` component simply hosts the scene; all interaction logic runs inside the iframe.