# US 425 – Dynamic spotlight on selected element

## 1. Context

As a **System User**, whenever I select a different element, I want a dynamic spotlight to follow the camera and illuminate the selected element’s centre point so that the visual focus is clear.  This enhancement only applies when the scene contains **four or more elements**, providing extra clarity in dense scenes.

## 2. Requirements

This functionality adds contextual lighting to the 3D scene:

- **Spotlight creation** – a spotlight object exists in the scene with adjustable position, angle and intensity.
- **Dynamic target** – whenever a new element is selected, the spotlight’s target updates to point at the centre of that element.
- **Camera coordination** – the spotlight is attached to or follows the camera so that it moves with the viewer while always illuminating the target.
- **Penumbra** – the spotlight must have a clearly visible penumbra (soft edge) to avoid harsh lighting.
- **Conditional activation** – the spotlight feature activates only when the group of selectable elements contains four or more items; otherwise standard lighting remains.

## 3. Analysis

**Domain elements**

| Element | Description |
| --- | --- |
| `FocusSpotlight` | Entity representing the spotlight used to illuminate selected elements. |
| `SelectedElement` | Reference to the currently selected facility, vessel or resource. |

**Validation rules**

- The spotlight must not activate unless there are at least four selectable elements present.
- When no element is selected, the spotlight can either disable itself or point to a default location.
- Lighting parameters (intensity, distance, angle, penumbra) should be configurable.

## 4. Design

Within the Three.js scene:

1. A `THREE.SpotLight` instance (`FocusSpotlight`) is created and parented to the camera, so it moves with the camera.
2. When a `SelectedElement` is updated (from US 421/422), the spotlight’s `target` is set to an invisible object positioned at the selected element’s centre.
3. A penumbra value (e.g. 0.5) softens the light’s edge.  Shadow casting can be disabled for performance if not needed.
4. If the selectable group has fewer than four items, the spotlight remains off and ambient lighting is used.

## 5. Acceptance Criteria

• The spotlight must update its target dynamically to the selected element.
• There must be a clearly visible penumbra.

## 6. Integration

This feature integrates with the selection logic from US 421/422.  The Angular component does not manage lighting; instead, the Three.js scene within the iframe handles the spotlight and updates based on selection events.

## 7. Observations

Smooth transitions of the spotlight when switching selections are covered in US 426.