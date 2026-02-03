# US 325

## 1. Context

---

- As an Administrator, I want to assign (or update) the internal role(s) of a given user, so that they can access only 
  the features appropriate to their responsibilities.

---

## 2. Requirements / Acceptance Criteria / Comments

---

- Users are identified by IAM-provided attributes (userId, email, name).
- When authorizing a user for the first time:
  - A unique activation link is sent to their email.
  - By default, the users are set to a “deactivated” status.
  - Internal roles determine system access level.

---

## 3. Analysis

- The management of users will be performed through a dedicated section in the Single Page Application (SPA) 
  accessible to the Administrator.

- A AppUserController will handle the incoming HTTP requests, delegating the business logic to a
  AppUserService.

Main Domain-Driven Design (DDD) elements:

## 4. Use Case Diagram

- This diagram shows the use cases that the user story impacts.

![uc-diagram.png](png/uc-diagram.png)

---

## 5. Sequence Diagram

![SD.png](png/SD.png)

---

## 6. Acceptance Criteria / Tests

| AC |                       Given                        |                When                 |                    Then                     |
|:--:|:--------------------------------------------------:|:-----------------------------------:|:-------------------------------------------:|
| 01 |                  Invalid data id                   | The port authority update user role |          User role is not updated.          |
| 01 |                      Valid id                      |     Attempt to update user role     |            User role is updated.            |
| 01 |                  An invalid role                   |     Attempt to update user role     | Request is rejected with business violation |
| 01 |                 A valid user role                  |     Attempt to update user role     |            User role is updated.            |


| Test ID |                                  Purpose                                   |        Expected outcome         |
|:-------:|:--------------------------------------------------------------------------:|:-------------------------------:|
|   T1    |                  Ensure update with invalid user id fails                  |     Test fails - invalid id     |
|   T2    |                    Try to update user with invalid role                    | Test fails   - validation error |

---

## 6. Integration

- N/A

---

## 7. Observations

- N/A

---
