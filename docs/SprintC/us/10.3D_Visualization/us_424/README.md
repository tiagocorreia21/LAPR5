# US 424 – Visual representation of vessel operational status

## 1. Context

As a **Logistics Operator**, I want to see the current operational status of vessels (e.g. waiting, loading, unloading) visually represented in the 3D environment so that I can quickly assess the port’s operational state.  Colour codes, icons or animations help operators prioritise actions and understand congestion at a glance.

## 2. Requirements

This functionality conveys vessel status information in the 3D scene:

- **Status mapping** – each vessel in the scene must have an associated status value (e.g., `waiting`, `loading`, `unloading`, `departing`).
- **Visual indicators** – status must be represented visually via one or more of the following:
  - Colour coding of the vessel’s model or a status light above it.
  - Icons or billboards indicating loading/unloading operations.
  - Simple animations (e.g., cranes moving, pulsing lights) to denote active operations.
- **Tooltips** – hovering or selecting a vessel displays a tooltip explaining the meaning of the visual indicator.
- **Data refresh** – status data must be periodically refreshed from the backend (via REST calls or WebSockets) to keep the scene up to date.

## 3. Analysis

**Domain elements**

| Element | Description |
| --- | --- |
| `VesselStatus` | Enumeration (`Waiting`, `Loading`, `Unloading`, `Departing`, etc.) representing operational states. |
| `VesselModel` | Entity representing a vessel in the 3D scene, including its status indicator. |
| `StatusIndicator` | Value object containing visual properties (colour, icon, animation) associated with a status. |

**Validation rules**

- Status values must come from authoritative backend data (e.g., vessel visit notifications or port operations API).
- Visual indicators should be distinct and easily recognisable by users with normal colour vision.
- Data refresh should not block rendering; use asynchronous calls or sockets.

## 4. Design

When building or updating the 3D scene:

1. The frontend fetches current vessel statuses from the backend and stores them in memory.
2. For each vessel model in the scene, a `StatusIndicator` is chosen based on its `VesselStatus`.
3. The indicator is applied by adjusting the vessel’s material colour, adding a 2D icon via `CSS2DRenderer`, or triggering an animation.
4. A tooltip component appears on hover or selection, explaining the meaning of the indicator.
5. A timer or WebSocket subscription periodically updates statuses and refreshes indicators.

## 5. Acceptance Criteria

• Status changes must be reflected visually (e.g., colour coding, icons, or animation).
• A tooltip must clarify each visual indicator’s meaning.
• Data must be periodically refreshed from the backend (e.g., via REST call or WebSocket).

## 6. Integration

The vessel status feature integrates with existing REST APIs that provide vessel visit notifications and operation statuses.  It reuses the picking mechanism from US 422 for selecting a vessel and the overlay from US 423 for displaying details.  Real‑time updates may use a WebSocket channel if available.

## 7. Observations

This story focuses on vessels; extending similar status indicators to other resources (e.g. cranes, trucks) would follow the same pattern.