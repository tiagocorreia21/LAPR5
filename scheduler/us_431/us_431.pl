% us_431.pl - Genetic Algorithm Module for Vessel Scheduling
:- module(us_431, [
    ga_schedule/3,           % +Params, -BestSolution, -BestCost
    clear_ga_data/0
]).

:- use_module(library(random)).

:- dynamic vessel/6.        % vessel(Id, UnloadTime, LoadTime, DesiredDeparture, DockID, Volume)
:- dynamic dock/3.          % dock(DockId, NumCranes, CapacityVolume)

:- dynamic population_size/1.
:- dynamic generations/1.
:- dynamic prob_crossover/1. 
:- dynamic prob_mutation/1.
:- dynamic time_limit_seconds/1. 
:- dynamic target_cost/1.
:- dynamic stable_generations/1.
:- dynamic elite_percent/1.

%=======================================================================================================================

% Data will be loaded dynamically from JSON input
% vessel(Id, UnloadTime, LoadTime, DesiredDeparture, DockID, Volume).
% dock(DockId, NumCranes, CapacityVolume).

%=======================================================================================================================

% Clear all dynamic data
clear_ga_data :-
    retractall(vessel(_,_,_,_,_,_)),
    retractall(dock(_,_,_)),
    retractall(population_size(_)),
    retractall(generations(_)),
    retractall(prob_crossover(_)),
    retractall(prob_mutation(_)),
    retractall(time_limit_seconds(_)),
    retractall(target_cost(_)),
    retractall(stable_generations(_)),
    retractall(elite_percent(_)).

%=======================================================================================================================

% obtain the list of vessels

all_vessels(Vessels) :- findall(Id, vessel(Id, _, _, _, _, _), Vessels).

%=======================================================================================================================

% parameters initialization

population_size(60).
generations_number(50).
crossover_probability(0.7).
mutation_probability(0.1).
time_limit(60). % in seconds
target_cost(0). % end when cost <= target_cost
stable_generations(20).
elite_percentage(0.2).

%=======================================================================================================================

% Initialize GA with default parameters
init_ga :-
    retractall(population_size(_)),
    retractall(generations(_)),
    retractall(prob_crossover(_)),
    retractall(prob_mutation(_)),
    retractall(time_limit_seconds(_)),
    retractall(target_cost(_)),
    retractall(stable_generations(_)),
    retractall(elite_percent(_)),
    asserta(population_size(60)),
    asserta(generations(50)),
    asserta(prob_crossover(0.7)),
    asserta(prob_mutation(0.1)),
    asserta(time_limit_seconds(60)),
    asserta(target_cost(0)),
    asserta(stable_generations(20)),
    asserta(elite_percent(0.2)).

%=======================================================================================================================

set_ga_parameters(List) :- forall(member(Param-Value, List), set_param(Param, Value)).

set_param(population_size, V):- retractall(population_size(_)), asserta(population_size(V)).

set_param(generations, V) :- retractall(generations(_)), asserta(generations(V)).

set_param(prob_crossover, V) :- retractall(prob_crossover(_)), asserta(prob_crossover(V)).

set_param(prob_mutation, V) :- retractall(prob_mutation(_)), asserta(prob_mutation(V)).

set_param(time_limit_seconds, V) :- retractall(time_limit_seconds(_)), asserta(time_limit_seconds(V)).

set_param(target_cost, V) :- retractall(target_cost(_)), asserta(target_cost(V)).

set_param(stable_generations, V) :- retractall(stable_generations(_)), asserta(stable_generations(V)).

set_param(elite_percent, V) :- retractall(elite_percent(_)), asserta(elite_percent(V)).

%=======================================================================================================================

% Generate initial population and start generations

generate_population(N, Population):- generate_population(N, [], Population).

generate_population(0, Acc, Acc) :- !.

generate_population(N, Acc, Population) :-
    generate_individual(Individual),
    N1 is N - 1,
    generate_population(N1, [Individual | Acc], Population).
    
%=======================================================================================================================

% Generate Individual

generate_individual(Individual):-
    findall(Dock-List, (setof(Vessel, vessel(Vessel, _, _, _, Dock, _), List)), Pairs),
    maplist(shuffle_pair, Pairs, Individual).
    
shuffle_pair(Dock-List, Dock-Shuffled) :- random_permutation(List, Shuffled).

%=======================================================================================================================

% Evaluate Individual

evaluate_individual(Individual, Cost) :-
    normalize_individual(Individual, ByDock),
    evaluate_docks(ByDock, 0, Cost).

%=======================================================================================================================

% Evaluate Docks

evaluate_docks([], Acc, Acc).

evaluate_docks([Dock-Seq | Rest], Acc, Cost) :-
    dock(Dock, Cranes, _Capacity),
    evaluate_sequence(Seq, Cranes, 0, DockCost),
    Acc1 is Acc + DockCost,
    evaluate_docks(Rest, Acc1, Cost).

%=======================================================================================================================

% Evaluate Sequence - evaluate_sequence(Sequence, Cranes, StartTime, TotalDelay)
 
evaluate_sequence([], _Cranes, _T, 0).

evaluate_sequence([V | Rest], Cranes, T0, TotalDelay) :-
    vessel(V, Unloading, Loading, Desired, _Dock, _Volume),
    Work is Unloading + Loading,
    calculate_duration(Cranes, Work, Duration),
    T1 is T0 + Duration,
    calculate_delay(T1, Desired, Delay), 
    evaluate_sequence(Rest, Cranes, T1, TailDelay),
    TotalDelay is Delay + TailDelay.
    
%=======================================================================================================================

calculate_duration(0, Work, Work) :- !.

calculate_duration(Cranes, Work, Duration) :-
    ceil_div(Work, Cranes, Duration).

%=======================================================================================================================

calculate_delay(T1, Desired, 0) :-
    T1 =< Desired, !.
calculate_delay(T1, Desired, Delay) :-
    Delay is T1 - Desired.

%=======================================================================================================================

ceil_div(A, 0, A) :- !.

ceil_div(A, B, Ceil) :- Ceil is (A + B - 1)  // B.

%=======================================================================================================================

% Evaluate Population

evaluate_population([], []).

evaluate_population([I|R], [I*Cost|R2]) :- evaluate_individual(I, Cost), evaluate_population(R, R2).

%=======================================================================================================================

% Order Population

order_population(PopulationWithCosts, PopulationOrdered) :-
    predsort(compare_by_cost, PopulationWithCosts, PopulationOrdered).

%=======================================================================================================================

compare_by_cost('<', _IndividualA * CostA, _IndividualB * CostB) :-
    CostA < CostB, !.

% Caso 2: CostA > CostB
compare_by_cost('>', _IndividualA * CostA, _IndividualB * CostB) :-
    CostA > CostB, !.

compare_by_cost('=', _IndividualA * CostA, _IndividualB * CostB) :-
    CostA =:= CostB.

%=======================================================================================================================

% Select Survivors

select_survivors(PopVal, N, Survivors) :-
    elite_percent(Ep),
    length(PopVal, Len),
    P0 is Len * Ep,
    P1 is round(P0),
    max_one(P1, P),
    prefix_length(PopVal, P, ElitePairs),
    append(ElitePairs, RestPairs, PopVal),
    
    % extract elite individuals (discard their costs)
    maplist(first_of_pair, ElitePairs, Elite),
    
    % random selection over the rest (still I*Cost pairs)
    maplist(pair_with_rand_kv, RestPairs, RestRand),
    
    keysort(RestRand, RestRandSorted),
    K is N - P,
    clamp_nonneg(K, K2),
    length(RestRandSorted, RestLen),
    limit_k(K2, RestLen, K3),
    take_first(RestRandSorted, K3, ChosenRandPairs),
    maplist(second_of_kv, ChosenRandPairs, ChosenRand), % extract I*Cost
    maplist(first_of_pair, ChosenRand, ChosenIndividuals),
    append(Elite, ChosenIndividuals, Survivors).
    
max_one(V, 1) :- V < 1, !.
max_one(V, V).

clamp_nonneg(K, 0) :- K < 0, !.
clamp_nonneg(K, K).

% clamp K to not exceed the available length
limit_k(K, Len, K) :- K =< Len, !.
limit_k(_K, Len, Len).

pair_with_rand_kv(I*Cost, Rand-(I*Cost)) :- random(0.0, 1.0, Rand).

second_of_kv(_Key-Value, Value).
    
%=======================================================================================================================

% Prefix Length

prefix_length(L, N, Prefix) :- length(Prefix, N), append(Prefix, _, L), !.

%=======================================================================================================================

% Pair With Random

pair_with_rand(I*Cost, (I*(Cost*R))) :- random(0.0, 1.0, R).
first_of_pair(I*_, I).

%=======================================================================================================================

% Take First

take_first(List, N, Firsts) :- length(Firsts, N), append(Firsts, _, List), !.

%=======================================================================================================================

% Crossover Population

crossover_population(Population, NewPopulation) :-
    random_permutation(Population, Permutation),
    pairwise_crossover(Permutation, [], NewPopulation).
    
%=======================================================================================================================

% PairWise Crossover

pairwise_crossover([], Accumulated, Accumulated).

pairwise_crossover([Individual], Accumulated, [Individual|Accumulated]).

pairwise_crossover([ParentA, ParentB | Rest], Accumulated, NewPopulation) :-
    prob_crossover(Probability), 
    random(0.0, 1.0, RandomValue),
    perform_crossover_or_copy(RandomValue, Probability, ParentA, ParentB, ChildA, ChildB),
    pairwise_crossover(Rest, [ChildB, ChildA | Accumulated], NewPopulation).
    
%=======================================================================================================================

% Perform Crossover or Copy

perform_crossover_or_copy(RandomValue, Probability, ParentA, ParentB, ChildA, ChildB) :-
    RandomValue =< Probability, !,
    cross_individuals(ParentA, ParentB, ChildA, ChildB).
    
perform_crossover_or_copy(_RandomValue, _Probability, ParentA, ParentB, ParentA, ParentB).   
    
%=======================================================================================================================

% Cross Individuals
% C1_pairs e C2_pairs are lists Dock-Seq; we need to join them by dock id

cross_individuals(Individual1, Individual2, C1, C2) :-
    
    maplist(cross_dock(Individual2, Individual1), Individual1, C1_pairs),
    maplist(cross_dock(Individual1, Individual2), Individual2, C2_pairs),
    
    pairs_to_individual(C1_pairs, C1),
    pairs_to_individual(C2_pairs, C2).
    
%=======================================================================================================================

% Convert pairs to individual (identity in this case, as pairs are already in the right format)
pairs_to_individual(Pairs, Pairs).

%=======================================================================================================================

% Cross Dock - find same dock sequence in other individual

cross_dock(_OtherIndividual, DockIndividual, Dock - Sequence, Dock - NewSequence) :-
    extract_sequence_for_dock(Dock, DockIndividual, SequenceOther),
    order_crossover(Sequence, SequenceOther, NewSequence).
    
%=======================================================================================================================

extract_sequence_for_dock(Dock, DockIndividual, SequenceOther) :-
    member(Dock - SequenceOther, DockIndividual), !.

extract_sequence_for_dock(_Dock, _DockIndividual, []).

%=======================================================================================================================

% Order crossover entre duas sequências (genes são navios)

order_crossover([], _, []) :- !.

order_crossover(A, B, Child) :-
    length(A, N), 
    N > 0,
    random_between(1, N, P1),
    random_between(1, N, P2),
    ajust_crossover_points(P1, P2, N, Start, End),
    sublist(A, Start, End, Sublist),
    remove_elements(B, Sublist, Tail),
    insert_at(Sublist, Tail, End, Child).

%=======================================================================================================================

ajust_crossover_points(Parent1, Parent1, N, Start, End) :-
    !,
    Parent2 is (Parent1 mod N) + 1,
    order_points(Parent1, Parent2, Start, End).

ajust_crossover_points(P1, P2, _, Start, End) :-
    order_points(P1, P2, Start, End).
    
%=======================================================================================================================

order_points(P1, P2, P1, P2) :- P1 < P2, !.

order_points(P1, P2, P2, P1).

%=======================================================================================================================

sublist(L, I1, I2, Sub) :- I1 =< I2, sublist1(L, I1, I2, Sub), !.

sublist(L, I1, I2, Sub) :- sublist1(L, I2, I1, Sub), !.

sublist1([X|R], 1,1, [X|H]):- !, fillh(R,H).

sublist1([X|R], 1, N2, [X|R2]):- !, N3 is N2 - 1, sublist1(R, 1, N3, R2).

sublist1([_|R], N1, N2,[h|R2]):- N3 is N1 - 1, N4 is N2 - 1, sublist1(R, N3, N4, R2).

%=======================================================================================================================

fillh([],[]).
fillh([_|R1],[h|R2]):- fillh(R1, R2).

%=======================================================================================================================

remove_elements([],_,[]).
remove_elements([X|R], L, Out) :- member(X, L), !, remove_elements(R, L, Out).
remove_elements([X|R], L, [X|Out]) :- remove_elements(R, L, Out).

%=======================================================================================================================

insert_at(Sub, Tail, _End, Child) :-
    % sub contains h marks; replace h sequencily for tail
    replace_h(Sub, Tail, Child).

%=======================================================================================================================

replace_h([],_,[]).
replace_h([h|R], [X|Tail], [X|R2]) :- !, replace_h(R, Tail, R2).
replace_h([X|R], Tail, [X|R2]) :- replace_h(R, Tail, R2).

%=======================================================================================================================

mutate_population([], []).
mutate_population([I|R], [I2|R2]) :- mutate_individual(I, I2), mutate_population(R, R2).

%=======================================================================================================================

mutate_individual(Individual, NewIndividual) :-
    prob_mutation(PM), 
    random(0.0,1.0,R),
    apply_mutation(R, PM, Individual, NewIndividual).
    
%=======================================================================================================================

apply_mutation(R, PM, Individual, NewIndividual) :-
    R =< PM,
    !,
    maplist(mutate_dock, Individual, NewIndividual).

apply_mutation(_R, _PM, Individual, Individual).

%=======================================================================================================================

mutate_dock(Dock-Seq, Dock-NewSeq) :-
    length(Seq, L), 
    mutate_sequence(Seq, L, NewSeq).
    
mutate_sequence(Seq, L, Seq) :-
    L =< 1,
    !.
    
mutate_sequence(Seq, L, NewSeq) :-
    L >= 2,
    random_between(1, L, P1),
    random_between(1, L, P2),
    swap_positions(Seq, P1, P2, NewSeq).

%=======================================================================================================================

swap_positions(List, I, J, Out) :-
    nth1(I, List, A), nth1(J, List, B),
    set_nth(List, I, B, T), set_nth(T, J, A, Out).

%=======================================================================================================================

set_nth([_|R],1,X,[X|R]).
set_nth([H|R],N,X,[H|R2]) :- N > 1, N1 is N-1, set_nth(R, N1, X, R2).

%=======================================================================================================================

% Remove duplicates
unique_pop(Pop, Unique) :-
    maplist(term_to_atom, Pop, Atoms),
    sort(Atoms, Sorted),
    maplist(atom_to_term_with_var, Sorted, Unique).

%=======================================================================================================================

atom_to_term_with_var(Atom, Term) :- atom_to_term(Atom, Term, _).

%=======================================================================================================================

% Stoping Condition: generations, target cost, stable, or time limit

run_ga(InitialPop, BestSol, BestCost) :-
    generations(MaxG), time_limit_seconds(TL), target_cost(TC), stable_generations(SG),
    get_time(Start),
    evaluate_population(InitialPop, PopVal), 
    order_population(PopVal, PopOrd),
    best_in_population(PopOrd, Best0, BestCost0),
    run_ga_loop(0, MaxG, Start, TL, TC, SG, 0, Best0, BestCost0, PopOrd, BestSol, BestCost).

%=======================================================================================================================

best_in_population([I*Cost|_], I, Cost).

%=======================================================================================================================

run_ga_loop(G, MaxG, _Start, _TL, _TC, _SG, _StableCount, Best, BestCost, _, Best, BestCost) :-
    G >= MaxG, !.

run_ga_loop(_, _, Start, TL, _TC, _SG, _StableCount2, Best, BestCost, _, Best, BestCost) :-
    get_time(Now), Now - Start > TL, !.

run_ga_loop(_, _, _, _, TC, _, _StableCount3, Best, BestCost, _, Best, BestCost) :-
    TC > 0, BestCost =< TC, !.

run_ga_loop(G, MaxG, Start, TL, TC, SG, StableCount, Best, BestCost, PopOrd, FinalBest, FinalCost) :-
    
    % generates child
    pairs_to_individuals(PopOrd, Pop),
    
    % crossover
    crossover_population(Pop, PopC),
    
    % mutation
    mutate_population(PopC, PopM),
    
    % join and remove duplicates
    append(Pop, PopM, All), 
    unique_pop(All, AllUnique),
    
    evaluate_population(AllUnique, AllVal), 
    
    order_population(AllVal, Sorted),
    
    population_size(N), 
    select_survivors(Sorted, N, Survivors),
    
    evaluate_population(Survivors, SurvivorsVal), 
    order_population(SurvivorsVal, SurvivorsOrd),
    
    best_in_population(SurvivorsOrd, CurBest, CurBestCost),
    
    update_best(CurBestCost, BestCost, StableCount, CurBest, Best, Best1, BestCost1, Stable1),    
            
    % verify stoping conditions
    G1 is G+1, 
    
    run_ga_loop(G1, MaxG, Start, TL, TC, SG, Stable1, Best1, BestCost1, SurvivorsOrd, FinalBest, FinalCost).

%=======================================================================================================================

update_best(CurBestCost, BestCost, _StableCount, CurBest, _Best, CurBest, CurBestCost, 0) :-
    CurBestCost < BestCost,
    !.

update_best(_CurBestCost, BestCost, StableCount, _CurBest, Best, Best, BestCost, Stable1) :-
    Stable1 is StableCount + 1.

%=======================================================================================================================

pairs_to_individuals(PopVal, Pop) :- maplist(first_of_pair, PopVal, Pop).

%=======================================================================================================================

% Normalize an individual so each dock appears once by concatenating sequences
normalize_individual(Individual, Normalized) :-
    foldl(acc_dock_seq, Individual, [], Acc),
    findall(D, dock(D, _, _), Docks),
    maplist(pick_dock_seq(Acc), Docks, Normalized).

acc_dock_seq(Dock-Seq, Acc0, Acc1) :-
    select(Dock-OldSeq, Acc0, Rest), !,
    append(OldSeq, Seq, NewSeq),
    Acc1 = [Dock-NewSeq | Rest].
acc_dock_seq(Dock-Seq, Acc0, [Dock-Seq | Acc0]).

pick_dock_seq(Acc, Dock, Dock-Seq) :-
    member(Dock-Seq, Acc), !.
pick_dock_seq(_Acc, Dock, Dock-[]).

%=======================================================================================================================

% Main entry point for GA scheduling
% ga_schedule(+Params, -BestSolution, -BestCost)
% Params is a dict with optional GA parameters
ga_schedule(Params, Best, Cost) :-
    % Initialize with defaults or provided params
    init_ga_with_params(Params),
    population_size(N), 
    generate_population(N, Pop),
    run_ga(Pop, Best, Cost).

% Initialize GA parameters from dict or use defaults
init_ga_with_params(Params) :-
    % Clear old params
    retractall(population_size(_)),
    retractall(generations(_)),
    retractall(prob_crossover(_)),
    retractall(prob_mutation(_)),
    retractall(time_limit_seconds(_)),
    retractall(target_cost(_)),
    retractall(stable_generations(_)),
    retractall(elite_percent(_)),
    
    % Set from Params or use defaults
    ( get_dict(population_size, Params, PS) -> assertz(population_size(PS)) ; assertz(population_size(60)) ),
    ( get_dict(generations, Params, G) -> assertz(generations(G)) ; assertz(generations(50)) ),
    ( get_dict(prob_crossover, Params, PC) -> assertz(prob_crossover(PC)) ; assertz(prob_crossover(0.7)) ),
    ( get_dict(prob_mutation, Params, PM) -> assertz(prob_mutation(PM)) ; assertz(prob_mutation(0.1)) ),
    ( get_dict(time_limit_seconds, Params, TL) -> assertz(time_limit_seconds(TL)) ; assertz(time_limit_seconds(60)) ),
    ( get_dict(target_cost, Params, TC) -> assertz(target_cost(TC)) ; assertz(target_cost(0)) ),
    ( get_dict(stable_generations, Params, SG) -> assertz(stable_generations(SG)) ; assertz(stable_generations(20)) ),
    ( get_dict(elite_percent, Params, EP) -> assertz(elite_percent(EP)) ; assertz(elite_percent(0.2)) ).

%=======================================================================================================================

% Legacy entry point (kept for backward compatibility)
ga_solve(Best, Cost) :-
    ga_schedule(_{}, Best, Cost).

%=======================================================================================================================

% Print Solution
print_solution(Ind) :-
    normalize_individual(Ind, ByDock),
    forall(member(Dock-Seq, ByDock), (write('Dock '), write(Dock), write(': '), write(Seq), nl)).

%=======================================================================================================================
