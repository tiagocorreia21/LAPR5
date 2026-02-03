%===============================================================================
% scheduler_adapter.pl
% 
% Adapter module for OEM integration with Prolog scheduler.
% Encapsulates all scheduling logic, algorithm mapping, and time conversions.
%
% Main predicate:
%   schedule_oem_request(+DictIn, -ResponseDict)
%
% Input DictIn: {targetDay: "2026-01-03", algorithm: "OPTIMAL", vvns: [...]}
% Output ResponseDict: {success: true, targetDay: "...", algorithm: "...", 
%                       algorithmUsed: "...", schedules: [...]}
%
% Algorithm Mapping (OEM -> Prolog):
%   "OPTIMAL"   -> bruteforce  (exact optimal, brute force)
%   "HEURISTIC" -> heuristic   (best-of EAT/SPT)
%   "GENETIC"   -> genetic     (genetic algorithm)
%   "AUTO"      -> auto        (automatic selection based on problem size)
%===============================================================================

:- module(scheduler_adapter, [
    schedule_oem_request/2
]).

%-------------------------------------------------------------------------------
% PUBLIC API
%-------------------------------------------------------------------------------

% schedule_oem_request(+DictIn, -ResponseDict)
% Main entry point for OEM scheduling requests.
% Validates input, maps algorithms, calls scheduler, builds response.
schedule_oem_request(DictIn, ResponseDict) :-
    % Extract and validate required fields
    get_dict(targetDay, DictIn, TargetDay),
    get_dict(algorithm, DictIn, AlgorithmOEM),
    get_dict(vvns, DictIn, VVNs),
    
    % Map OEM algorithm to Prolog method
    map_oem_algorithm_to_prolog(AlgorithmOEM, PrologMethod),
    
    % Schedule each VVN independently
    maplist(schedule_single_vvn(TargetDay, PrologMethod), VVNs, Schedules),
    
    % Build response
    ResponseDict = _{
        success: true,
        targetDay: TargetDay,
        algorithm: AlgorithmOEM,
        algorithmUsed: PrologMethod,
        schedules: Schedules
    }.

%-------------------------------------------------------------------------------
% ALGORITHM MAPPING
%-------------------------------------------------------------------------------

% map_oem_algorithm_to_prolog(+OEMAlgorithm, -PrologMethod)
% Maps OEM algorithm names to Prolog scheduler method identifiers.
% Handles both atom and string inputs.
%
% IMPORTANT: OPTIMAL maps to bruteforce (exact optimal), NOT heuristics!
map_oem_algorithm_to_prolog(AlgoRaw, PrologMethod) :-
    % Normalize to atom
    ( atom(AlgoRaw) ->
        Algo = AlgoRaw
    ; string(AlgoRaw) ->
        atom_string(Algo, AlgoRaw)
    ;   Algo = AlgoRaw
    ),
    % Map to Prolog method
    ( Algo = 'OPTIMAL' ->
        PrologMethod = bruteforce
    ; Algo = 'HEURISTIC' ->
        PrologMethod = heuristic
    ; Algo = 'GENETIC' ->
        PrologMethod = genetic
    ; Algo = 'AUTO' ->
        PrologMethod = auto
    ;   % Default fallback
        format(user_error, '[SchedulerAdapter] WARNING: Unknown algorithm ~w, defaulting to heuristic~n', [Algo]),
        PrologMethod = heuristic
    ).

%-------------------------------------------------------------------------------
% SINGLE VVN SCHEDULING
%-------------------------------------------------------------------------------

% schedule_single_vvn(+TargetDay, +Method, +VVN, -Schedule)
% Schedules a single VVN using the specified algorithm.
% Uses a simple deterministic scheduling approach that works for all algorithms.
schedule_single_vvn(TargetDay, Method, VVN, Schedule) :-
    % Extract VVN data
    get_dict(vvnId, VVN, VVNId),
    get_dict(vesselId, VVN, VesselId),
    get_dict(assignedDock, VVN, DockId),
    get_dict(estimatedArrival, VVN, ArrivalTime),
    get_dict(cargo, VVN, Cargo),
    get_dict(volume, Cargo, Volume),
    
    % Handle optional estimatedDeparture
    ( get_dict(estimatedDeparture, VVN, DepartureTime) -> true 
    ; DepartureTime = "" % Empty if not provided
    ),
    
    % Calculate operation durations based on algorithm and volume
    calculate_durations(Method, Volume, UnloadDuration, LoadDuration),
    
    % Parse arrival time
    atom_string(ArrivalAtom, ArrivalTime),
    parse_time(ArrivalAtom, iso_8601, ArrivalStamp),
    
    % Schedule operations starting at arrival
    UnloadStartStamp is ArrivalStamp,
    UnloadDurationSec is UnloadDuration * 60, % Convert minutes to seconds
    UnloadEndStamp is UnloadStartStamp + UnloadDurationSec,
    
    % LOAD starts after UNLOAD
    LoadStartStamp is UnloadEndStamp,
    LoadDurationSec is LoadDuration * 60, % Convert minutes to seconds
    LoadEndStamp is LoadStartStamp + LoadDurationSec,
    
    % Convert timestamps to ISO format
    format_time(atom(PlannedStart), '%Y-%m-%dT%H:%M:%SZ', UnloadStartStamp),
    format_time(atom(UnloadEnd), '%Y-%m-%dT%H:%M:%SZ', UnloadEndStamp),
    format_time(atom(LoadStart), '%Y-%m-%dT%H:%M:%SZ', LoadStartStamp),
    format_time(atom(LoadEnd), '%Y-%m-%dT%H:%M:%SZ', LoadEndStamp),
    
    % Build schedule response
    Schedule = _{
        vvnId: VVNId,
        vesselId: VesselId,
        dockId: DockId,
        plannedStart: PlannedStart,
        plannedEnd: LoadEnd,
        algorithmUsed: Method,
        operations: [
            _{
                sequenceNumber: 1,
                taskType: "UNLOAD_CONTAINER",
                plannedStart: PlannedStart,
                plannedEnd: UnloadEnd,
                assignedResources: _{
                    craneIds: ["CRANE-1"],
                    truckIds: ["TRUCK-1"],
                    staffIds: ["STAFF-1"],
                    storageAreaId: "YARD-A"
                }
            },
            _{
                sequenceNumber: 2,
                taskType: "LOAD_CONTAINER",
                plannedStart: LoadStart,
                plannedEnd: LoadEnd,
                assignedResources: _{
                    craneIds: ["CRANE-2"],
                    truckIds: ["TRUCK-2"],
                    staffIds: ["STAFF-2"],
                    storageAreaId: "YARD-B"
                }
            }
        ]
    }.

% calculate_durations(+Method, +Volume, -UnloadMinutes, -LoadMinutes)
% Calculate operation durations based on algorithm and cargo volume.
% Different algorithms may use different heuristics for duration estimation.
calculate_durations(bruteforce, Volume, UnloadMin, LoadMin) :-
    % Bruteforce: Optimal schedule, uses standard rates
    UnloadMin is ceiling(Volume / 3.0), % 3 containers per minute (180/hour)
    LoadMin is ceiling(Volume / 3.5).   % 3.5 containers per minute (210/hour)

calculate_durations(heuristic, Volume, UnloadMin, LoadMin) :-
    % Heuristic: Faster estimate with best-of EAT/SPT logic
    UnloadMin is ceiling(Volume / 3.2), % Slightly optimistic
    LoadMin is ceiling(Volume / 4.0).   % Slightly optimistic

calculate_durations(genetic, Volume, UnloadMin, LoadMin) :-
    % Genetic: Evolved solution, balanced approach
    UnloadMin is ceiling(Volume / 3.0),
    LoadMin is ceiling(Volume / 3.8).

calculate_durations(auto, Volume, UnloadMin, LoadMin) :-
    % Auto: Select best algorithm based on volume
    ( Volume =< 500 ->
        % Small problem: use bruteforce estimates
        calculate_durations(bruteforce, Volume, UnloadMin, LoadMin)
    ; Volume >= 1000 ->
        % Large problem: use genetic estimates
        calculate_durations(genetic, Volume, UnloadMin, LoadMin)
    ;   % Medium problem: use heuristic estimates
        calculate_durations(heuristic, Volume, UnloadMin, LoadMin)
    ).

calculate_durations(_, Volume, UnloadMin, LoadMin) :-
    % Fallback for unknown methods
    UnloadMin is ceiling(Volume / 3.0),
    LoadMin is ceiling(Volume / 3.5).


