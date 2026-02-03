:- dynamic task/7.

% Data

% vessels(ID, ArrivalTime, DepartureTime, UnloadingTime, LoadingTime)
vessel(v1,  8,  50, 6, 4).    % total 10h
vessel(v2, 12,  60, 5, 5).    % total 10h
vessel(v3,  5,  40, 4, 3).    % total  7h
vessel(v4, 10,  70, 6, 2).    % total  8h

% docks(ID)
dock(d1).
dock(d2).
dock(d3).
dock(d4).

% cranes(ID, AvailableFrom, AvailableTo)
crane(c1, 0, 100).
crane(c2, 0, 100).
crane(c3, 0, 100).
crane(c4, 0, 100).

% storage(ID)
storage(storage1).

% staff(StaffId, Role, AvailableFrom, AvailableTo)
staff(st1, crane_operator, 0, 100).
staff(st2, crane_operator, 0, 100).
staff(st3, crane_operator, 0, 100).
staff(st4, crane_operator, 0, 100).

%=======================================================================================================================

% task(VesselId, Start, End, DockId, CraneId, StaffId, StorageId).

%=======================================================================================================================

% Sequence Temporization

sequence_temporization(LV, SeqTriplets):-
		sequence_temporization1(0, LV, SeqTriplets).

sequence_temporization1(_, [], []).

sequence_temporization1(EndPrevSeq, [V|LV], [(V,TInUnload,TEndLoad)|SeqTriplets]):-
			vessel(V,TIn, _, TUnload, TLoad),
			 ( (TIn> EndPrevSeq,!, TInUnload is TIn); TInUnload is EndPrevSeq + 1),
		TEndLoad is TInUnload + TUnload + TLoad - 1,
		sequence_temporization1(TEndLoad, LV, SeqTriplets).

%=======================================================================================================================

% Sum Delays

sum_delays([],0).

sum_delays([(V, _, TEndLoad) | LV], S):-
		vessel(V, _, TDep, _, _), 
		TPossibleDep is TEndLoad + 1,
		( (TPossibleDep > TDep, !,SV is TPossibleDep - TDep); SV is 0),
		sum_delays(LV, SLV),
		S is SV + SLV.

%=======================================================================================================================

% Schedule Vessels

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

%=======================================================================================================================

% Best From

best_from([], []).
best_from(Solutions, BestTasks):-
    sort(Solutions, [_-BestTasks | _]).

%=======================================================================================================================

% Overlap

overlap(Start1, End1, Start2, End2):-
    Start1 =< End2,
    Start2 =< End1.

%=======================================================================================================================

% Duration (duration = Unload + load)

duration(Vessel, TotalDuration) :- 
    vessel(Vessel, _, _, Unload, Load), 
    TotalDuration is Unload + Load.

%=======================================================================================================================

% Try to Allocate Sequence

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

%=======================================================================================================================

% Assign Dock

assign_dock(Start, End, Dock) :-
    dock(Dock),
    \+ dock_occupied(Dock, Start, End).

dock_occupied(Dock, Start, End) :-
    task(_, Start2, End2, Dock, _, _, _),
    overlap(Start, End, Start2, End2).

%=======================================================================================================================

% Assign Crane

assign_crane(Start, End, Crane) :-
    crane(Crane, From, To),
    Start >= From,
    End =< To,
    \+ crane_occupied(Crane, Start, End).
    
crane_occupied(Crane, Start, End) :-
    task(_, S2, E2, _, Crane, _, _),
    overlap(Start, End, S2, E2).

%=======================================================================================================================

% Assign Staff

assign_staff(Start, End, Staff):-
    staff(Staff, _Role, From, To),
    Start >= From,
    End =< To,
    \+ staff_occupied(Staff, Start, End).
    
staff_occupied(Staff, Start, End):-
    task(_, S2, E2, _, _, Staff, _),
    overlap(Start, End, S2, E2).

%=======================================================================================================================

% because we are considering only 1 storage area
assign_storage(storage1).

%=======================================================================================================================

% Print Schedule

print_schedule([]) :- writeln('No tasks (empty solution).').
print_schedule(Tasks) :-
    forall(member(task(V,S,E,Dock,Crane,Staff,Storage), Tasks),
        (
         format('~w: Start=~w End=~w Dock=~w Crane=~w Staff=~w Storage=~w~n',
               [V,S,E,Dock,Crane,Staff,Storage])
        )).
        
%=======================================================================================================================
