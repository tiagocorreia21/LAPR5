% logic.pl
:- module(logic, [
    schedule_from_json_dict/2    % +DictIn, -ResultDict
]).

:- use_module('../us_431/us_431', [ga_schedule/3, clear_ga_data/0]).

:- dynamic vessel/5.
:- dynamic task/7.
:- dynamic dock/1.
:- dynamic crane/3.
:- dynamic staff/4.
:- dynamic storage/1.

%-----------------------------------------------
%   UC 4.3.2 AUTO SELECTION POLICY CONFIGURATION
%-----------------------------------------------
% Based on local benchmark results:
% - Bruteforce: N<=8 feasible (~0.32s at N=8)
% - Genetic: 5-25ms for N=10-50
% - Heuristics: <1ms but quality varies

% Policy constants (configurable)
auto_time_tiny_threshold(0.01).        % T <= 0.01s → heuristic
auto_bruteforce_max_n(8).              % N <= 8 for bruteforce
auto_bruteforce_min_time(0.40).        % T >= 0.40s required for bruteforce
auto_genetic_min_n(20).                % N >= 20 → genetic

% Default time limit if not specified in request
default_time_limit_seconds(1.0).

%-----------------------------------------------
%   TEMPORIZAÇÃO E ATRASOS 
%-----------------------------------------------

sequence_temporization(LV, SeqTriplets):-
    sequence_temporization1(0, LV, SeqTriplets).

sequence_temporization1(_, [], []).
sequence_temporization1(EndPrevSeq, [V|LV], [(V,TInUnload,TEndLoad)|SeqTriplets]):-
    vessel(V,TIn,_,TUnload,TLoad),
    ( TIn > EndPrevSeq,!
        ,TInUnload is TIn
    ;   TInUnload is EndPrevSeq+1
    ),
    TEndLoad is TInUnload + TUnload + TLoad - 1,
    sequence_temporization1(TEndLoad, LV, SeqTriplets).

sum_delays([],0).

sum_delays([(V,_,TEndLoad)|LV],S):-
    vessel(V,_,TDep,_,_),
    TPossibleDep is TEndLoad+1,
    ( TPossibleDep > TDep ->
        SV is TPossibleDep-TDep
    ;   SV is 0
    ),
    sum_delays(LV,SLV),
    S is SV+SLV.

%-----------------------------------------------
%   HEURÍSTICAS: eat (chega primeiro) e spt (demora menos)
%-----------------------------------------------

% Method = eat | spt
heuristic_schedule(Method, SeqTriplets, TotalDelay, TimeMs) :-
    get_time(Ti),
    findall(V, vessel(V,_,_,_,_), LV),
    heuristic_order(Method, LV, Ordered),
    sequence_temporization(Ordered, SeqTriplets),
    sum_delays(SeqTriplets, TotalDelay),
    get_time(Tf),
    TimeMs is (Tf - Ti) * 1000.

%-----------------------------------------------
%   BRUTE-FORCE: permutação exaustiva para solução ótima
%-----------------------------------------------

% bruteforce_schedule(+Method, -SeqTriplets, -TotalDelay, -TimeMs)
% Explora todas as permutações de navios para encontrar a sequência ótima.
% AVISO: Complexidade O(n!). Recomendado apenas para n ≤ 8 navios.
bruteforce_schedule(_Method, SeqTriplets, TotalDelay, TimeMs) :-
    get_time(Ti),
    findall(V, vessel(V,_,_,_,_), LV),
    
    % Verificar limite de segurança
    length(LV, N),
    ( N > 10 ->
        % Fallback para heurística se problema for muito grande
        format(atom(Msg), 'Brute-force aborted: ~w vessels exceeds safety limit (10). Using EAT heuristic instead.', [N]),
        write(Msg), nl,
        heuristic_order(eat, LV, Ordered),
        sequence_temporization(Ordered, SeqTriplets),
        sum_delays(SeqTriplets, TotalDelay)
    ;
        % Proceder com força bruta
        bruteforce_optimal(LV, SeqTriplets, TotalDelay)
    ),
    
    get_time(Tf),
    TimeMs is (Tf - Ti) * 1000.

% bruteforce_optimal(+VesselList, -BestSeq, -MinDelay)
% Encontra a sequência ótima explorando todas as permutações.
bruteforce_optimal(VesselList, BestSeq, MinDelay) :-
    findall(Delay-Seq,
        (
            permutation(VesselList, Order),
            sequence_temporization(Order, Seq),
            sum_delays(Seq, Delay)
        ),
        Solutions),
    best_solution(Solutions, BestSeq, MinDelay).

% best_solution(+Solutions, -BestSeq, -MinDelay)
% Extrai a melhor solução da lista de soluções.
best_solution([], [], 0).
best_solution(Solutions, BestSeq, MinDelay) :-
    sort(Solutions, [MinDelay-BestSeq | _]).

% escolher heurística
heuristic_order(eat, LV, Ordered) :-
    sort_by_key(arrival_key, LV, Ordered).

heuristic_order(spt, LV, Ordered) :-
    sort_by_key(proc_time_key, LV, Ordered).

% key para EAT: tempo de chegada
arrival_key(V, A) :-
    vessel(V, A, _, _, _).

% key para SPT: tempo total de operação
proc_time_key(V, K) :-
    vessel(V, _, _, Un, Lo),
    K is Un + Lo.

%-----------------------------------------------
%   Ordenação por inserção baseada numa key
%-----------------------------------------------

sort_by_key(_KeyPred, [], []).
sort_by_key(KeyPred, [V|T], Sorted) :-
    sort_by_key(KeyPred, T, TailSorted),
    insert_by_key(KeyPred, V, TailSorted, Sorted).

insert_by_key(_KeyPred, V, [], [V]).
insert_by_key(KeyPred, V, [W|Ws], [V,W|Ws]) :-
    call(KeyPred, V, KV),
    call(KeyPred, W, KW),
    KV =< KW.
insert_by_key(KeyPred, V, [W|Ws], [W|Rest]) :-
    call(KeyPred, V, KV),
    call(KeyPred, W, KW),
    KV > KW,
    insert_by_key(KeyPred, V, Ws, Rest).

%-----------------------------------------------
%   Modificação para diversas cranes
%-----------------------------------------------

% Trabalho total de um navio = unload + load
vessel_work(V, Work) :-
    vessel(V, _, _, Un, Lo),
    Work is Un + Lo.

% Duração efetiva com K gruas: ceil(Work / K)
duration_with_cranes(V, K, Dur) :-
    vessel_work(V, Work),
    Dur is (Work + K - 1) // K.

% sequence_temporization_k(+K, +LV, -SeqTriplets)
% LV = lista de navios na ordem
sequence_temporization_k(K, LV, SeqTriplets) :-
    sequence_temporization_k1(0, K, LV, SeqTriplets).

sequence_temporization_k1(_, _, [], []).

sequence_temporization_k1(EndPrevSeq, K, [V|LV], [(V,TStart,TEnd)|SeqTriplets]) :-
    vessel(V, TIn, _, _, _),
    (   TIn > EndPrevSeq, !,
        TStart is TIn
    ;   TStart is EndPrevSeq + 1
    ),
    duration_with_cranes(V, K, Dur),
    TEnd is TStart + Dur - 1,
    sequence_temporization_k1(TEnd, K, LV, SeqTriplets).

my_append([], L, L).
my_append([H|T], L, [H|R]) :-
    my_append(T, L, R).

% plan_for_k(+Method, +K, -SeqK, -DelayK)
plan_for_k(Method, K, SeqK, DelayK) :-
    % obter lista de navios
    findall(V, vessel(V,_,_,_,_), LV),
    % ordenar pela heurística (eat/spt)
    heuristic_order(Method, LV, Ordered),
    % temporização com K gruas
    sequence_temporization_k(K, Ordered, SeqK),
    % atraso total
    sum_delays(SeqK, DelayK).

% Caso 0: já passámos MaxK -> devolve o que temos
schedule_cranes_from(_Method, K, MaxK, Acc, Acc) :-
    K > MaxK, !.

% Caso 1: DelayK == 0, paramos e devolvemos Acc1
schedule_cranes_from(Method, K, MaxK, Acc, ResultList) :-
    plan_for_k(Method, K, SeqK, DelayK),
    ScenarioK = _{
        cranes: K,
        seq: SeqK,
        totalDelay: DelayK
    },
    my_append(Acc, [ScenarioK], Acc1),
    DelayK == 0, !,
    ResultList = Acc1.

% Caso 2: DelayK \== 0, continuamos com K+1
schedule_cranes_from(Method, K, MaxK, Acc, ResultList) :-
    plan_for_k(Method, K, SeqK, DelayK),
    ScenarioK = _{
        cranes: K,
        seq: SeqK,
        totalDelay: DelayK
    },
    my_append(Acc, [ScenarioK], Acc1),
    DelayK \== 0,
    K1 is K + 1,
    schedule_cranes_from(Method, K1, MaxK, Acc1, ResultList).

% Wrapper: começa em K=1 com Acc vazio
multi_crane_schedule(Method, MaxK, ResultList) :-
    schedule_cranes_from(Method, 1, MaxK, [], ResultList).


%-----------------------------------------------
%   LIGAÇÃO JSON -> FACTOS -> HEURÍSTICA / MULTI-CRANE -> JSON
%-----------------------------------------------

% schedule_from_json_dict(+DictIn, -ResultDict)
% DictIn deve ter pelo menos:
% _{
%   method: "eat" ou "spt",
%   multiCranes: 0 ou 1,
%   vessels: [
%      _{id:..., arrival:..., departure:..., unload:..., load:...},
%      ...
%   ]
% }

schedule_from_json_dict(DictIn, ResultDict) :-
    % Limpar quaisquer vessels anteriores
    retractall(vessel(_,_,_,_,_)),

    % Ler method e flag multiCranes do JSON
    MethodRaw   = DictIn.method,
    MultiFlag   = DictIn.multiCranes,
    Vessels     = DictIn.vessels,
    
    % Extract GA parameters if present
    ( get_dict(gaParams, DictIn, GAParams) -> true ; GAParams = _{} ),
    
    % Extract time limit (UC 4.3.2)
    ( get_dict(timeLimitSeconds, DictIn, TimeLimitSeconds) -> true 
    ; default_time_limit_seconds(TimeLimitSeconds) ),

    normalize_method(MethodRaw, RequestedMethod),

    % Criar factos vessel/5 a partir da lista de dicts
    maplist(assert_vessel, Vessels),
    
    % Count vessels for AUTO selection
    length(Vessels, VesselCount),

    % Escolher estratégia em função de MultiFlag
    decide_schedule(MultiFlag, RequestedMethod, VesselCount, TimeLimitSeconds, GAParams, ResultDict).

%-------------------------------------------------
% Escolha entre single-crane e multi-crane 
%-------------------------------------------------

% multiCranes = 0 -> usar algoritmo normal (single crane)
decide_schedule(0, RequestedMethod, VesselCount, TimeLimitSeconds, GAParams, ResultDict) :-
    % Resolve method with AUTO/heuristic support
    resolve_method(RequestedMethod, VesselCount, TimeLimitSeconds, GAParams, ResolvedMethod, SelectionMeta),
    
    % Execute the resolved algorithm
    ( ResolvedMethod = heuristic ->
        % Heuristic best-of: run both EAT and SPT
        heuristic_best_of(AlgorithmUsed, SeqTriplets, TotalDelay, TimeMs, Candidates),
        % Add candidates to selection metadata
        SelectionMetaFinal = SelectionMeta.put(candidates, Candidates)
    ; ResolvedMethod = bruteforce ->
        bruteforce_schedule(ResolvedMethod, SeqTriplets, TotalDelay, TimeMs),
        AlgorithmUsed = bruteforce,
        SelectionMetaFinal = SelectionMeta
    ; ResolvedMethod = genetic ->
        genetic_schedule(GAParams, SeqTriplets, TotalDelay, TimeMs),
        AlgorithmUsed = genetic,
        SelectionMetaFinal = SelectionMeta
    ; % eat or spt explicitly
        heuristic_schedule(ResolvedMethod, SeqTriplets, TotalDelay, TimeMs),
        AlgorithmUsed = ResolvedMethod,
        SelectionMetaFinal = SelectionMeta
    ),
    
    % Log for auto/heuristic
    ( memberchk(RequestedMethod, [auto, heuristic]) ->
        log_selection(VesselCount, TimeLimitSeconds, RequestedMethod, AlgorithmUsed, 
                     SelectionMetaFinal.ruleApplied, TotalDelay, TimeMs)
    ; true ),
    
    seq_to_json_list(SeqTriplets, SeqJson),
    
    % Build response with traceability
    ( memberchk(RequestedMethod, [auto, heuristic]) ->
        ResultDict = _{
            mode: single_crane,
            algorithmRequested: RequestedMethod,
            algorithmUsed: AlgorithmUsed,
            selection: SelectionMetaFinal,
            totalDelay: TotalDelay,
            computationTime: TimeMs,
            sequence: SeqJson
        }
    ;   ResultDict = _{
            mode: single_crane,
            algorithmRequested: RequestedMethod,
            algorithmUsed: AlgorithmUsed,
            totalDelay: TotalDelay,
            computationTime: TimeMs,
            sequence: SeqJson
        }
    ).

% multiCranes = 1 -> usar algoritmo que aumenta cranes até delay = 0 (ou MaxK)
decide_schedule(1, RequestedMethod, VesselCount, TimeLimitSeconds, GAParams, ResultDict) :-
    MaxK = 5,
    % Resolve method
    resolve_method(RequestedMethod, VesselCount, TimeLimitSeconds, GAParams, ResolvedMethod, SelectionMeta),
    
    % Measure start time for multi-crane execution
    get_time(TiMulti),
    
    % Handle bruteforce + multiCranes special case (UC 4.3.2: Phase 1 minimal change)
    ( ResolvedMethod = bruteforce ->
        % Fallback to heuristic best-of
        RuleFinal = 'RULE_BRUTEFORCE_MULTI_UNSUPPORTED_FALLBACK',
        SelectionMetaFinal = SelectionMeta.put(ruleApplied, RuleFinal),
        multi_crane_heuristic_best_of(MaxK, AlgorithmUsed, Scenarios, Candidates),
        SelectionMetaFinal2 = SelectionMetaFinal.put(candidates, Candidates)
    ; ResolvedMethod = heuristic ->
        % Heuristic best-of for multi-crane: choose winner once
        multi_crane_heuristic_best_of(MaxK, AlgorithmUsed, Scenarios, Candidates),
        SelectionMetaFinal2 = SelectionMeta.put(candidates, Candidates)
    ; ResolvedMethod = genetic ->
        genetic_multi_crane_schedule(MaxK, GAParams, Scenarios),
        AlgorithmUsed = genetic,
        SelectionMetaFinal2 = SelectionMeta
    ; % eat or spt explicitly
        multi_crane_schedule(ResolvedMethod, MaxK, Scenarios),
        AlgorithmUsed = ResolvedMethod,
        SelectionMetaFinal2 = SelectionMeta
    ),
    
    % Measure end time for multi-crane execution
    get_time(TfMulti),
    MultiCraneTimeMs is (TfMulti - TiMulti) * 1000,
    
    % Log for auto/heuristic
    ( memberchk(RequestedMethod, [auto, heuristic]) ->
        % For multi-crane, log first scenario stats with real runtime
        (Scenarios = [FirstScenario|_] -> 
            FirstDelay = FirstScenario.totalDelay,
            log_selection(VesselCount, TimeLimitSeconds, RequestedMethod, AlgorithmUsed,
                         SelectionMetaFinal2.ruleApplied, FirstDelay, MultiCraneTimeMs)
        ; true)
    ; true ),
    
    scenarios_to_json(Scenarios, ScenariosJson),
    
    % Build response with traceability
    % Include selection metadata for auto/heuristic or when fallback occurred
    ( memberchk(RequestedMethod, [auto, heuristic]) ->
        ResultDict = _{
            mode: multi_crane,
            algorithmRequested: RequestedMethod,
            algorithmUsed: AlgorithmUsed,
            selection: SelectionMetaFinal2,
            maxCranesTried: MaxK,
            scenarios: ScenariosJson
        }
    ; RequestedMethod = bruteforce, memberchk(AlgorithmUsed, [eat, spt]) ->
        % Bruteforce fallback case: include selection metadata (algorithmUsed is eat or spt)
        ResultDict = _{
            mode: multi_crane,
            algorithmRequested: RequestedMethod,
            algorithmUsed: AlgorithmUsed,
            selection: SelectionMetaFinal2,
            maxCranesTried: MaxK,
            scenarios: ScenariosJson
        }
    ;   ResultDict = _{
            mode: multi_crane,
            algorithmRequested: RequestedMethod,
            algorithmUsed: AlgorithmUsed,
            maxCranesTried: MaxK,
            scenarios: ScenariosJson
        }
    ).

% (Opcional) Se quiseres ter um default caso não venha 0 nem 1:
% decide_schedule(_, Method, ResultDict) :-
%     decide_schedule(0, Method, ResultDict).

%-------------------------------------------------
% UC 4.3.2: MULTI-CRANE HEURISTIC BEST-OF
%-------------------------------------------------

% multi_crane_heuristic_best_of(+MaxK, -WinnerMethod, -Scenarios, -Candidates)
% Chooses best heuristic method ONCE, then runs multi-crane with that method
multi_crane_heuristic_best_of(MaxK, WinnerMethod, Scenarios, Candidates) :-
    % Decide winner method using K=1 comparison (or single-crane)
    plan_for_k(eat, 1, _, DelayEAT_K1),
    plan_for_k(spt, 1, _, DelaySPT_K1),
    
    % Measure time for tiebreaker (use heuristic_schedule for consistency)
    get_time(Ti_EAT),
    heuristic_schedule(eat, _, _, _TimeEAT),  % _ prefix to avoid singleton warning
    get_time(Tf_EAT),
    RealTimeEAT is (Tf_EAT - Ti_EAT) * 1000,
    
    get_time(Ti_SPT),
    heuristic_schedule(spt, _, _, _TimeSPT),  % _ prefix to avoid singleton warning
    get_time(Tf_SPT),
    RealTimeSPT is (Tf_SPT - Ti_SPT) * 1000,
    
    % Build candidates metadata with actual metrics
    CandidateEAT = _{method: eat, delay: DelayEAT_K1, time: RealTimeEAT},
    CandidateSPT = _{method: spt, delay: DelaySPT_K1, time: RealTimeSPT},
    Candidates = [CandidateEAT, CandidateSPT],
    
    % Pick winner: smaller delay, then smaller time, then default to EAT
    ( DelayEAT_K1 < DelaySPT_K1 ->
        WinnerMethod = eat
    ; DelayEAT_K1 > DelaySPT_K1 ->
        WinnerMethod = spt
    ; RealTimeEAT =< RealTimeSPT ->
        WinnerMethod = eat
    ;   WinnerMethod = spt
    ),
    
    % Now run multi-crane with the winner method only
    multi_crane_schedule(WinnerMethod, MaxK, Scenarios).

%-------------------------------------------------
% UC 4.3.2: LOGGING
%-------------------------------------------------

% log_selection(+VesselCount, +TimeLimitSeconds, +RequestedMethod, +AlgorithmUsed, 
%               +RuleApplied, +TotalDelay, +TimeMs)
log_selection(N, T, Requested, Used, Rule, Delay, TimeMs) :-
    format('[UC 4.3.2] N=~w, T=~ws, Requested=~w, Used=~w, Rule=~w, Delay=~w, Time=~3fms~n',
           [N, T, Requested, Used, Rule, Delay, TimeMs]).

%-------------------------------------------------
% Genetic Algorithm Integration
%-------------------------------------------------

% genetic_schedule(-SeqTriplets, -TotalDelay, -TimeMs)
% Single-crane genetic algorithm scheduling
genetic_schedule(SeqTriplets, TotalDelay, TimeMs) :-
    genetic_schedule(_{}, SeqTriplets, TotalDelay, TimeMs).

% genetic_schedule(+GAParams, -SeqTriplets, -TotalDelay, -TimeMs)
% Single-crane genetic algorithm scheduling with parameters
genetic_schedule(GAParams, SeqTriplets, TotalDelay, TimeMs) :-
    get_time(Ti),
    
    % Clear GA data and prepare
    us_431:clear_ga_data,
    
    % Create vessels in GA format with default dock and volume
    forall(
        vessel(VId, _Arrival, Departure, Unload, Load),
        assertz(us_431:vessel(VId, Unload, Load, Departure, default_dock, 100))
    ),
    
    % Create default dock with 1 crane
    assertz(us_431:dock(default_dock, 1, 10000)),
    
    % Run GA with provided or default parameters
    us_431:ga_schedule(GAParams, BestSolution, TotalDelay),
    
    % Convert GA solution to sequence triplets format
    normalize_and_convert_ga_solution(BestSolution, SeqTriplets),
    
    get_time(Tf),
    TimeMs is (Tf - Ti) * 1000.

% genetic_multi_crane_schedule(+MaxK, -Scenarios)
% Multi-crane genetic algorithm scheduling
genetic_multi_crane_schedule(MaxK, Scenarios) :-
    genetic_multi_crane_schedule(MaxK, _{}, Scenarios).

% genetic_multi_crane_schedule(+MaxK, +GAParams, -Scenarios)
genetic_multi_crane_schedule(MaxK, GAParams, Scenarios) :-
    genetic_cranes_from(1, MaxK, GAParams, [], Scenarios).

genetic_cranes_from(K, MaxK, _GAParams, Acc, Acc) :-
    K > MaxK, !.

genetic_cranes_from(K, MaxK, GAParams, Acc, ResultList) :-
    % Clear and setup GA for K cranes
    us_431:clear_ga_data,
    
    % Convert vessels to GA format
    forall(
        vessel(VId, _Arrival, Departure, Unload, Load),
        assertz(us_431:vessel(VId, Unload, Load, Departure, default_dock, 100))
    ),
    
    % Create dock with K cranes
    assertz(us_431:dock(default_dock, K, 10000)),
    
    % Run GA
    us_431:ga_schedule(GAParams, BestSolution, DelayK),
    
    % Convert solution to sequence triplets
    normalize_and_convert_ga_solution(BestSolution, SeqK),
    
    ScenarioK = _{
        cranes: K,
        seq: SeqK,
        totalDelay: DelayK
    },
    my_append(Acc, [ScenarioK], Acc1),
    
    % Stop if delay is 0, otherwise continue
    ( DelayK == 0, !,
        ResultList = Acc1
    ;   K1 is K + 1,
        genetic_cranes_from(K1, MaxK, GAParams, Acc1, ResultList)
    ).

% normalize_and_convert_ga_solution(+GASolution, -SeqTriplets)
% Convert GA solution format (list of Dock-VesselList pairs) to sequence triplets
normalize_and_convert_ga_solution(GASolution, SeqTriplets) :-
    us_431:normalize_individual(GASolution, ByDock),
    % Extract vessel sequence from docks (assuming single dock or concatenate all)
    extract_vessel_sequence(ByDock, VesselSequence),
    % Temporize the sequence
    sequence_temporization(VesselSequence, SeqTriplets).

% Extract vessel sequence from dock-based solution
extract_vessel_sequence([], []).
extract_vessel_sequence([_Dock-Vessels|Rest], AllVessels) :-
    extract_vessel_sequence(Rest, RestVessels),
    append(Vessels, RestVessels, AllVessels).

%-------------------------------------------------
% Converter sequências e cenários para JSON (conversao Multi Crane)
%-------------------------------------------------

% Converter sequência [(V,Start,End)|...] em lista de dicts
seq_to_json_list([], []).
seq_to_json_list([(V,Start,End)|T], [ _{id:V, start:Start, end:End} | JT]) :-
    seq_to_json_list(T, JT).

% Converter lista de cenários multi-crane para formato JSON-friendly
% Cada cenário S tem a forma:
% _{cranes:K, seq:SeqK, totalDelay:DelayK}
scenarios_to_json([], []).
scenarios_to_json([S|Ss], [SJ|SJs]) :-
    scenario_to_json(S, SJ),
    scenarios_to_json(Ss, SJs).

scenario_to_json(S, SJ) :-
    K      = S.cranes,
    Seq    = S.seq,
    TotalD = S.totalDelay,
    seq_to_json_list(Seq, SeqJson),
    SJ = _{
        cranes: K,
        totalDelay: TotalD,
        sequence: SeqJson
    }.

%-------------------------------------------------
% Inserir vessels e normalizar method
%-------------------------------------------------

assert_vessel(VObj) :-
    Id        = VObj.id,
    Arrival   = VObj.arrival,
    Departure = VObj.departure,
    Unload    = VObj.unload,
    Load      = VObj.load,
    assertz(vessel(Id, Arrival, Departure, Unload, Load)).

% Garante que o metodo é um atom válido: auto, heuristic, eat, spt, bruteforce, genetic
normalize_method(MethodRaw, Method) :-
    (   atom(MethodRaw)
    ->  Method = MethodRaw
    ;   string(MethodRaw)
    ->  atom_string(Method, MethodRaw)
    ;   % se vier porcaria, falha explicitamente
        fail
    ),
    % Validar que é um método reconhecido
    memberchk(Method, [auto, heuristic, eat, spt, bruteforce, genetic]).

%-------------------------------------------------
% UC 4.3.2: AUTO SELECTION POLICY
%-------------------------------------------------

% select_auto_algorithm(+N, +TimeLimitSeconds, -Algorithm, -RuleApplied)
% Applies rule-based policy to select optimal algorithm

select_auto_algorithm(N, T, Algorithm, RuleApplied) :-
    auto_time_tiny_threshold(TinyT),
    auto_bruteforce_max_n(MaxBruteN),
    auto_bruteforce_min_time(MinBruteT),
    auto_genetic_min_n(MinGenN),
    
    ( T =< TinyT ->
        Algorithm = heuristic,
        RuleApplied = 'RULE_TIME_TINY'
    ; N =< MaxBruteN, T >= MinBruteT ->
        Algorithm = bruteforce,
        RuleApplied = 'RULE_SMALL_OPTIMAL'
    ; N >= MinGenN ->
        Algorithm = genetic,
        RuleApplied = 'RULE_LARGE_GENETIC'
    ;   Algorithm = heuristic,
        RuleApplied = 'RULE_DEFAULT_HEURISTIC'
    ).

%-------------------------------------------------
% UC 4.3.2: HEURISTIC BEST-OF MODE
%-------------------------------------------------

% heuristic_best_of(-BestMethod, -SeqTriplets, -TotalDelay, -TimeMs, -Candidates)
% Runs both EAT and SPT, returns the best result

heuristic_best_of(BestMethod, SeqTriplets, TotalDelay, TimeMs, Candidates) :-
    % Run EAT
    heuristic_schedule(eat, SeqEAT, DelayEAT, TimeEAT),
    CandidateEAT = _{method: eat, delay: DelayEAT, time: TimeEAT},
    
    % Run SPT
    heuristic_schedule(spt, SeqSPT, DelaySPT, TimeSPT),
    CandidateSPT = _{method: spt, delay: DelaySPT, time: TimeSPT},
    
    Candidates = [CandidateEAT, CandidateSPT],
    
    % Pick the best: smaller delay, then smaller time, then default to EAT
    ( DelayEAT < DelaySPT ->
        BestMethod = eat, SeqTriplets = SeqEAT, TotalDelay = DelayEAT, TimeMs = TimeEAT
    ; DelayEAT > DelaySPT ->
        BestMethod = spt, SeqTriplets = SeqSPT, TotalDelay = DelaySPT, TimeMs = TimeSPT
    ; TimeEAT =< TimeSPT ->
        BestMethod = eat, SeqTriplets = SeqEAT, TotalDelay = DelayEAT, TimeMs = TimeEAT
    ;   BestMethod = spt, SeqTriplets = SeqSPT, TotalDelay = DelaySPT, TimeMs = TimeSPT
    ).

%-------------------------------------------------
% UC 4.3.2: UNIFIED METHOD RESOLUTION
%-------------------------------------------------

% resolve_method(+RequestedMethod, +VesselCount, +TimeLimitSeconds, +GAParams, 
%                -AlgorithmUsed, -SelectionMetadata)
% Central predicate that resolves requested method to actual algorithm to execute
% Returns algorithm and metadata for traceability

resolve_method(auto, N, T, _GAParams, AlgorithmUsed, SelectionMeta) :- !,
    select_auto_algorithm(N, T, AlgorithmFamily, RuleApplied),
    % If auto selects heuristic, we run best-of
    ( AlgorithmFamily = heuristic ->
        AlgorithmUsed = heuristic,  % Will be resolved to eat/spt later
        SelectionMeta = _{
            vesselCount: N,
            timeLimitSeconds: T,
            ruleApplied: RuleApplied,
            algorithmFamily: heuristic
        }
    ;   AlgorithmUsed = AlgorithmFamily,
        SelectionMeta = _{
            vesselCount: N,
            timeLimitSeconds: T,
            ruleApplied: RuleApplied,
            algorithmFamily: AlgorithmFamily
        }
    ).

resolve_method(heuristic, N, T, _GAParams, heuristic, SelectionMeta) :- !,
    % Heuristic best-of mode
    SelectionMeta = _{
        vesselCount: N,
        timeLimitSeconds: T,
        ruleApplied: 'RULE_HEURISTIC_BEST_OF',
        algorithmFamily: heuristic
    }.

resolve_method(ExplicitMethod, N, T, _GAParams, ExplicitMethod, SelectionMeta) :-
    % Explicit method: eat, spt, bruteforce, genetic
    memberchk(ExplicitMethod, [eat, spt, bruteforce, genetic]),
    SelectionMeta = _{
        vesselCount: N,
        timeLimitSeconds: T,
        ruleApplied: 'RULE_EXPLICIT',
        algorithmFamily: ExplicitMethod
    }.

