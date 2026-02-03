# US 427 – Reset camera to default overview position

## 1. Context

As a **System User**, I want to reset the camera to a default overview position so that I can quickly regain spatial context after multiple interactions.  After exploring the port in detail, a one‑click reset helps users orient themselves without manually panning back.

## 2. Requirements

This functionality provides a convenient way to return to a predefined viewpoint:

- **Reset action** – a user can trigger a reset via a keyboard shortcut (e.g. **“R”** key) or a dedicated UI button.  The action is always available regardless of the current selection.
- **Default viewpoint** – the camera’s position, orientation and zoom are restored to a predefined overview that shows the entire port.
- **Smooth transition** – when there are five or more elements in the group, the reset uses an animated transition (see US 426) to move the camera smoothly back to the overview.
- **Spotlight update** – if a spotlight is active (US 425), it resets or disables to avoid focusing on a previous selection.

## 3. Analysis

**Domain elements**

| Element | Description |
| --- | --- |
| `DefaultCameraPosition` | Value object holding the predefined coordinates and orientation for the overview view. |
| `ResetAction` | Entity representing the user‑initiated reset. |

**Validation rules**

- Reset must be available at all times, even if no element is selected or an animation is in progress.
- The default position should be chosen to give a clear view of the entire port and its surroundings.
- When using smooth transitions, user input should remain responsive.

## 4. Design

Inside the 3D scene script:

1. Define a constant `DefaultCameraPosition` and look‑at point that represent the overview.
2. Listen for keydown events (e.g., **“R”** key) or UI button clicks to trigger a `ResetAction`.
3. If the selectable group size is ≥ 5, animate the camera’s position and orientation from its current state to `DefaultCameraPosition` using the easing settings defined in US 426.
4. Otherwise, set the camera’s position and orientation instantly.
5. Disable or reset the spotlight target when resetting.

## 5. Acceptance Criteria

• The reset action must return the camera to a predefined viewpoint (e.g., full port view).
• The reset action may be available using a keyboard shortcut (e.g., **“R”** key) or button.
• Transition to this position must use smooth animation for groups with five or more elements.
• The function must always remain available, regardless of current selection.

## 6. Integration

The reset feature ties into the camera control system used by previous user stories.  The Angular host does not handle the reset logic; the 3D scene script implements the keyboard listener and animation.  The default position may be configurable through a JSON layout or environment variable.

## 7. Observations

Offering a reset button in the UI is particularly helpful for new users.  Future enhancements might include multiple preset views (e.g. north dock view, container yard view) triggered via different shortcuts.