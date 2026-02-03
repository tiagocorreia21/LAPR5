%===============================================================================
% QUICK START GUIDE - Multi-Dock System
%===============================================================================
%
% Este ficheiro mostra como usar o sistema multi-dock de forma rápida.
%
%===============================================================================

% ===== PASSO 1: CARREGAR MÓDULOS =====
% Na linha de comando SWI-Prolog:

?- [servidor/multi_dock].
?- [servidor/test_multi_dock].

% ===== PASSO 2: DEMO RÁPIDA =====

?- quick_demo.

% Output esperado:
% ╔═══════════════════════════════════════════════╗
% ║  Multi-Dock Quick Demo                        ║
% ╚═══════════════════════════════════════════════╝
%
% Total Docks:    3
% Total Vessels:  6
% Total Delay:    XXX
% Computation:    XX.XXms

% ===== PASSO 3: TESTE INDIVIDUAL =====

% Teste simples com 2 docks:
?- schedule_multi_dock_from_json(_{
    method: "auto",
    docks: [
        _{dockId: "A", size: 50, cranes: 2, multiCranes: 0,
          vessels: [
              _{id: "v1", arrival: 0, departure: 40, unload: 5, load: 5},
              _{id: "v2", arrival: 10, departure: 50, unload: 4, load: 6}
          ]},
        _{dockId: "B", size: 60, cranes: 3, multiCranes: 1,
          vessels: [
              _{id: "v3", arrival: 5, departure: 45, unload: 6, load: 5}
          ]}
    ]
}, Result), print_summary(Result).

% ===== PASSO 4: TESTE COM FICHEIRO =====

?- test3_from_file.

% Isto:
% 1. Lê: servidor/Data/Input_MultiDock.json
% 2. Processa 4 docks independentemente
% 3. Escreve: servidor/Data/Output_MultiDock.json
% 4. Mostra sumário no ecrã

% ===== PASSO 5: SUITE COMPLETA DE TESTES =====

?- run_all_tests.

% Executa:
% - Test 1: Basic Multi-Dock (2 docks)
% - Test 2: Different Methods per Dock
% - Test 3: Load from Input_MultiDock.json
% - Test 4: Validation Error Handling

% ===== PASSO 6: SERVIDOR HTTP =====

% Terminal 1: Iniciar servidor
?- [servidor/Servidor].
?- server(8080).

% Terminal 2: Testar com curl
% curl http://localhost:8080/schedule_multi_dock_from_file

% Ou POST com JSON:
% curl -X POST http://localhost:8080/schedule_multi_dock \
%   -H "Content-Type: application/json" \
%   -d @servidor/Data/Input_MultiDock.json

% ===== EXEMPLOS DE CONFIGURAÇÃO =====

% Exemplo 1: Todas AUTO
example_all_auto :-
    schedule_multi_dock_from_json(_{
        method: "auto",
        docks: [
            _{dockId: "A", size: 50, cranes: 2, multiCranes: 1, 
              vessels: [_{id: "v1", arrival: 0, departure: 40, unload: 5, load: 5}]},
            _{dockId: "B", size: 60, cranes: 3, multiCranes: 1, 
              vessels: [_{id: "v2", arrival: 5, departure: 45, unload: 6, load: 6}]}
        ]
    }, R), print_summary(R).

% Exemplo 2: Métodos Diferentes
example_different_methods :-
    schedule_multi_dock_from_json(_{
        docks: [
            _{dockId: "EAT_Dock", method: "eat", size: 50, cranes: 2, multiCranes: 0,
              vessels: [_{id: "v1", arrival: 0, departure: 40, unload: 5, load: 5}]},
            _{dockId: "SPT_Dock", method: "spt", size: 60, cranes: 3, multiCranes: 0,
              vessels: [_{id: "v2", arrival: 5, departure: 45, unload: 6, load: 6}]},
            _{dockId: "BF_Dock", method: "bruteforce", size: 70, cranes: 2, multiCranes: 0,
              vessels: [_{id: "v3", arrival: 0, departure: 50, unload: 4, load: 5}]}
        ]
    }, R), print_summary(R).

% Exemplo 3: Single vs Multi Crane
example_crane_comparison :-
    schedule_multi_dock_from_json(_{
        method: "auto",
        docks: [
            _{dockId: "SingleCrane", size: 50, cranes: 1, multiCranes: 0,
              vessels: [
                  _{id: "v1", arrival: 0, departure: 50, unload: 5, load: 5},
                  _{id: "v2", arrival: 10, departure: 60, unload: 6, load: 6}
              ]},
            _{dockId: "MultiCrane", size: 50, cranes: 5, multiCranes: 1,
              vessels: [
                  _{id: "v3", arrival: 0, departure: 50, unload: 5, load: 5},
                  _{id: "v4", arrival: 10, departure: 60, unload: 6, load: 6}
              ]}
        ]
    }, R), print_summary(R).

% ===== TROUBLESHOOTING =====

% Erro: "Docks list cannot be empty"
% Solução: Adicionar pelo menos 1 dock

% Erro: "Invalid configuration for dock"
% Solução: Verificar campos obrigatórios (dockId, size, cranes, vessels)

% Erro: "Invalid multiCranes"
% Solução: multiCranes deve ser 0 ou 1, e dock deve ter cranes >= 1

% ===== MAIS INFORMAÇÃO =====

% Ver documentação completa em:
% - servidor/MULTI_DOCK_README.md
% - servidor/test_multi_dock.pl

%===============================================================================
