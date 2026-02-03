# US342

## 1. Description

---

- As a Logistics Operator, I want to generate a daily schedule for the loading and unloading operations of vessels 
  arriving at the port on a given day, so that delays relative to desired departure times are minimized.

---

## 2. Acceptance Criteria / Comments:

---

- The objective of the scheduling algorithm is to minimize total delay between the actual completion and desired 
  departure times of vessels.

- Currently, the scheduling algorithm must only consider:

  a. One vessel per dock at a time.

  b. One crane (system) per unloading/loading operation.

  c. One storage location for the unloading/loading operations.

  d. Availability of physical resources (crane) and qualified staff within their operational windows.

- The scheduling computation must be executed through the Planning & Scheduling back-end module, which consumes the 
  required data (e.g., vessel arrivals/departures, resources, staff data) from other APIs.

- The scheduling process must be initiated through a dedicated interface on the SPA. This UI must:

  a. Allow the operator to specify the target date (day).

  b. Display the results in a summary table (e.g., vessel, start/end time, assigned crane, staff) and, if feasible, 
     through a timeline approach.

  c. Provide feedback on progress and completion, including warnings about infeasibility (e.g., lack of resources 
  or staff).

- At this stage, results do not need to be persisted anywhere— they can be recomputed on demand.

---

## 3. Implementation

### Sequence Temporization

- sequence_temporization(LV, SeqTriplets) builds a timed schedule for an ordered list of vessels LV, producing 
  SeqTriplets as a list of (Vessel, TInUnload, TEndLoad) triplets. It calls sequence_temporization1/3 with initial 
  previous-end 0 and, for each Vessel, sets the actual start 
  TInUnload to TIn if TIn > EndPrevSeq or to EndPrevSeq + 1 otherwise; the end is TEndLoad = TInUnload + TUnload + TLoad - 1. 
- The predicate processes vessels sequentially, carrying the last end time forward.

```prolog
sequence_temporization(LV, SeqTriplets):-
		sequence_temporization1(0, LV, SeqTriplets).

sequence_temporization1(_, [], []).

sequence_temporization1(EndPrevSeq, [V|LV], [(V,TInUnload,TEndLoad)|SeqTriplets]):-
			vessel(V,TIn, _, TUnload, TLoad),
			 ( (TIn> EndPrevSeq,!, TInUnload is TIn); TInUnload is EndPrevSeq + 1),
		TEndLoad is TInUnload + TUnload + TLoad - 1,
		sequence_temporization1(TEndLoad, LV, SeqTriplets).
```

---

### Sum Delays 

- This predicate is used to calculate the total delay of a given vessel list.

```prolog
sum_delays([],0).

sum_delays([(V, _, TEndLoad) | LV], S):-
		vessel(V, _, TDep, _, _), 
		TPossibleDep is TEndLoad + 1,
		( (TPossibleDep > TDep, !,SV is TPossibleDep - TDep); SV is 0),
		sum_delays(LV, SLV),
		S is SV + SLV.
```

---

### Best From

```prolog
best_from([], []).
best_from(Solutions, BestTasks):-
    sort(Solutions, [_-BestTasks | _]).
```

---

### Overlap

```prolog
overlap(Start1, End1, Start2, End2):-
    Start1 =< End2,
    Start2 =< End1.
```

---

### Duration

- This predicate is used to calculate the total time that a vessel will take to perform operations (loading and unloading).

```prolog
duration(Vessel, TotalDuration) :- 
    vessel(Vessel, _, _, Unload, Load), 
    TotalDuration is Unload + Load.
```

---

### Try to Allocate Sequence

- This predicate is used to try to allocate the resources for the schedule considering the availability of the dock, crane,
  staff and storage area.

```prolog
try_allocate_sequence(SeqTriplets, Tasks):-
    % clean temporary agenda
    retractall(task(_, _, _, _, _, _, _)),
    try_allocate_sequence1(SeqTriplets, [], Tasks).

try_allocate_sequence1([], AccRev, Tasks) :-
    reverse(AccRev, Tasks).

try_allocate_sequence1([(Vessel, TIn, TEnd) | Tail], Acc, Tasks) :-
    Start = TIn, End = TEnd,
    assign_dock(Start, End, Dock),
    assign_crane(Start, End, Crane),
    assign_staff(Start, End, Staff),
    assign_storage(Storage),
    assertz(task(Vessel, Start, End, Dock, Crane, Staff, Storage)),
    try_allocate_sequence1(Tail, [task(Vessel, Start, End, Dock, Crane, Staff, Storage) | Acc], Tasks).

```

---

### Assign Dock

- This predicate is used to verify the availability of docks for the schedule.

```prolog
assign_dock(Start, End, Dock) :-
    dock(Dock),
    \+ dock_occupied(Dock, Start, End).

dock_occupied(Dock, Start, End) :-
    task(_, Start2, End2, Dock, _, _, _),
    overlap(Start, End, Start2, End2).
```

---

### Assign Crane

- This predicate is used to verify the availability of crane for the schedule.

```prolog
assign_crane(Start, End, Crane) :-
    crane(Crane, From, To),
    Start >= From,
    End =< To,
    \+ crane_occupied(Crane, Start, End).
    
crane_occupied(Crane, Start, End) :-
    task(_, S2, E2, _, Crane, _, _),
    overlap(Start, End, S2, E2).
```

---

### Assign Staff

- This predicate is used to verify the availability of staff for the schedule.

```prolog
assign_staff(Start, End, Staff):-
    staff(Staff, _Role, From, To),
    Start >= From,
    End =< To,
    \+ staff_occupied(Staff, Start, End).
    
staff_occupied(Staff, Start, End):-
    task(_, S2, E2, _, _, Staff, _),
    overlap(Start, End, S2, E2).
```

---

### Assign Storage Area

- This predicate is used to verify the availability of staff for the schedule. Only one storage area is considered.

```prolog
assign_storage(storage1).
```
---

### Schedule Vessels

- This predicate is used to do the daily schedule for a set of vessels.

```prolog
schedule_vessels(VesselList, BestTasks) :-
    findall(Delay-Tasks,
        (
            permutation(VesselList, Order),
            sequence_temporization(Order, SeqTriplets),
            try_allocate_sequence(SeqTriplets, Tasks), % apenas succeeds se alocação for possível
            sum_delays(SeqTriplets, Delay)
        ),
        Solutions),
    best_from(Solutions, BestTasks).
```
---