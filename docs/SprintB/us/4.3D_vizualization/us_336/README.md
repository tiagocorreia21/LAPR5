# US 336 - control a perspective camera using the mouse, so that I can freely explore the scene and inspect objects from different angles.

## 1. Context

As a **System User**, I want to control a perspective camera using the mouse, so that I can freely explore the scene and inspect objects from different angles.

## 2. Requirements

This functionality allows the System user to control freely the perspective camera in the 3D scene:
- Orbiting: Rotate the camera around a target point to view objects from different angles.
- Panning: Move the camera horizontally and vertically across the scene.
- Zooming: Adjust the camera's distance from the target point to zoom in and out.
- Exploration: Enable smooth transitions and controls for an immersive exploration experience.


## 3. Analysis

Main domain elements:
- Entity: CameraControl
- Value Objects: OrbitControl, PanControl, ZoomControl, ExplorationControl

Validation:
- Smoothness of Controls
- Responsiveness to Mouse Input
- Intuitive User Experience

## 4. Design


## 5. Acceptance Criteria

• Mouse right-click-and-drag allows orbiting the camera around the scene’s current target.
• Mouse wheel allows dollying-in and -out within safe limits.
• Movements must feel responsive and smooth, without jitter or excessive sensitivity.

## 6. Integration

## 7. Observations

n/a