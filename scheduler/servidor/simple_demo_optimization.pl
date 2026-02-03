% simple_demo_optimization.pl
% Demonstração do algoritmo de otimização de realocação

:- use_module(multi_dock).

%-----------------------------------------------
%   DEMO: SEM OTIMIZAÇÃO vs COM OTIMIZAÇÃO
%-----------------------------------------------

demo_comparison :-
    format('~n╔═════════════════════════════════════════════════════════════╗~n'),
    format('║  COMPARISON: Standard vs Optimized Multi-Dock Scheduling   ║~n'),
    format('╚═════════════════════════════════════════════════════════════╝~n~n'),
    
    % Dataset com conflitos propositados
    Input = _{
        method: "auto",
        timeLimitSeconds: 1.0,
        docks: [
            _{
                dockId: "DockA",
                size: 50,
                cranes: 5,
                multiCranes: 1,
                vessels: [
                    % Vessel 1: chega às 0, trabalho = 50 → tempo_min = 10
                    _{id: "v1", arrival: 0, departure: 100, unload: 25, load: 25},
                    % Vessel 2: chega às 8 (conflito! dentro de [0,10])
                    _{id: "v2", arrival: 8, departure: 80, unload: 20, load: 20},
                    % Vessel 3: chega às 12 (sem conflito)
                    _{id: "v3", arrival: 12, departure: 90, unload: 15, load: 15}
                ]
            },
            _{
                dockId: "DockB",
                size: 60,
                cranes: 3,
                multiCranes: 1,
                vessels: [
                    % Vessel 4: chega às 5, trabalho = 40 → tempo_min = 8
                    _{id: "v4", arrival: 5, departure: 70, unload: 20, load: 20},
                    % Vessel 5: chega às 10 (conflito! dentro de [5,13])
                    _{id: "v5", arrival: 10, departure: 75, unload: 18, load: 17}
                ]
            },
            _{
                dockId: "DockC",
                size: 80,
                cranes: 4,
                multiCranes: 1,
                vessels: []  % Dock vazia → receberá rejeitados
            }
        ]
    },
    
    % Executar versão STANDARD
    format('~n▶ RUNNING STANDARD VERSION (no optimization)...~n'),
    format('═════════════════════════════════════════════════~n'),
    schedule_multi_dock_from_json(Input, ResultStandard),
    
    format('~nResults:~n'),
    get_dict(aggregatedStats, ResultStandard, StatsStd),
    get_dict(totalDelay, StatsStd, DelayStd),
    format('  Total Delay: ~w~n', [DelayStd]),
    
    get_dict(dockResults, ResultStandard, DocksStd),
    forall(member(D, DocksStd),
           (get_dict(dockId, D, DId),
            get_dict(vesselCount, D, VCount),
            format('  [~w] ~w vessels~n', [DId, VCount]))),
    
    % Executar versão OPTIMIZED
    format('~n▶ RUNNING OPTIMIZED VERSION (with vessel reallocation)...~n'),
    format('═════════════════════════════════════════════════~n'),
    schedule_multi_dock_with_optimization(Input, ResultOptimized),
    
    format('~nResults:~n'),
    get_dict(aggregatedStats, ResultOptimized, StatsOpt),
    get_dict(totalDelay, StatsOpt, DelayOpt),
    format('  Total Delay: ~w~n', [DelayOpt]),
    
    get_dict(dockResults, ResultOptimized, DocksOpt),
    forall(member(D, DocksOpt),
           (get_dict(dockId, D, DId),
            get_dict(vesselCount, D, VCount),
            format('  [~w] ~w vessels~n', [DId, VCount]))),
    
    get_dict(optimization, ResultOptimized, OptInfo),
    get_dict(vesselsRejected, OptInfo, NumRejected),
    format('  Vessels Reallocated: ~w~n', [NumRejected]),
    
    % Comparação
    Improvement is DelayStd - DelayOpt,
    format('~n╔═════════════════════════════════════════════════╗~n'),
    format('║  COMPARISON                                     ║~n'),
    format('╚═════════════════════════════════════════════════╝~n'),
    format('  Standard Delay:    ~w~n', [DelayStd]),
    format('  Optimized Delay:   ~w~n', [DelayOpt]),
    format('  Improvement:       ~w (~w%)~n~n', 
           [Improvement, (Improvement/DelayStd)*100]).

%-----------------------------------------------
%   DEMO: Caso com Dock Vazia
%-----------------------------------------------

demo_empty_dock :-
    format('~n╔═════════════════════════════════════════════════════════════╗~n'),
    format('║  DEMO: Empty Dock Receives All Rejected Vessels            ║~n'),
    format('╚═════════════════════════════════════════════════════════════╝~n~n'),
    
    Input = _{
        method: "auto",
        docks: [
            _{
                dockId: "Busy",
                size: 50,
                cranes: 5,
                multiCranes: 1,
                vessels: [
                    _{id: "v1", arrival: 0, departure: 100, unload: 25, load: 25},
                    _{id: "v2", arrival: 5, departure: 80, unload: 20, load: 20},
                    _{id: "v3", arrival: 8, departure: 90, unload: 15, load: 15},
                    _{id: "v4", arrival: 12, departure: 95, unload: 18, load: 17}
                ]
            },
            _{
                dockId: "Empty",
                size: 100,
                cranes: 4,
                multiCranes: 1,
                vessels: []  % Dock vazia
            }
        ]
    },
    
    schedule_multi_dock_with_optimization(Input, Result),
    
    get_dict(dockResults, Result, Docks),
    format('~nDock Allocation After Optimization:~n'),
    forall(member(D, Docks),
           (get_dict(dockId, D, DId),
            get_dict(vesselCount, D, VCount),
            get_dict(vessels, D, Vessels),
            format('  [~w] ~w vessels: ', [DId, VCount]),
            maplist([V, Id]>>(get_dict(id, V, Id)), Vessels, Ids),
            format('~w~n', [Ids]))).

%-----------------------------------------------
%   DEMO: Caso sem Docks Compatíveis
%-----------------------------------------------

demo_no_compatible :-
    format('~n╔═════════════════════════════════════════════════════════════╗~n'),
    format('║  DEMO: Rejected Vessel Stays When No Compatible Dock       ║~n'),
    format('╚═════════════════════════════════════════════════════════════╝~n~n'),
    
    Input = _{
        method: "auto",
        docks: [
            _{
                dockId: "Large",
                size: 100,
                cranes: 5,
                multiCranes: 1,
                vessels: [
                    _{id: "v1", arrival: 0, departure: 100, unload: 25, load: 25},
                    _{id: "v2", arrival: 5, departure: 80, unload: 20, load: 20}
                ]
            },
            _{
                dockId: "Small",
                size: 30,  % Muito pequena para receber rejeitados
                cranes: 2,
                multiCranes: 1,
                vessels: []
            }
        ]
    },
    
    schedule_multi_dock_with_optimization(Input, Result),
    
    format('~nResult: Rejected vessel stays in original dock~n'),
    get_dict(optimization, Result, OptInfo),
    get_dict(vesselsRejected, OptInfo, NumRejected),
    format('Vessels identified for reallocation: ~w~n', [NumRejected]),
    format('(But stayed in original dock due to size constraints)~n~n').

%-----------------------------------------------
%   RUN ALL DEMOS
%-----------------------------------------------

run_all_demos :-
    demo_comparison,
    demo_empty_dock,
    demo_no_compatible,
    
    format('╔═════════════════════════════════════════════════╗~n'),
    format('║  ALL DEMOS COMPLETED                            ║~n'),
    format('╚═════════════════════════════════════════════════╝~n~n').
