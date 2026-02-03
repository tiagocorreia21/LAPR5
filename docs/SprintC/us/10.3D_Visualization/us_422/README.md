# US 422 – Selection of vessels and major operational resources

## 1. Context

As a **Logistics Operator** or **Port Authority Officer**, I want to select vessels and major operational resources by left‑clicking on their 3D representations (object picking) so that I can inspect or monitor them in detail.  This story extends the facility selection by enabling interaction with dynamic and operational elements of the port.

## 2. Requirements

This functionality allows authorised users to pick vessels and resources:

- **Object picking for dynamic elements** – detect mouse clicks on models of vessels, ship‑to‑shore cranes, yard gantry cranes and similar resources.
- **Multiple entity types** – support picking on heterogeneous objects such as container ships, tugboats and different crane models.
- **Camera reposition** – move the camera horizontally to centre on the selected element’s centre point.
- **Visual feedback** – highlight or outline the selected vessel/resource to confirm the selection.

## 3. Analysis

**Domain elements**

| Element | Description |
| --- | --- |
| `SelectedElement` | Entity representing the currently selected vessel or resource. |
| `VesselId` / `ResourceId` | Value objects carrying identifiers for vessels (visit notifications) or resources (crane IDs). |
| `ElementPosition` | Value object storing the 3D coordinates of the selected element. |

**Validation rules**

- Picking must differentiate between static facilities and dynamic elements.
- Only vessels and resources with valid positions in the current layout should be selectable.
- Camera reposition must preserve altitude and orientation.

## 4. Design

The 3D scene defines meshes for vessels and cranes based on backend JSON data.  A ray‑caster listens for mouse events; when a dynamic element is hit:

1. `SelectedElement` is set with its identifier and position.
2. The camera’s horizontal coordinates tween to the element’s `ElementPosition`.
3. A visual outline or emissive colour highlights the selected object.
4. Optional: an information panel can be opened to show detailed data (see US 423).

## 5. Acceptance Criteria

• Object picking must detect mouse interactions with 3D models.
• Object picking must support multiple entity types (e.g., vessels, cranes).
• The camera must move horizontally to focus on the centre point of the selected element.
• Visual feedback (highlight or outline) must confirm element selection.

## 6. Integration

Vessel and resource data are fetched asynchronously from REST APIs before the scene is built.  Identifiers from these data sets are used to map click events back to backend entities.  Additional details for the selected element can be requested when a user opens an info overlay (see US 423).

## 7. Observations

Access to dynamic elements may be restricted by user roles.  The Angular component does not handle picking logic directly; it simply embeds the 3D scene inside an iframe.