# US4111

## 1. Description

- As a Logistics Operator, I want to mark a VVE as completed by recording the vessel’s unberth time and port departure 
  time, so that the visit lifecycle is correctly closed and operational statistics can be derived.

---

## 2. Acceptance Criteria / Comments:

- The SPA must provide an option to mark a VVE as “Completed.”

- To complete a VVE, the following information must be recorded:
    - o Actual unberth time (when the vessel leaves the dock).
    - o Actual port departure time (when the vessel exits port limits).

- Completion is only allowed if all associated cargo operations are recorded as finished.

- Once completed, the VVE becomes read-only, except for authorized corrections by admin users.

- The action must be logged (timestamp, user, any changes made) for audit purposes.

---

## 3. Analysis


Main Domain-Driven Design (DDD) elements:

- Aggregate Root: Vessel Visit Execution
- Value Objects:
- Repository: VesselVisitExexutionRepo
- Service: VesselVisitExexutionService

---

## 4. Sequence Diagram

![SD.png](png/SD.png)

---

## 5. Tests

| Test ID |                                        Purpose                                         |                              Expected outcome                               |
|:-------:|:--------------------------------------------------------------------------------------:|:---------------------------------------------------------------------------:|
|   T1    | Mark VVE as completed with valid unberth and departure times; all cargo ops finished   |    VVE status changes to Completed; times stored; success message shown     |
|   T2    |             Prevent completion when there are unfinished cargo operations              |      Completion blocked; error shown indicating unfinished operations       |
|   T3    |               Validate times: departure time must be after unberth time                |        Validation fails; error shown for invalid chronological order        |
|   T4    |                    Require both timestamps (unberth and departure)                     |      Validation fails; error shown indicating missing required fields       |
|   T5    |               VVE becomes read-only after completion for non-admin users               | Edit actions disabled/blocked; attempts return authorization/readonly error |
|   T6    |             Allow admin to perform authorized corrections post-completion              |      Admin can update timestamps; change logged; VVE remains Completed      |
|   T7    |                 Audit logging on completion (timestamp, user, changes)                 |      Audit entry created with user, time, VVE id, and recorded changes      |
|   T8    |      Concurrency: prevent double completion when two users attempt simultaneously      |    Only first request succeeds; second receives already-completed error     |
|   T9    |            Idempotency: re-submitting completion for already Completed VVE             |             No state change; informative error/notice returned              |
|  T10    |                Permissions: only authorized roles can mark as completed                |              Unauthorized users blocked with permission error               |

---

## 6. Integration

- This functionality is integreted to the vessel visit execution menu in the SPA.

---

## 7. Observations

- N/A

---
