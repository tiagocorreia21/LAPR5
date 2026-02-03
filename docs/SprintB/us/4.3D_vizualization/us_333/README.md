# US 333 – 3D representation of vessels and resources in the port

## 1. Context

As a **Logistics Operator or Port Authority Officer**, I want to see vessels and major resources (e.g., ship-to-shore cranes, yard gantry cranes) displayed in the 3D environment so that I can visualise operational elements and make informed decisions.

This user story extends the static **port structure** visualisation (US 3.3.2) by adding **operational, dynamic items**: vessels and major resources that appear in the 3D scene based on real backend data.

---

## 2. Requirements

This user story extends the port-structure visualisation (US 3.3.2) by adding moving and operational items.

### 2.1 Functional requirements

- **Vessel display**
    - Show each vessel authorised to enter the port (i.e. with **approved vessel visit notifications**) in the 3D scene.
    - Vessels must appear:
        - At their **assigned berth** (e.g. Dock A1, A2, A3), or
        - At a **default starting position** (e.g. approach lane) if they are approved but not yet assigned to a berth.

- **Resource display**
    - Render major resources such as:
        - Ship-to-shore cranes
        - Yard gantry cranes
        - Other large fixed resources that have an **assigned area** (e.g. Dock A, Yard B).


- **Data integration**
    - Vessel and resource information must be fetched from existing **REST APIs**.
    - The backend is responsible for producing **JSON** with:
        - Approved vessel visit notifications
        - Resource definitions and assignments
    - The front-end must integrate this data asynchronously before creating or positioning 3D objects.

- **Realistic modelling**
    - Models representing vessels, cranes and other equipment can be:
        - **Procedurally generated**, or
        - **Imported** from external modelling tools (Blender, etc.).
    - Geometry and textures should be reasonably accurate when assets are available.
    - Research shows that refining models for key elements (containers, quayside cranes, container trucks) in a modelling tool and then importing them into the rendering engine provides a realistic and practical method for 3D port scenes.  

- **Position and orientation**
    - Each item must have a **3D position** consistent with:
        - The static port layout (docks, yards, warehouses)
        - Its assigned berth/area from backend data.
    - **Default positions** are used while an assignment is not yet known.
    - Orientation (rotation) should reflect operational reality:
        - Vessels parallel to the quayside when docked.
        - Cranes facing the quay/yard when in idle or working position.

- **Labels**
    - Display labels near each relevant item:
        - Vessel name / call sign
        - Resource ID and type (e.g. “STS Crane 1”, “Yard Crane B2”)
        - Dock or yard identifiers as needed
    - Labels must:
        - Remain readable at different zoom levels (e.g. via CSS2D or similar approach).
        - Update if underlying data (e.g. vessel name, assigned berth) changes.

- **User interaction**
    - Preserve interaction patterns from US 3.3.2:
        - Camera rotation with mouse (OrbitControls)
        - Zoom in/out
        - Panning (if implemented)
        - Lighting toggle (e.g. ambient vs sun mode)

### 2.2 Non-functional requirements

- **Performance**
    - Rendering many resources must not degrade frame rate significantly.
    - Re-use models via **instancing** where possible (containers, trucks, repeated cranes).
    - Data loading and model loading should be asynchronous and non-blocking.

- **Extensibility**
    - Adding new resource types (e.g. AGVs, tugboats) should be possible mainly by:
        - Updating configuration / JSON,
        - Adding/associating new models,
        - Avoiding large code changes.

- **Synchronisation**
    - If backend data changes (e.g. new approved vessel, updated resource assignment), the scene should be able to update:
        - Either through refresh triggers or polling,
        - Without needing a full page reload.

- **Robustness**
    - If a specific resource or vessel has invalid/missing coordinates, the system should:
        - Skip it, and
        - Log the issue, rather than crashing the scene.

---

## 3. Analysis

### 3.1 Behaviour & flows

High-level scenario:

1. User opens the **Port 3D** view.
2. Frontend:
    - Loads static port layout (US 3.3.2).
    - Calls REST API endpoints to fetch:
        - Approved vessel visit notifications.
        - Major resources with assigned areas.
3. Frontend maps these domain objects into **3D models**:
    - Uses configuration rules to select appropriate GLB models, textures and scales.
    - Applies coordinate mappings to place items into the port coordinate system.
4. The 3D scene:
    - Renders vessels and resources.
    - Animates vessel arrivals/berthing where applicable.
    - Updates labels and positions if data changes.

---

## 4. Design

### 4.1 Frontend architecture (Angular + Three.js)

Main elements (aligned with your project):

- **Component**: `Port` (`frontend/src/app/components/port/port.ts`)
    - Hosts the 3D canvas within `port.html`.
    - Loads the standalone 3D scene from the `3D_model` sub-folder (e.g. `Porto3dB`).

- **3D Scene**:
    - Implemented in `main.js` using:
        - `THREE.Scene`, `WebGLRenderer`, `PerspectiveCamera`
        - `OrbitControls` for camera interaction
        - `CSS2DRenderer` for labels
    - Static layout:
        - Ground + port GLB (`Porto.glb`)
    - Dynamic elements:
        - Loaded via a `PortAPI` module that fetches JSON and converts it into model instances.
        - Vessel animation handled by `VesselAnimator`.

- **Data Access Class: `PortAPI`**
    - Responsible for loading JSON data (and, in the integrated version, calling the backend REST API).
    - Provides methods such as:
        - `loadPortData()`
        - `getCranes(dock?)`
        - `getTrucksEmpty()`, `getTrucksLoaded()` (if reused)
        - `getVesselVisitNotification()` (or list of notifications)
    - For this US, the emphasis is on:
        - Cranes with assigned docks/areas
        - Vessel visit notification for vessel placement

- **Animation Class: `VesselAnimator`**
    - Receives a `VesselVisitNotification`-like object with:
        - `carga` (cargo state)
        - `Dock` (e.g. `"A2"`)
    - Spawns the correct vessel model (empty/full) and interpolates its position:
        - From a **start position** (approach lane)
        - To the **target berth position** configured per dock.


