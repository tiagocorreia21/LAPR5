%===============================================================================
% EXAMPLE USAGE - Quick start guide for benchmark.pl
%===============================================================================

% QUICK START
% ===========
% Run from command line:
%   swipl -q -s servidor/bench/benchmark.pl -g run_benchmarks -t halt

% INTERACTIVE EXPLORATION
% =======================
% 1. Load the benchmark module
?- [servidor/bench/benchmark].

% 2. Generate a test dataset
?- generate_dataset(123, 5, easy, Vessels).
%@ Vessels = [vessel(v1, 244, 348, 45, 40), 
%@            vessel(v2, 169, 295, 22, 48), ...].

% 3. Load vessels and run a single algorithm
?- generate_dataset(123, 5, hard, V), load_vessels(V), 
   run_algorithm(eat, Seq, Delay, Time).
%@ Seq = [...],
%@ Delay = 123,
%@ Time = 0.0012.

% 4. Test on handmade dataset
?- handmade_dataset(classic_5, V), load_vessels(V),
   run_algorithm(bruteforce, Seq, Delay, Time).

% 5. Compare all algorithms on same dataset
?- generate_dataset(456, 10, hard, V), load_vessels(V),
   run_algorithm(eat, _, DE, TE),
   run_algorithm(spt, _, DS, TS),
   run_algorithm(genetic, _, DG, TG),
   format('EAT: ~2fms delay=~w~nSPT: ~2fms delay=~w~nGenetic: ~2fms delay=~w~n',
          [TE,DE,TS,DS,TG,DG]).

% 6. Run full benchmark suite
?- run_benchmarks.

% CUSTOMIZATION
% =============
% To run with different parameters, modify the configuration in benchmark.pl:
%
% bruteforce_sizes([4, 6, 8]).        % Smaller for faster runs
% heuristic_sizes([10, 20, 30]).      % Fewer sizes
% repetitions(5).                      % Fewer repetitions
% test_seeds([123]).                   % Single seed

% ANALYZING RESULTS
% =================
% Results are in CSV format. You can:
%
% 1. View in any spreadsheet program (Excel, LibreOffice)
% 2. Process with Python/R/Julia for visualization
% 3. Use command-line tools:

% Example: Average runtime per algorithm (PowerShell)
% PS> Import-Csv servidor\bench\results_benchmark.csv | 
%     Group-Object algorithm | 
%     ForEach-Object { 
%         [PSCustomObject]@{
%             Algorithm = $_.Name
%             AvgRuntime = ($_.Group | Measure-Object runtime_ms -Average).Average
%         }
%     }

% Example: Find slowest runs
% PS> Import-Csv servidor\bench\results_benchmark.csv | 
%     Sort-Object -Property runtime_ms -Descending | 
%     Select-Object -First 10

%===============================================================================
