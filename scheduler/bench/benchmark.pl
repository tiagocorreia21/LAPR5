%===============================================================================
% BENCHMARK.PL - Local Benchmarking Utility for Scheduling Algorithms
%===============================================================================
%
% PURPOSE:
%   Measures runtime performance and solution quality for scheduling algorithms:
%   - Brute Force (bruteforce)
%   - Heuristics: EAT (earliest arrival time), SPT (shortest processing time)
%   
%   This is a LOCAL-ONLY utility for development/research purposes.
%   NOT used by the production server or HTTP API.
%
% ALGORITHMS BENCHMARKED:
%   ✓ bruteforce - exhaustive permutation search (optimal, O(n!))
%   ✓ eat        - earliest arrival time heuristic
%   ✓ spt        - shortest processing time heuristic
%   ✓ genetic    - genetic algorithm optimization
%
% HOW TO RUN:
%   From command line:
%     swipl -q -s servidor/logic.pl -s servidor/bench/benchmark.pl -g run_benchmarks -t halt
%
%   Or interactively:
%     ?- [servidor/logic].
%     ?- [servidor/bench/benchmark].
%     ?- run_benchmarks.
%
% OUTPUT:
%   - Console: Summary statistics (avg runtime, avg delay per algorithm/size)
%   - CSV File: servidor/bench/results_benchmark.csv
%     Columns: timestamp, algorithm, N, seed, repetition, runtime_ms, total_delay
%
% DESIGN:
%   - Uses deterministic seed-based dataset generation for reproducibility
%   - Runs multiple repetitions (R=10) to reduce variance
%   - Safe size limits: brute-force up to N=10, heuristics up to N=50
%   - Includes handmade test cases for correctness validation
%
% DEPENDENCIES:
%   - Requires servidor/logic.pl module with predicates:
%       * heuristic_schedule/4
%       * bruteforce_schedule/4
%   - Uses dynamic vessel/5 facts
%
%===============================================================================

% Don't use module import - instead consult the file directly to access internal predicates
:- ensure_loaded('../logic.pl').

%-----------------------------------------------
%   CONFIGURATION
%-----------------------------------------------

% Size configurations for different algorithms (to prevent blowups)
bruteforce_sizes([4, 6, 8]).               % n! complexity - keep small (N=10 exceeds memory)
heuristic_sizes([10, 20, 30, 50]).         % polynomial - can go larger
genetic_sizes([10, 20, 30, 50]).           % genetic algorithm - similar to heuristics

% Number of repetitions per experiment
repetitions(10).

% Seeds for deterministic random dataset generation
test_seeds([123, 456, 789]).

% Dataset difficulty modes
% - easy: Large departure windows (30-150 slack) → rarely produces delays
% - hard: Tight departure windows (proportional to work) → realistic delays
dataset_modes([easy, hard]).

% Output CSV file
output_csv('servidor/bench/results_benchmark.csv').

%-----------------------------------------------
%   DATASET GENERATION
%-----------------------------------------------

% generate_dataset(+Seed, +N, +Mode, -VesselsList)
% Generates N vessels with deterministic randomness using Seed.
% Mode = easy | hard
%   easy: Large departure windows → rarely produces delays
%   hard: Tight departure windows → realistic delays and conflicts
% Each vessel has: vessel(Id, Arrival, Departure, Unload, Load)
generate_dataset(Seed, N, Mode, Vessels) :-
    set_random(seed(Seed)),
    generate_vessel_list(Mode, N, 1, Vessels).

generate_vessel_list(_, 0, _, []) :- !.
generate_vessel_list(Mode, N, IdNum, [vessel(Id, Arr, Dep, Unload, Load)|Rest]) :-
    N > 0,
    % Generate ID
    atom_concat('v', IdNum, Id),
    
    % Generate arrival time based on mode
    generate_arrival(Mode, Arr),
    
    % Generate work times
    random_between(1, 50, Unload),         % Unload time: 1..50
    random_between(1, 50, Load),           % Load time: 1..50
    
    % Calculate departure based on mode
    generate_departure(Mode, Arr, Unload, Load, Dep),
    
    N1 is N - 1,
    IdNum1 is IdNum + 1,
    generate_vessel_list(Mode, N1, IdNum1, Rest).

% generate_arrival(+Mode, -Arrival)
% Easy mode: Spread arrivals across large time window
generate_arrival(easy, Arr) :-
    random_between(0, 500, Arr).

% Hard mode: Highly clustered arrivals to force queuing and conflicts
generate_arrival(hard, Arr) :-
    random_between(0, 30, Arr).            % Very tight arrival window → heavy overlap

% generate_departure(+Mode, +Arrival, +Unload, +Load, -Departure)
% Easy mode: Large slack (30-150) → vessels almost always finish on time
generate_departure(easy, Arr, _Unload, _Load, Dep) :-
    random_between(30, 150, Slack),
    Dep is Arr + Slack.

% Hard mode: Very tight slack (60-80% of work time) → forces delays
% Combined with clustered arrivals, this creates realistic scheduling conflicts
generate_departure(hard, Arr, Unload, Load, Dep) :-
    TotalWork is Unload + Load,
    random_between(60, 80, Percentage),    % Only 60-80% of work time allowed
    Slack is (TotalWork * Percentage) // 100,
    Dep is Arr + Slack.

%-----------------------------------------------
%   HANDMADE TEST CASES
%-----------------------------------------------

% Predefined test cases for sanity checking
handmade_dataset(small_1, [
    vessel(a, 10, 50, 5, 5),
    vessel(b, 15, 60, 8, 7),
    vessel(c, 20, 70, 3, 4),
    vessel(d, 5, 45, 6, 6)
]).

handmade_dataset(small_2, [
    vessel(x, 0, 100, 10, 10),
    vessel(y, 25, 80, 5, 8),
    vessel(z, 50, 120, 12, 6)
]).

handmade_dataset(classic_5, [
    vessel(zeus, 6, 63, 10, 16),
    vessel(poseidon, 23, 50, 9, 7),
    vessel(marenostrum, 8, 40, 5, 12),
    vessel(nautilus, 10, 30, 0, 8),
    vessel(floating, 36, 70, 12, 0)
]).

%-----------------------------------------------
%   VESSEL FACTS MANAGEMENT
%-----------------------------------------------

% load_vessels(+VesselList)
% Clears existing vessel facts and loads new ones.
% Must assert into logic module context since that's where algorithms look for vessels.
load_vessels(Vessels) :-
    logic:retractall(vessel(_,_,_,_,_)),
    assertall_vessels(Vessels).

assertall_vessels([]).
assertall_vessels([vessel(Id, Arr, Dep, Unload, Load)|Rest]) :-
    logic:assertz(vessel(Id, Arr, Dep, Unload, Load)),
    assertall_vessels(Rest).

%-----------------------------------------------
%   BENCHMARKING EXECUTION
%-----------------------------------------------

% run_algorithm(+Algorithm, -SeqTriplets, -TotalDelay, -RuntimeMs)
% Runs the specified algorithm and measures performance.
% Note: Access predicates from logic module using module:predicate syntax
run_algorithm(bruteforce, SeqTriplets, TotalDelay, RuntimeMs) :-
    get_time(T0),
    logic:bruteforce_schedule(bruteforce, SeqTriplets, TotalDelay, _),
    get_time(T1),
    RuntimeMs is (T1 - T0) * 1000.

run_algorithm(eat, SeqTriplets, TotalDelay, RuntimeMs) :-
    get_time(T0),
    logic:heuristic_schedule(eat, SeqTriplets, TotalDelay, _),
    get_time(T1),
    RuntimeMs is (T1 - T0) * 1000.

run_algorithm(spt, SeqTriplets, TotalDelay, RuntimeMs) :-
    get_time(T0),
    logic:heuristic_schedule(spt, SeqTriplets, TotalDelay, _),
    get_time(T1),
    RuntimeMs is (T1 - T0) * 1000.

run_algorithm(genetic, SeqTriplets, TotalDelay, RuntimeMs) :-
    get_time(T0),
    logic:genetic_schedule(SeqTriplets, TotalDelay, _),
    get_time(T1),
    RuntimeMs is (T1 - T0) * 1000.

%-----------------------------------------------
%   BENCHMARK ORCHESTRATION
%-----------------------------------------------

% benchmark_configuration(+Algorithm, +N, +Seed, +Mode, +Rep, -Result)
% Runs a single benchmark trial and returns result.
benchmark_configuration(Algorithm, N, Seed, Mode, Rep, Result) :-
    % Generate and load dataset
    generate_dataset(Seed, N, Mode, Vessels),
    load_vessels(Vessels),
    
    % Run algorithm
    run_algorithm(Algorithm, _, TotalDelay, RuntimeMs),
    
    % Get timestamp
    get_time(Timestamp),
    
    % Create seed label including mode
    atom_concat(Seed, '_', Prefix),
    atom_concat(Prefix, Mode, SeedLabel),
    
    % Package result
    Result = result(Timestamp, Algorithm, N, SeedLabel, Rep, RuntimeMs, TotalDelay).
%-----------------------------------------------

% benchmark_configuration(+Algorithm, +N, +Seed, +Mode, +Rep, -Result)
% Runs a single benchmark trial and returns result.
benchmark_configuration(Algorithm, N, Seed, Mode, Rep, Result) :-
    % Generate and load dataset
    generate_dataset(Seed, N, Mode, Vessels),
    load_vessels(Vessels),
    
    % Run algorithm
    run_algorithm(Algorithm, _, TotalDelay, RuntimeMs),
    
    % Get timestamp
    get_time(Timestamp),
    
    % Create seed label including mode
    atom_concat(Seed, '_', Prefix),
    atom_concat(Prefix, Mode, SeedLabel),
    
    % Package result
    Result = result(Timestamp, Algorithm, N, SeedLabel, Rep, RuntimeMs, TotalDelay).

% benchmark_handmade(+DatasetName, +Algorithm, +Rep, -Result)
% Runs benchmark on handmade dataset.
benchmark_handmade(DatasetName, Algorithm, Rep, Result) :-
    handmade_dataset(DatasetName, Vessels),
    length(Vessels, N),
    load_vessels(Vessels),
    
    run_algorithm(Algorithm, _, TotalDelay, RuntimeMs),
    get_time(Timestamp),
    
    atom_concat('handmade_', DatasetName, SeedLabel),
    Result = result(Timestamp, Algorithm, N, SeedLabel, Rep, RuntimeMs, TotalDelay).

%-----------------------------------------------
%   MAIN BENCHMARK RUNNER
%-----------------------------------------------

% run_benchmarks
% Main entry point - runs all benchmarks and produces CSV output.
run_benchmarks :-
    format('~n========================================~n', []),
    format('SCHEDULING ALGORITHMS BENCHMARK~n', []),
    format('========================================~n~n', []),
    
    % Initialize CSV file
    output_csv(CsvPath),
    open(CsvPath, write, Stream),
    write(Stream, 'timestamp,algorithm,N,seed,repetition,runtime_ms,total_delay\n'),
    close(Stream),
    
    % Get configuration
    repetitions(R),
    
    format('Configuration:~n', []),
    format('  Repetitions per trial: ~w~n', [R]),
    format('  Output file: ~w~n~n', [CsvPath]),
    
    % Run benchmarks
    format('Running benchmarks...~n~n', []),
    
    % 1. Handmade datasets (all algorithms)
    format('[1/4] Testing handmade datasets...~n', []),
    run_handmade_benchmarks(R),
    
    % 2. Heuristics on various sizes (both easy and hard modes)
    format('~n[2/4] Benchmarking heuristics (eat, spt) - EASY and HARD modes...~n', []),
    run_heuristic_benchmarks(R),
    
    % 3. Brute-force on small sizes (both easy and hard modes)
    format('~n[3/4] Benchmarking brute-force - EASY and HARD modes...~n', []),
    run_bruteforce_benchmarks(R),
    
    % 4. Genetic algorithm (both easy and hard modes)
    format('~n[4/5] Benchmarking genetic algorithm - EASY and HARD modes...~n', []),
    run_genetic_benchmarks(R),
    
    % 5. Print summary statistics
    format('~n[5/5] Computing summary statistics...~n', []),
    print_summary_statistics,
    
    format('~n========================================~n', []),
    format('Benchmark complete!~n', []),
    format('Results saved to: ~w~n', [CsvPath]),
    format('========================================~n~n', []).

%-----------------------------------------------
%   BENCHMARK SUBROUTINES
%-----------------------------------------------

% run_handmade_benchmarks(+Repetitions)
run_handmade_benchmarks(R) :-
    findall(Name, handmade_dataset(Name, _), DatasetNames),
    forall(
        (member(Dataset, DatasetNames), member(Algo, [eat, spt, bruteforce, genetic])),
        (
            format('  Testing ~w on handmade dataset ~w...~n', [Algo, Dataset]),
            run_repetitions_handmade(Dataset, Algo, R)
        )
    ).

run_repetitions_handmade(Dataset, Algo, R) :-
    forall(
        between(1, R, Rep),
        (
            benchmark_handmade(Dataset, Algo, Rep, Result),
            write_result_to_csv(Result)
        )
    ).

% run_heuristic_benchmarks(+Repetitions)
run_heuristic_benchmarks(R) :-
    heuristic_sizes(Sizes),
    test_seeds(Seeds),
    dataset_modes(Modes),
    forall(
        (member(N, Sizes), member(Algo, [eat, spt]), member(Seed, Seeds), member(Mode, Modes)),
        (
            format('  ~w with N=~w, seed=~w, mode=~w...~n', [Algo, N, Seed, Mode]),
            run_repetitions(Algo, N, Seed, Mode, R)
        )
    ).

% run_bruteforce_benchmarks(+Repetitions)
run_bruteforce_benchmarks(R) :-
    bruteforce_sizes(Sizes),
    test_seeds(Seeds),
    dataset_modes(Modes),
    forall(
        (member(N, Sizes), member(Seed, Seeds), member(Mode, Modes)),
        (
            format('  bruteforce with N=~w, seed=~w, mode=~w...~n', [N, Seed, Mode]),
            run_repetitions(bruteforce, N, Seed, Mode, R)
        )
    ).

% run_genetic_benchmarks(+Repetitions)
run_genetic_benchmarks(R) :-
    genetic_sizes(Sizes),
    test_seeds(Seeds),
    dataset_modes(Modes),
    forall(
        (member(N, Sizes), member(Seed, Seeds), member(Mode, Modes)),
        (
            format('  genetic with N=~w, seed=~w, mode=~w...~n', [N, Seed, Mode]),
            run_repetitions(genetic, N, Seed, Mode, R)
        )
    ).

% run_repetitions(+Algorithm, +N, +Seed, +Mode, +Repetitions)
run_repetitions(Algo, N, Seed, Mode, R) :-
    forall(
        between(1, R, Rep),
        (
            benchmark_configuration(Algo, N, Seed, Mode, Rep, Result),
            write_result_to_csv(Result)
        )
    ).

%-----------------------------------------------
%   CSV OUTPUT
%-----------------------------------------------

% write_result_to_csv(+Result)
write_result_to_csv(result(Timestamp, Algo, N, Seed, Rep, RuntimeMs, TotalDelay)) :-
    output_csv(CsvPath),
    open(CsvPath, append, Stream),
    format(Stream, '~w,~w,~w,~w,~w,~6f,~w~n', 
           [Timestamp, Algo, N, Seed, Rep, RuntimeMs, TotalDelay]),
    close(Stream).

%-----------------------------------------------
%   SUMMARY STATISTICS
%-----------------------------------------------

% print_summary_statistics
% Reads CSV and computes aggregated statistics.
print_summary_statistics :-
    output_csv(CsvPath),
    (exists_file(CsvPath) ->
        read_csv_results(CsvPath, Results),
        aggregate_statistics(Results, Stats),
        print_statistics_table(Stats)
    ;
        format('Warning: CSV file not found at ~w~n', [CsvPath])
    ).

% read_csv_results(+FilePath, -Results)
read_csv_results(FilePath, Results) :-
    open(FilePath, read, Stream),
    read_line_to_string(Stream, _Header),  % Skip header
    read_csv_lines(Stream, Results),
    close(Stream).

read_csv_lines(Stream, []) :-
    at_end_of_stream(Stream), !.
read_csv_lines(Stream, [Result|Rest]) :-
    \+ at_end_of_stream(Stream),
    read_line_to_string(Stream, Line),
    (Line \= end_of_file ->
        split_string(Line, ",", "", [_Ts, AlgoStr, NStr, SeedStr, _Rep, RuntimeStr, DelayStr]),
        atom_string(Algo, AlgoStr),
        number_string(N, NStr),
        atom_string(Seed, SeedStr),
        number_string(Runtime, RuntimeStr),
        number_string(Delay, DelayStr),
        % Extract mode from seed (e.g., "123_easy" -> "easy", "handmade_small_1" -> "handmade")
        extract_mode(Seed, Mode),
        Result = row(Algo, N, Mode, Runtime, Delay),
        read_csv_lines(Stream, Rest)
    ;
        Rest = []
    ).

% extract_mode(+Seed, -Mode)
% Extracts mode from seed label
extract_mode(Seed, Mode) :-
    atom_string(Seed, SeedStr),
    (sub_string(SeedStr, _, _, _, "_easy") -> Mode = easy
    ; sub_string(SeedStr, _, _, _, "_hard") -> Mode = hard
    ; sub_string(SeedStr, _, _, _, "handmade") -> Mode = handmade
    ; Mode = other
    ).

% aggregate_statistics(+Rows, -Stats)
aggregate_statistics(Rows, Stats) :-
    findall(
        algo_n_mode(Algo, N, Mode),
        member(row(Algo, N, Mode, _, _), Rows),
        AlgoNModeTriplets
    ),
    sort(AlgoNModeTriplets, UniqueTriplets),
    findall(
        stat(Algo, N, Mode, AvgRuntime, MinRuntime, MaxRuntime, AvgDelay),
        (
            member(algo_n_mode(Algo, N, Mode), UniqueTriplets),
            findall(Rt, member(row(Algo, N, Mode, Rt, _), Rows), Runtimes),
            findall(Dl, member(row(Algo, N, Mode, _, Dl), Rows), Delays),
            length(Runtimes, Count),
            Count > 0,
            avg_list(Runtimes, AvgRuntime),
            min_list(Runtimes, MinRuntime),
            max_list(Runtimes, MaxRuntime),
            avg_list(Delays, AvgDelay)
        ),
        Stats
    ).

% print_statistics_table(+Stats)
print_statistics_table(Stats) :-
    format('~n~`=t~80|~n', []),
    format('SUMMARY STATISTICS~n', []),
    format('~`=t~80|~n', []),
    format('~w~t~w~12+~t~w~10+~t~w~13+~t~w~10+~t~w~10+~t~w~13+~n',
           ['Algorithm', 'N', 'Mode', 'Avg RT (ms)', 'Min RT', 'Max RT', 'Avg Delay']),
    format('~`-t~80|~n', []),
    forall(
        member(stat(Algo, N, Mode, AvgRt, MinRt, MaxRt, AvgDl), Stats),
        format('~w~t~w~12+~t~w~10+~t~2f~13+~t~2f~10+~t~2f~10+~t~2f~13+~n',
               [Algo, N, Mode, AvgRt, MinRt, MaxRt, AvgDl])
    ),
    format('~`=t~80|~n~n', []).

%-----------------------------------------------
%   UTILITY PREDICATES
%-----------------------------------------------

% avg_list(+List, -Average)
avg_list([], 0) :- !.
avg_list(List, Avg) :-
    sum_list(List, Sum),
    length(List, Len),
    Len > 0,
    Avg is Sum / Len.

%===============================================================================
% END OF BENCHMARK.PL
%===============================================================================
