% integration_examples_optimization.pl
% Exemplos práticos de integração do sistema de otimização

:- use_module(multi_dock).
:- use_module(library(http/json)).

%===============================================================================
% TESTE 1: Comparação Standard vs Optimized com Ficheiro
%===============================================================================

test_from_file :-
    format('~n╔═══════════════════════════════════════════════════════════╗~n'),
    format('║  TEST: Standard vs Optimized (from file)                 ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n~n'),
    
    InputFile = 'C:/Users/adria/Desktop/Faculdade/3ano/Iarti/scheduler_sprintC/scheduler_sprintC/servidor/Data/Input_MultiDock_Test.json',
    
    % Ler ficheiro
    open(InputFile, read, InStream),
    json_read_dict(InStream, Input),
    close(InStream),
    
    % Versão STANDARD
    format('▶ Running STANDARD version...~n'),
    schedule_multi_dock_from_json(Input, ResultStd),
    get_dict(aggregatedStats, ResultStd, StatsStd),
    get_dict(totalDelay, StatsStd, DelayStd),
    format('  Total Delay: ~w~n~n', [DelayStd]),
    
    % Versão OPTIMIZED
    format('▶ Running OPTIMIZED version...~n'),
    schedule_multi_dock_with_optimization(Input, ResultOpt),
    get_dict(aggregatedStats, ResultOpt, StatsOpt),
    get_dict(totalDelay, StatsOpt, DelayOpt),
    get_dict(optimization, ResultOpt, OptInfo),
    get_dict(vesselsReallocated, OptInfo, NumReallocated),
    format('  Total Delay: ~w~n', [DelayOpt]),
    format('  Vessels Reallocated: ~w~n~n', [NumReallocated]),
    
    % Comparação
    Improvement is DelayStd - DelayOpt,
    PercentImprovement is (Improvement / DelayStd) * 100,
    format('╔═══════════════════════════════════════════════════════════╗~n'),
    format('║  RESULTS                                                  ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n'),
    format('  Standard Delay:      ~w~n', [DelayStd]),
    format('  Optimized Delay:     ~w~n', [DelayOpt]),
    format('  Improvement:         ~w (~2f%)~n~n', [Improvement, PercentImprovement]),
    
    % Salvar outputs
    OutputStd = 'C:/Users/adria/Desktop/Faculdade/3ano/Iarti/scheduler_sprintC/scheduler_sprintC/servidor/Data/Output_Standard.json',
    OutputOpt = 'C:/Users/adria/Desktop/Faculdade/3ano/Iarti/scheduler_sprintC/scheduler_sprintC/servidor/Data/Output_Optimized.json',
    
    open(OutputStd, write, OutStreamStd),
    json_write_dict(OutStreamStd, ResultStd, [width(0)]),
    close(OutStreamStd),
    
    open(OutputOpt, write, OutStreamOpt),
    json_write_dict(OutStreamOpt, ResultOpt, [width(0)]),
    close(OutStreamOpt),
    
    format('✓ Output files saved:~n'),
    format('  - ~w~n', [OutputStd]),
    format('  - ~w~n~n', [OutputOpt]).

%===============================================================================
% TESTE 2: Exemplo Simples Inline
%===============================================================================

test_simple_example :-
    format('~n╔═══════════════════════════════════════════════════════════╗~n'),
    format('║  TEST: Simple Inline Example                             ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n~n'),
    
    Input = _{
        method: "auto",
        docks: [
            _{
                dockId: "DockA",
                size: 50,
                cranes: 5,
                multiCranes: 1,
                vessels: [
                    _{id: "ship1", arrival: 0,  departure: 100, unload: 25, load: 25},
                    _{id: "ship2", arrival: 8,  departure: 90,  unload: 20, load: 20},
                    _{id: "ship3", arrival: 12, departure: 85,  unload: 15, load: 15}
                ]
            },
            _{
                dockId: "DockB",
                size: 60,
                cranes: 3,
                multiCranes: 1,
                vessels: []
            }
        ]
    },
    
    format('Initial allocation:~n'),
    format('  DockA: ship1 (arr=0), ship2 (arr=8), ship3 (arr=12)~n'),
    format('  DockB: empty~n~n'),
    
    format('Conflict analysis:~n'),
    format('  ship1: interval [0, 10] (50/5=10 min)~n'),
    format('  ship2: arrives at 8 → CONFLICT with ship1 ❌~n'),
    format('  ship3: arrives at 12 → OK ✓~n~n'),
    
    schedule_multi_dock_with_optimization(Input, Result),
    
    get_dict(dockResults, Result, Docks),
    format('~nFinal allocation after optimization:~n'),
    forall(member(D, Docks),
           (get_dict(dockId, D, DId),
            get_dict(vesselCount, D, VCount),
            format('  ~w: ~w vessels~n', [DId, VCount]))),
    
    get_dict(optimization, Result, OptInfo),
    get_dict(vesselsReallocated, OptInfo, NumReal),
    format('~n✓ ~w vessel(s) reallocated to avoid conflicts~n~n', [NumReal]).

%===============================================================================
% TESTE 3: Casos Extremos
%===============================================================================

test_edge_cases :-
    format('~n╔═══════════════════════════════════════════════════════════╗~n'),
    format('║  TEST: Edge Cases                                        ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n~n'),
    
    % Caso 1: Sem conflitos
    format('Case 1: No conflicts (should return same result)~n'),
    schedule_multi_dock_with_optimization(_{
        method: "auto",
        docks: [
            _{dockId: "A", size: 50, cranes: 3, multiCranes: 1,
              vessels: [
                  _{id: "v1", arrival: 0,  departure: 50, unload: 10, load: 10},
                  _{id: "v2", arrival: 30, departure: 80, unload: 10, load: 10}
              ]}
        ]
    }, R1),
    get_dict(optimization, R1, Opt1),
    get_dict(vesselsReallocated, Opt1, Num1),
    format('  Reallocated: ~w (expected: 0)~n~n', [Num1]),
    
    % Caso 2: Todas docks cheias
    format('Case 2: All docks full (find best fit)~n'),
    schedule_multi_dock_with_optimization(_{
        method: "auto",
        docks: [
            _{dockId: "A", size: 50, cranes: 5, multiCranes: 1,
              vessels: [
                  _{id: "v1", arrival: 0, departure: 100, unload: 25, load: 25},
                  _{id: "v2", arrival: 8, departure: 90,  unload: 20, load: 20}
              ]},
            _{dockId: "B", size: 60, cranes: 3, multiCranes: 1,
              vessels: [
                  _{id: "v3", arrival: 5, departure: 80, unload: 15, load: 15}
              ]}
        ]
    }, R2),
    get_dict(optimization, R2, Opt2),
    get_dict(vesselsReallocated, Opt2, Num2),
    format('  Reallocated: ~w~n~n', [Num2]),
    
    % Caso 3: Dock pequena demais
    format('Case 3: Target dock too small (should stay in original)~n'),
    schedule_multi_dock_with_optimization(_{
        method: "auto",
        docks: [
            _{dockId: "Large", size: 100, cranes: 5, multiCranes: 1,
              vessels: [
                  _{id: "v1", arrival: 0, departure: 100, unload: 25, load: 25},
                  _{id: "v2", arrival: 8, departure: 90,  unload: 20, load: 20}
              ]},
            _{dockId: "Small", size: 30, cranes: 2, multiCranes: 1,
              vessels: []}
        ]
    }, R3),
    get_dict(dockResults, R3, Docks3),
    member(DLarge, Docks3), get_dict(dockId, DLarge, "Large"),
    get_dict(vesselCount, DLarge, CountLarge),
    format('  Large dock still has: ~w vessels (rejected stayed)~n~n', [CountLarge]).

%===============================================================================
% TESTE COMPLETO
%===============================================================================

run_all_integration_tests :-
    format('~n'),
    format('╔═══════════════════════════════════════════════════════════╗~n'),
    format('║                                                           ║~n'),
    format('║      OPTIMIZATION SYSTEM - INTEGRATION TESTS              ║~n'),
    format('║                                                           ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n'),
    
    test_simple_example,
    test_from_file,
    test_edge_cases,
    
    format('╔═══════════════════════════════════════════════════════════╗~n'),
    format('║  ALL INTEGRATION TESTS COMPLETED ✓                       ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n~n').

%===============================================================================
% QUICK START
%===============================================================================

quick_start :-
    format('~n╔═══════════════════════════════════════════════════════════╗~n'),
    format('║  QUICK START - Optimization System                       ║~n'),
    format('╚═══════════════════════════════════════════════════════════╝~n~n'),
    
    format('Available commands:~n'),
    format('  ?- test_simple_example.     % Simple inline test~n'),
    format('  ?- test_from_file.          % Test with JSON file~n'),
    format('  ?- test_edge_cases.         % Edge cases~n'),
    format('  ?- run_all_integration_tests. % Complete suite~n~n'),
    
    format('To use in your code:~n'),
    format('  schedule_multi_dock_with_optimization(Input, Result)~n~n').
