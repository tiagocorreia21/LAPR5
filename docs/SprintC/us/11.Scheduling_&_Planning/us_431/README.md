# 4.3.1. 

## Description

- As a Logistics Operator, I want the scheduling module to include a genetic algorithm–based approach to generate optimized daily operation plans, so that the system can explore broader solution spaces and achieve improved or near-optimal schedules under complex conditions.

---

## Acceptance Criteria / Comments:

- The genetic algorithm must have the same goals, adopt the same data model and interfaces  and must conform the same operational constraints as the algorithms developed in Sprint B.

- It must allow tuning key parameters (e.g., population size, number of generations, mutation rate, desire time for solution).

- Performance and result quality (e.g., total delay, computation time) must be comparable against existing algorithms.

- This algorithm must be available for selection on the dedicated interface of the SPA.

- The genetic algorithm must be capable of generating either single-crane or multiple-crane solutions, based on the operator’s selection in the SPA and considering the constraints of each dock.

- The algorithm must produce per-dock vessel unloading and loading sequences that respect  crane availability and capacity limitation for each dock.

---
