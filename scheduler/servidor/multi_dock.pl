
:- module(multi_dock, [
    schedule_multi_dock_from_json/2,           % +JsonDict, -ResultDict
    schedule_multi_dock_with_optimization/2    % +JsonDict, -ResultDict (com realocação)
]).

:- use_module(logic, [schedule_from_json_dict/2]).

%-----------------------------------------------
%   MAIN ENTRY POINT
%-----------------------------------------------

% schedule_multi_dock_from_json(+InputDict, -ResultDict)
% Processa multiplas docks independentemente
schedule_multi_dock_from_json(InputDict, ResultDict) :-
    % Extrai metodo global (ou default)
    (   get_dict(method, InputDict, GlobalMethod)
    ;   GlobalMethod = "auto"
    ),
    
    % Extrai timeLimitSeconds global (ou default)
    (   get_dict(timeLimitSeconds, InputDict, GlobalTimeLimit)
    ;   GlobalTimeLimit = 1.0
    ),
    
    % Extrai lista de docks
    get_dict(docks, InputDict, DocksList),
    
    % Valida que existem docks
    validate_docks_list(DocksList),
    
    % Processa cada dock independentemente
    get_time(StartTime),
    maplist(schedule_single_dock(GlobalMethod, GlobalTimeLimit), DocksList, DockResults),
    get_time(EndTime),
    TotalTimeMs is (EndTime - StartTime) * 1000,
    
    % Agrega estatísticas globais
    aggregate_dock_results(DockResults, AggregatedStats),
    
    % Constrói resultado final
    length(DocksList, NumDocks),
    ResultDict = _{
        success: true,
        method: GlobalMethod,
        totalDocks: NumDocks,
        totalComputationTimeMs: TotalTimeMs,
        aggregatedStats: AggregatedStats,
        dockResults: DockResults
    }.

%-----------------------------------------------
%   SCHEDULE INDIVIDUAL DOCK
%-----------------------------------------------

% schedule_single_dock(+GlobalMethod, +GlobalTimeLimit, +DockDict, -DockResult)
% Processa uma única dock usando o scheduler single-dock existente
schedule_single_dock(GlobalMethod, GlobalTimeLimit, DockDict, DockResult) :-
    % Extrai informações obrigatórias da dock
    get_dict(dockId, DockDict, DockId),
    get_dict(size, DockDict, DockSize),
    get_dict(cranes, DockDict, MaxCranes),
    get_dict(vessels, DockDict, Vessels),
    
    % Método específico da dock ou usa global
    (   get_dict(method, DockDict, DockMethod)
    ;   DockMethod = GlobalMethod
    ),
    
    % MultiCranes específico da dock ou default
    (   get_dict(multiCranes, DockDict, MultiCranes)
    ;   MultiCranes = 1
    ),
    
    % TimeLimit específico da dock ou usa global
    (   get_dict(timeLimitSeconds, DockDict, DockTimeLimit)
    ;   DockTimeLimit = GlobalTimeLimit
    ),
    
    % Valida configuração da dock
    validate_dock_config(DockId, DockSize, MaxCranes, MultiCranes, Vessels),
    
    % Cria input para logic.pl (single-dock scheduler)
    SingleDockInput = _{
        method: DockMethod,
        multiCranes: MultiCranes,
        timeLimitSeconds: DockTimeLimit,
        vessels: Vessels
    },
    
    % Chama scheduler single-dock (suprime logs de format para não interferir com HTTP)
    catch(
        with_output_to(atom(_), 
            schedule_from_json_dict(SingleDockInput, RawScheduleResult)
        ),
        Error,
        handle_dock_error(DockId, Error, RawScheduleResult)
    ),
    
    % Remove campos problemáticos para HTTP/JSON
    (   del_dict(message, RawScheduleResult, _, ScheduleResult)
    ;   ScheduleResult = RawScheduleResult
    ),
    
    % Enriquece resultado com metadados da dock
    length(Vessels, VesselCount),
    DockResult = _{
        dockId: DockId,
        dockSize: DockSize,
        maxCranes: MaxCranes,
        vesselCount: VesselCount,
        methodUsed: DockMethod,
        schedule: ScheduleResult
    }.

%-----------------------------------------------
%   VALIDATION
%-----------------------------------------------

% Valida que a lista de docks não está vazia
validate_docks_list([]) :-
    throw(error(invalid_input, 
                context(validate_docks_list/1, 
                       'Docks list cannot be empty'))).
validate_docks_list([_|_]).

% Valida configuração individual de uma dock
validate_dock_config(DockId, DockSize, MaxCranes, MultiCranes, Vessels) :-
    % Verifica ID válido
    (   atom(DockId) ; string(DockId) ),
    
    % Verifica size positivo
    number(DockSize),
    DockSize > 0,
    
    % Verifica número de gruas
    integer(MaxCranes),
    MaxCranes > 0,
    
    % Verifica compatibilidade multiCranes
    validate_crane_capacity(MaxCranes, MultiCranes),
    
    % Verifica que há vessels
    is_list(Vessels),
    Vessels \= [],
    
    !.

validate_dock_config(DockId, _, _, _, _) :-
    format(atom(Msg), 'Invalid configuration for dock: ~w', [DockId]),
    throw(error(invalid_dock_config, 
                context(validate_dock_config/5, Msg))).

% Valida capacidade de gruas vs multiCranes
validate_crane_capacity(_, 0) :- !.  % Single crane mode - always OK

validate_crane_capacity(MaxCranes, 1) :-  % Multi-crane mode
    MaxCranes >= 1,
    !.

validate_crane_capacity(MaxCranes, MultiCranes) :-
    format(atom(Msg), 
           'Invalid multiCranes (~w) for dock with ~w cranes', 
           [MultiCranes, MaxCranes]),
    throw(error(invalid_crane_config,
                context(validate_crane_capacity/2, Msg))).

%-----------------------------------------------
%   ERROR HANDLING
%-----------------------------------------------

% Trata erros durante o scheduling de uma dock
handle_dock_error(DockId, Error, ErrorResult) :-
    format(atom(ErrorMsg), 'Error scheduling dock ~w: ~w', [DockId, Error]),
    ErrorResult = _{
        success: false,
        error: ErrorMsg,
        totalDelay: -1,
        computationTime: 0
    }.

%-----------------------------------------------
%   AGGREGATION
%-----------------------------------------------

% aggregate_dock_results(+DockResults, -AggregatedStats)
% Calcula estatísticas agregadas de todas as docks
aggregate_dock_results(DockResults, AggregatedStats) :-
    % Total de navios processados
    maplist(get_vessel_count, DockResults, VesselCounts),
    sum_list(VesselCounts, TotalVessels),
    
    % Total delay agregado (só soma delays válidos 0)
    maplist(get_total_delay, DockResults, Delays),
    include(is_valid_delay, Delays, ValidDelays),
    sum_list(ValidDelays, TotalDelay),
    
    % Tempo medio de computação por dock
    maplist(get_computation_time, DockResults, Times),
    sum_list(Times, SumTimes),
    length(DockResults, NumDocks),
    (   NumDocks > 0
    ->  AvgTime is SumTimes / NumDocks
    ;   AvgTime = 0
    ),
    
    % Gruas ótimas por dock (quando multiCranes=1)
    findall(_{dockId: DockId, optimalCranes: OptimalK}, 
            (   member(DR, DockResults),
                get_dict(dockId, DR, DockId),
                get_dict(schedule, DR, Schedule),
                get_dict(optimalCranes, Schedule, OptimalK)
            ),
            OptimalCranesList),
    
    % Métodos usados por dock
    findall(_{dockId: DockId, method: Method},
            (   member(DR, DockResults),
                get_dict(dockId, DR, DockId),
                get_dict(schedule, DR, Schedule),
                get_dict(algorithmUsed, Schedule, Method)
            ),
            MethodsList),
    
    AggregatedStats = _{
        totalVessels: TotalVessels,
        totalDelay: TotalDelay,
        averageComputationTimeMs: AvgTime,
        optimalCranesPerDock: OptimalCranesList,
        methodsUsedPerDock: MethodsList
    }.

% Helpers para extrair valores dos resultados
get_vessel_count(DockResult, Count) :-
    get_dict(vesselCount, DockResult, Count).

get_total_delay(DockResult, Delay) :-
    get_dict(schedule, DockResult, Schedule),
    (   get_dict(totalDelay, Schedule, Delay)
    ;   Delay = -1  % Error case
    ).

% Filtra delays válidos (>= 0)
is_valid_delay(Delay) :- Delay >= 0.

get_computation_time(DockResult, Time) :-
    get_dict(schedule, DockResult, Schedule),
    (   get_dict(computationTime, Schedule, Time)
    ;   Time = 0  % Error case
    ).


%-----------------------------------------------
%   ENTRY POINT COM OTIMIZAÇÃO
%-----------------------------------------------

% schedule_multi_dock_with_optimization(+InputDict, -ResultDict)
% Versão com realocação inteligente de vessels
schedule_multi_dock_with_optimization(InputDict, ResultDict) :-
    % Extrai configurações globais
    (   get_dict(method, InputDict, GlobalMethod)
    ;   GlobalMethod = "auto"
    ),
    (   get_dict(timeLimitSeconds, InputDict, GlobalTimeLimit)
    ;   GlobalTimeLimit = 1.0
    ),
    
    % Extrai lista de docks
    get_dict(docks, InputDict, DocksList),
    validate_docks_list(DocksList),
    
    % FASE 1: Detectar conflitos e criar lista de rejeitados
    % format('~n[PHASE 1] Analyzing vessel conflicts...~n'),
    detect_conflicts_all_docks(DocksList, DocksWithConflicts, RejectedVessels),
    
    % FASE 2: Realocar rejeitados em outras docks
    length(RejectedVessels, NumRejected),
    % format('[PHASE 2] Reallocating ~w rejected vessels...~n', [NumRejected]),
    reallocate_rejected_vessels(RejectedVessels, DocksWithConflicts, OptimizedDocks),
    
    % FASE 3: Executar scheduling normal nas docks otimizadas
    % format('[PHASE 3] Running scheduling algorithms...~n'),
    get_time(StartTime),
    maplist(schedule_single_dock(GlobalMethod, GlobalTimeLimit), OptimizedDocks, DockResults),
    get_time(EndTime),
    TotalTimeMs is (EndTime - StartTime) * 1000,
    
    % Agrega resultados
    aggregate_dock_results(DockResults, AggregatedStats),
    length(OptimizedDocks, NumDocks),
    
    ResultDict = _{
        success: true,
        method: GlobalMethod,
        totalDocks: NumDocks,
        totalComputationTimeMs: TotalTimeMs,
        optimization: _{
            vesselsRejected: NumRejected,
            vesselsReallocated: NumRejected
        },
        aggregatedStats: AggregatedStats,
        dockResults: DockResults
    }.

%-----------------------------------------------
%   FASE 1: DETECÇÃO DE CONFLITOS
%-----------------------------------------------

% detect_conflicts_all_docks(+DocksList, -DocksFiltered, -RejectedVessels)
% Para cada dock, detecta vessels que conflitam no intervalo otimista
detect_conflicts_all_docks(DocksList, DocksFiltered, AllRejected) :-
    maplist(detect_conflicts_single_dock, DocksList, DocksFiltered, RejectedPerDock),
    flatten(RejectedPerDock, AllRejected).

% detect_conflicts_single_dock(+DockDict, -DockFiltered, -Rejected)
% Caso especial: dock sem vessels
detect_conflicts_single_dock(DockDict, DockDict, []) :-
    get_dict(vessels, DockDict, []),
    !.

% Caso geral: dock com vessels
detect_conflicts_single_dock(DockDict, DockFiltered, Rejected) :-
    get_dict(dockId, DockDict, DockId),
    get_dict(vessels, DockDict, Vessels),
    get_dict(size, DockDict, DockSize),
    
    % Ordena vessels por arrival time (crucial para deteção correta)
    sort_vessels_by_arrival(Vessels, VesselsSorted),
    
    % Calcula intervalos otimistas para cada vessel
    maplist(calc_optimistic_interval(DockId, DockSize), VesselsSorted, VesselsWithIntervals),
    
    % Detecta conflitos (retorna wrappers com vessel original dentro)
    find_conflicting_vessels(VesselsWithIntervals, Accepted, Rejected),
    
    % Cria nova dock só com vessels aceites
    put_dict(vessels, DockDict, Accepted, DockFiltered),
    
    % Conta vessels
    length(Accepted, NumAccepted),
    length(Rejected, NumRejected).
    % format('  [~w] Accepted: ~w, Rejected: ~w~n', 
    %        [DockId, NumAccepted, NumRejected]).

% extract_vessels_from_wrappers(+Wrappers, -Vessels)
% Extrai os vessels originais dos wrappers usados na detecção de conflitos
extract_vessels_from_wrappers([], []) :- !.
extract_vessels_from_wrappers([Wrapper|Rest], [Vessel|RestVessels]) :-
    get_dict(vessel, Wrapper, Vessel),
    extract_vessels_from_wrappers(Rest, RestVessels).

% sort_vessels_by_arrival(+Vessels, -VesselsSorted)
sort_vessels_by_arrival([], []) :- !.
sort_vessels_by_arrival(Vessels, VesselsSorted) :-
    maplist(add_arrival_key, Vessels, Pairs),
    keysort(Pairs, SortedPairs),
    extract_vessels_from_pairs(SortedPairs, VesselsSorted).

add_arrival_key(Vessel, Arrival-Vessel) :-
    get_dict(arrival, Vessel, Arrival).

extract_vessels_from_pairs([], []).
extract_vessels_from_pairs([_-Vessel|Rest], [Vessel|RestVessels]) :-
    extract_vessels_from_pairs(Rest, RestVessels).

% calc_optimistic_interval(+DockId, +DockSize, +Vessel, -VesselWithInterval)
% Calcula intervalo otimista: [arrival, arrival + tempo_entrada_saida + (unload+load)/5]
calc_optimistic_interval(DockId, DockSize, Vessel, VesselWithInterval) :-
    get_dict(id, Vessel, VId),
    get_dict(arrival, Vessel, Arr),
    get_dict(departure, Vessel, Dep),
    get_dict(unload, Vessel, Unload),
    get_dict(load, Vessel, Load),
    
    % Tempo original total
    OriginalTotalTime is Dep - Arr,
    
    % Tempo de carga/descarga original
    OriginalLoadUnloadTime is Unload + Load,
    
    % Tempo de entrada/saída (não muda)
    EntryExitTime is OriginalTotalTime - OriginalLoadUnloadTime,
    
    % Tempo otimista de carga/descarga com 5 cranes
    OptimisticLoadUnloadTime is OriginalLoadUnloadTime / 5,
    
    % Tempo total otimista
    OptimisticTotalTime is EntryExitTime + OptimisticLoadUnloadTime,
    OptimisticEnd is Arr + OptimisticTotalTime,
    
    VesselWithInterval = _{
        vessel: Vessel,
        originalDockId: DockId,
        originalDockSize: DockSize,
        arrival: Arr,
        departure: Dep,
        optimisticEnd: OptimisticEnd
    }.

% find_conflicting_vessels(+VesselsWithIntervals, -Accepted, -Rejected)
% Identifica vessels que têm conflitos de entrada
find_conflicting_vessels(VesselsWithIntervals, Accepted, Rejected) :-
    find_conflicting_vessels(VesselsWithIntervals, [], [], Accepted, Rejected).

find_conflicting_vessels([], AccAcc, RejAcc, Accepted, Rejected) :-
    reverse(AccAcc, Accepted),
    reverse(RejAcc, Rejected).

find_conflicting_vessels([V|Rest], AccAcc, RejAcc, AcceptedOut, RejectedOut) :-
    get_dict(arrival, V, Arr),
    get_dict(optimisticEnd, V, OptEnd),
    
    % Verifica se V entra no intervalo otimista de algum vessel já aceite
    (   conflicts_with_accepted(V, AccAcc)
    ->  % V tem conflito com vessel já aceite → rejeitar V
        find_conflicting_vessels(Rest, AccAcc, [V|RejAcc], AcceptedOut, RejectedOut)
    ;   % V não tem conflito → aceitar V
        get_dict(vessel, V, VesselDict),
        find_conflicting_vessels(Rest, [VesselDict|AccAcc], RejAcc, AcceptedOut, RejectedOut)
    ).

% conflicts_with_accepted(+Vessel, +AcceptedVessels)
% Verifica se Vessel entra no intervalo otimista de algum vessel já aceite
conflicts_with_accepted(V, Accepted) :-
    get_dict(arrival, V, VArr),
    member(AccVessel, Accepted),
    get_dict(arrival, AccVessel, AccArr),
    get_dict(departure, AccVessel, AccDep),
    get_dict(unload, AccVessel, AccUnload),
    get_dict(load, AccVessel, AccLoad),
    % Calcula tempo otimista do vessel aceite (igual ao calc_optimistic_interval)
    AccOriginalTime is AccDep - AccArr,
    AccLoadUnloadTime is AccUnload + AccLoad,
    AccEntryExitTime is AccOriginalTime - AccLoadUnloadTime,
    AccOptimisticLoadUnload is AccLoadUnloadTime / 5,
    AccOptimisticTotal is AccEntryExitTime + AccOptimisticLoadUnload,
    AccOptEnd is AccArr + AccOptimisticTotal,
    % V chega durante o intervalo otimista do vessel aceite
    VArr > AccArr,
    VArr < AccOptEnd,
    !.

% has_conflict_with_any - DEPRECATED, mantido para compatibilidade
has_conflict_with_any(V, Others, Accepted) :-
    conflicts_with_accepted(V, Accepted).

%-----------------------------------------------
%   FASE 2: REALOCAÇÃO DE REJEITADOS
%-----------------------------------------------

% reallocate_rejected_vessels(+Rejected, +Docks, -OptimizedDocks)
% Tenta realocar vessels rejeitados em outras docks
reallocate_rejected_vessels([], Docks, Docks) :- !.

reallocate_rejected_vessels(Rejected, DocksIn, DocksOut) :-
    % REGRA 1: Se existe dock vazia, todos rejeitados vão para lá
    (   find_empty_dock(DocksIn, EmptyDock)
    ->  % format('  → Found empty dock: ~w, assigning all rejected vessels~n', 
        %        [EmptyDock.dockId]),
        assign_all_to_dock(Rejected, EmptyDock, DocksIn, DocksOut)
    ;   % REGRA 2: Tentar alocar individualmente
        % format('  → No empty dock, reallocating individually...~n'),
        reallocate_individually(Rejected, DocksIn, DocksOut)
    ).

% find_empty_dock(+Docks, -EmptyDock)
find_empty_dock(Docks, EmptyDock) :-
    member(Dock, Docks),
    get_dict(vessels, Dock, Vessels),
    Vessels = [],
    EmptyDock = Dock.

% assign_all_to_dock(+Rejected, +EmptyDock, +Docks, -UpdatedDocks)
assign_all_to_dock(Rejected, EmptyDock, DocksIn, DocksOut) :-
    get_dict(dockId, EmptyDock, TargetId),
    % Extrai vessels originais dos wrappers
    maplist([VInfo, V]>>(get_dict(vessel, VInfo, V)), Rejected, VesselsList),
    % Atualiza dock vazia com todos rejeitados
    maplist(update_dock_if_match(TargetId, VesselsList), DocksIn, DocksOut).

update_dock_if_match(TargetId, NewVessels, DockIn, DockOut) :-
    get_dict(dockId, DockIn, DockId),
    (   DockId = TargetId
    ->  put_dict(vessels, DockIn, NewVessels, DockOut)
    ;   DockOut = DockIn
    ).

% reallocate_individually(+Rejected, +Docks, -UpdatedDocks)
reallocate_individually(Rejected, DocksIn, DocksOut) :-
    foldl(reallocate_one_vessel, Rejected, DocksIn, DocksOut).

% reallocate_one_vessel(+VesselInfo, +DocksIn, -DocksOut)
reallocate_one_vessel(VesselInfo, DocksIn, DocksOut) :-
    get_dict(vessel, VesselInfo, Vessel),
    get_dict(originalDockId, VesselInfo, OriginalId),
    get_dict(originalDockSize, VesselInfo, MinSize),
    get_dict(id, Vessel, VId),
    
    % Tenta encontrar dock compatível (size >= original)
    findall(Dock-Delay, 
            compatible_dock_with_delay(Vessel, MinSize, OriginalId, Dock, DocksIn, Delay),
            Candidates),
    
    (   Candidates = []
    ->  % Nenhuma dock compatível → fica na original
        % format('    [~w] No compatible dock, keeping in original~n', [VId]),
        add_vessel_to_dock(Vessel, OriginalId, DocksIn, DocksOut)
    ;   % Escolhe dock com menor atraso
        sort(2, @=<, Candidates, [BestDock-BestDelay|_]),
        get_dict(dockId, BestDock, BestId),
        % format('    [~w] → Dock ~w (estimated delay: ~w)~n', [VId, BestId, BestDelay]),
        add_vessel_to_dock(Vessel, BestId, DocksIn, DocksOut)
    ).

% compatible_dock_with_delay(+Vessel, +MinSize, +ExcludeId, -Dock, +AllDocks, -EstimatedDelay)
compatible_dock_with_delay(Vessel, MinSize, ExcludeId, Dock, AllDocks, EstimatedDelay) :-
    member(Dock, AllDocks),
    get_dict(dockId, Dock, DockId),
    DockId \= ExcludeId,  % Não usar dock original
    get_dict(size, Dock, DockSize),
    DockSize >= MinSize,  % Tamanho suficiente
    
    % Estima atraso (simplificado: conta overlaps)
    get_dict(vessels, Dock, ExistingVessels),
    get_dict(arrival, Vessel, Arr),
    get_dict(departure, Vessel, Dep),
    count_overlaps(Arr, Dep, ExistingVessels, EstimatedDelay).

% count_overlaps(+Arr, +Dep, +Vessels, -Overlaps)
count_overlaps(Arr, Dep, Vessels, Overlaps) :-
    findall(1, 
            (member(V, Vessels),
             get_dict(arrival, V, VA),
             get_dict(departure, V, VD),
             \+ (Dep =< VA ; Arr >= VD)),  % Overlap exists
            OverlapList),
    length(OverlapList, Overlaps).

% add_vessel_to_dock(+Vessel, +DockId, +DocksIn, -DocksOut)
add_vessel_to_dock(Vessel, TargetId, DocksIn, DocksOut) :-
    maplist(add_vessel_if_match(Vessel, TargetId), DocksIn, DocksOut).

add_vessel_if_match(Vessel, TargetId, DockIn, DockOut) :-
    get_dict(dockId, DockIn, DockId),
    (   DockId = TargetId
    ->  get_dict(vessels, DockIn, Vessels),
        append(Vessels, [Vessel], NewVessels),
        put_dict(vessels, DockIn, NewVessels, DockOut)
    ;   DockOut = DockIn
    ).
