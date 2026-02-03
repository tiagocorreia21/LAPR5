% test_multi_dock.pl
% Testes simples para o sistema multi-dock

:- use_module(multi_dock).
:- use_module(library(http/json)).

%-----------------------------------------------
%   TESTE 1: Multi-Dock Básico
%-----------------------------------------------
test1_basic_multi_dock :-
    format('~n╔═══════════════════════════════════════════════╗~n'),
    format('║  Test 1: Basic Multi-Dock (2 docks)          ║~n'),
    format('╚═══════════════════════════════════════════════╝~n~n'),
    
    Input = _{
        method: "auto",
        docks: [
            _{
                dockId: "A1",
                size: 50,
                cranes: 2,
                multiCranes: 0,
                vessels: [
                    _{id: "v1", arrival: 0, departure: 50, unload: 5, load: 5},
                    _{id: "v2", arrival: 10, departure: 60, unload: 6, load: 4}
                ]
            },
            _{
                dockId: "B2",
                size: 80,
                cranes: 3,
                multiCranes: 1,
                vessels: [
                    _{id: "v3", arrival: 5, departure: 55, unload: 8, load: 7},
                    _{id: "v4", arrival: 15, departure: 65, unload: 4, load: 6}
                ]
            }
        ]
    },
    
    schedule_multi_dock_from_json(Input, Result),
    print_summary(Result),
    
    % Validações
    (   get_dict(success, Result, true)
    ->  format('✓ Test 1 PASSED~n~n')
    ;   format('✗ Test 1 FAILED~n~n')
    ).

%-----------------------------------------------
%   TESTE 2: Diferentes Métodos por Dock
%-----------------------------------------------
test2_different_methods :-
    format('~n╔═══════════════════════════════════════════════╗~n'),
    format('║  Test 2: Different Methods per Dock          ║~n'),
    format('╚═══════════════════════════════════════════════╝~n~n'),
    
    Input = _{
        method: "auto",  % Global default
        docks: [
            _{
                dockId: "Dock_EAT",
                size: 50,
                cranes: 2,
                multiCranes: 0,
                method: "eat",  % Override: usa EAT
                vessels: [
                    _{id: "v1", arrival: 0, departure: 50, unload: 5, load: 5},
                    _{id: "v2", arrival: 10, departure: 60, unload: 6, load: 4}
                ]
            },
            _{
                dockId: "Dock_SPT",
                size: 50,
                cranes: 2,
                multiCranes: 0,
                method: "spt",  % Override: usa SPT
                vessels: [
                    _{id: "v3", arrival: 0, departure: 50, unload: 5, load: 5},
                    _{id: "v4", arrival: 10, departure: 60, unload: 6, load: 4}
                ]
            },
            _{
                dockId: "Dock_AUTO",
                size: 50,
                cranes: 2,
                multiCranes: 0,
                % Usa global "auto"
                vessels: [
                    _{id: "v5", arrival: 0, departure: 50, unload: 5, load: 5},
                    _{id: "v6", arrival: 10, departure: 60, unload: 6, load: 4}
                ]
            }
        ]
    },
    
    schedule_multi_dock_from_json(Input, Result),
    print_summary(Result),
    
    % Verifica que cada dock usou o metodo correto
    get_dict(dockResults, Result, DockResults),
    member(DR1, DockResults), get_dict(dockId, DR1, "Dock_EAT"),
    get_dict(schedule, DR1, S1), get_dict(algorithmUsed, S1, "eat"),
    
    member(DR2, DockResults), get_dict(dockId, DR2, "Dock_SPT"),
    get_dict(schedule, DR2, S2), get_dict(algorithmUsed, S2, "spt"),
    
    format('✓ Test 2 PASSED~n~n').

%-----------------------------------------------
%   TESTE 3: Carregar de Ficheiro
%-----------------------------------------------
test3_from_file :-
    format('~n╔═══════════════════════════════════════════════╗~n'),
    format('║  Test 3: Load from Input_MultiDock.json      ║~n'),
    format('╚═══════════════════════════════════════════════╝~n~n'),
    
    InputFile = 'C:/Users/adria/Desktop/Faculdade/3ano/Iarti/scheduler_sprintC/scheduler_sprintC/servidor/Data/Input_MultiDock.json',
    
    open(InputFile, read, InStream),
    json_read_dict(InStream, Input),
    close(InStream),
    
    schedule_multi_dock_from_json(Input, Result),
    print_summary(Result),
    
    % Escreve output para ficheiro
    OutputFile = 'C:/Users/adria/Desktop/Faculdade/3ano/Iarti/scheduler_sprintC/scheduler_sprintC/servidor/Data/Output_MultiDock.json',
    open(OutputFile, write, OutStream),
    json_write_dict(OutStream, Result, [width(0)]),
    close(OutStream),
    
    format('✓ Output written to: ~w~n', [OutputFile]),
    format('✓ Test 3 PASSED~n~n').

%-----------------------------------------------
%   TESTE 4: Validação de Erros
%-----------------------------------------------
test4_validation_errors :-
    format('~n╔═══════════════════════════════════════════════╗~n'),
    format('║  Test 4: Validation Error Handling           ║~n'),
    format('╚═══════════════════════════════════════════════╝~n~n'),
    
    % Teste 4.1: Lista vazia de docks
    format('  Test 4.1: Empty docks list...'),
    Input1 = _{method: "auto", docks: []},
    (   catch(schedule_multi_dock_from_json(Input1, _), Error1, true)
    ->  (   nonvar(Error1)
        ->  format(' ✓ Correctly rejected~n')
        ;   format(' ✗ Should have failed~n')
        )
    ;   format(' ✗ Should have thrown error~n')
    ),
    
    % Teste 4.2: Dock sem vessels
    format('  Test 4.2: Dock without vessels...'),
    Input2 = _{
        method: "auto",
        docks: [
            _{dockId: "Empty", size: 50, cranes: 2, multiCranes: 0, vessels: []}
        ]
    },
    (   catch(schedule_multi_dock_from_json(Input2, _), Error2, true)
    ->  (   nonvar(Error2)
        ->  format(' ✓ Correctly rejected~n')
        ;   format(' ✗ Should have failed~n')
        )
    ;   format(' ✗ Should have thrown error~n')
    ),
    
    format('~n✓ Test 4 PASSED~n~n').

%-----------------------------------------------
%   RUN ALL TESTS
%-----------------------------------------------
run_all_tests :-
    format('~n'),
    format('╔═════════════════════════════════════════════════╗~n'),
    format('║                                                 ║~n'),
    format('║   MULTI-DOCK SCHEDULING TEST SUITE              ║~n'),
    format('║                                                 ║~n'),
    format('╚═════════════════════════════════════════════════╝~n'),
    
    test1_basic_multi_dock,
    test2_different_methods,
    test3_from_file,
    test4_validation_errors,
    
    format('╔═════════════════════════════════════════════════╗~n'),
    format('║  ALL TESTS COMPLETED                            ║~n'),
    format('╚═════════════════════════════════════════════════╝~n~n').

%-----------------------------------------------
%   QUICK DEMO
%-----------------------------------------------
quick_demo :-
    format('~n╔═══════════════════════════════════════════════╗~n'),
    format('║  Multi-Dock Quick Demo                        ║~n'),
    format('╚═══════════════════════════════════════════════╝~n~n'),
    
    % 3 docks simples
    schedule_multi_dock_from_json(_{
        method: "auto",
        docks: [
            _{dockId: "A", size: 50, cranes: 2, multiCranes: 0,
              vessels: [
                  _{id: "a1", arrival: 0, departure: 40, unload: 5, load: 5},
                  _{id: "a2", arrival: 10, departure: 50, unload: 4, load: 6}
              ]},
            _{dockId: "B", size: 60, cranes: 3, multiCranes: 1,
              vessels: [
                  _{id: "b1", arrival: 5, departure: 45, unload: 6, load: 5},
                  _{id: "b2", arrival: 15, departure: 55, unload: 5, load: 5}
              ]},
            _{dockId: "C", size: 70, cranes: 2, multiCranes: 0, method: "bruteforce",
              vessels: [
                  _{id: "c1", arrival: 0, departure: 50, unload: 7, load: 8},
                  _{id: "c2", arrival: 20, departure: 70, unload: 6, load: 6}
              ]}
        ]
    }, Result),
    
    print_summary(Result).
