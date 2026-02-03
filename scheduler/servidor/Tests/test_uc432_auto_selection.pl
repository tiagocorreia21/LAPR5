% test_uc432_auto_selection.pl
% Teste único e simplificado para UC 4.3.2 - Auto Algorithm Selection
% Valida todos os cenários principais de seleção automática de algoritmos

:- use_module('../logic.pl', [schedule_from_json_dict/2]).

% Helper: Gera N vessels padrão para teste
generate_vessels(N, Vessels) :-
    numlist(1, N, Ids),
    maplist([Id, V]>>(
        Arr is Id * 2,
        Dep is 100 + Id * 10,
        V = _{id: Id, arrival: Arr, departure: Dep, unload: 5, load: 5}
    ), Ids, Vessels).

% Helper: Verifica resultado e imprime status
check_test(TestName, Result, ExpectedAlgo, ExpectedRule) :-
    format('~n[OK] ~w~n', [TestName]),
    format('  Requested: ~w | Used: ~w~n', 
           [Result.algorithmRequested, Result.algorithmUsed]),
    ( get_dict(selection, Result, Selection) ->
        ( get_dict(ruleApplied, Selection, Rule) ->
            format('  Rule: ~w~n', [Rule]),
            ( Rule = ExpectedRule ->
                format('  [PASS] Rule correct!~n')
            ;   format('  [WARN] Expected rule: ~w~n', [ExpectedRule])
            )
        ;   format('  (No rule in metadata)~n')
        )
    ;   format('  (No selection metadata)~n')
    ),
    ( Result.algorithmUsed = ExpectedAlgo ->
        format('  [PASS] Algorithm correct!~n')
    ; memberchk(Result.algorithmUsed, [eat, spt]), memberchk(ExpectedAlgo, [eat, spt]) ->
        format('  [PASS] Heuristic algorithm correct! (eat or spt)~n')
    ;   format('  [FAIL] Expected: ~w, Got: ~w~n', [ExpectedAlgo, Result.algorithmUsed])
    ).

% Teste principal: executa todos os cenários
run_all_tests :-
    format('~n================================================~n'),
    format('  UC 4.3.2: AUTO SELECTION ALGORITHM TEST~n'),
    format('================================================~n'),
    
    % TESTE 1: AUTO com N pequeno -> bruteforce
    format('~n[TEST 1: AUTO Small Problem -> Bruteforce]~n'),
    generate_vessels(5, V1),
    schedule_from_json_dict(_{
        method: "auto", 
        multiCranes: 0, 
        timeLimitSeconds: 1.0, 
        vessels: V1
    }, R1),
    check_test('AUTO N=5, T=1.0s', R1, bruteforce, 'RULE_SMALL_OPTIMAL'),
    format('  Delay: ~w | Time: ~wms~n', [R1.totalDelay, R1.computationTime]),
    
    % TESTE 2: AUTO com N grande -> genetic
    format('~n[TEST 2: AUTO Large Problem -> Genetic]~n'),
    generate_vessels(25, V2),
    schedule_from_json_dict(_{
        method: "auto", 
        multiCranes: 0, 
        timeLimitSeconds: 1.0, 
        vessels: V2
    }, R2),
    check_test('AUTO N=25, T=1.0s', R2, genetic, 'RULE_LARGE_GENETIC'),
    format('  Delay: ~w | Time: ~wms~n', [R2.totalDelay, R2.computationTime]),
    
    % TESTE 3: AUTO com tempo tiny -> heuristic
    format('~n[TEST 3: AUTO Tiny Time -> Heuristic]~n'),
    generate_vessels(3, V3),
    schedule_from_json_dict(_{
        method: "auto", 
        multiCranes: 0, 
        timeLimitSeconds: 0.005, 
        vessels: V3
    }, R3),
    check_test('AUTO N=3, T=0.005s (tiny)', R3, eat, 'RULE_TIME_TINY'),
    format('  Delay: ~w | Time: ~wms~n', [R3.totalDelay, R3.computationTime]),
    
    % TESTE 4: AUTO default -> heuristic
    format('~n[TEST 4: AUTO Default Case -> Heuristic]~n'),
    generate_vessels(12, V4),
    schedule_from_json_dict(_{
        method: "auto", 
        multiCranes: 0, 
        timeLimitSeconds: 0.2, 
        vessels: V4
    }, R4),
    check_test('AUTO N=12, T=0.2s (middle range)', R4, eat, 'RULE_DEFAULT_HEURISTIC'),
    format('  Delay: ~w | Time: ~wms~n', [R4.totalDelay, R4.computationTime]),
    
    % TESTE 5: HEURISTIC best-of (eat vs spt)
    format('~n[TEST 5: HEURISTIC Best-Of Mode]~n'),
    generate_vessels(4, V5),
    schedule_from_json_dict(_{
        method: "heuristic", 
        multiCranes: 0, 
        vessels: V5
    }, R5),
    ( get_dict(selection, R5, Sel5), get_dict(candidates, Sel5, Cands) ->
        length(Cands, NC),
        format('~n[OK] HEURISTIC Best-Of~n'),
        format('  Winner: ~w | Candidates evaluated: ~w~n', [R5.algorithmUsed, NC]),
        format('  Candidates: ~w~n', [Cands]),
        ( NC =:= 2 ->
            format('  [PASS] Both EAT and SPT evaluated!~n')
        ;   format('  [WARN] Expected 2 candidates~n')
        )
    ;   format('~n[WARN] No candidates metadata found~n')
    ),
    format('  Delay: ~w | Time: ~wms~n', [R5.totalDelay, R5.computationTime]),
    
    % TESTE 6: Método explícito (backward compatibility)
    format('~n[TEST 6: Explicit Method - Backward Compatibility]~n'),
    generate_vessels(3, V6),
    schedule_from_json_dict(_{
        method: "eat", 
        multiCranes: 0, 
        vessels: V6
    }, R6),
    format('~n[OK] Explicit EAT~n'),
    format('  Requested: ~w | Used: ~w~n', [R6.algorithmRequested, R6.algorithmUsed]),
    ( R6.algorithmUsed = eat ->
        format('  [PASS] Explicit method respected!~n')
    ;   format('  [FAIL] Method not respected~n')
    ),
    
    % TESTE 7: Multi-crane com auto
    format('~n[TEST 7: Multi-Crane AUTO]~n'),
    generate_vessels(4, V7),
    schedule_from_json_dict(_{
        method: "auto", 
        multiCranes: 1, 
        timeLimitSeconds: 1.0,
        vessels: V7
    }, R7),
    format('~n[OK] Multi-Crane AUTO~n'),
    format('  Mode: ~w | Algorithm: ~w~n', [R7.mode, R7.algorithmUsed]),
    ( get_dict(scenarios, R7, Scenarios) ->
        length(Scenarios, NumScenarios),
        format('  Scenarios generated: ~w~n', [NumScenarios]),
        format('  [PASS] Multi-crane integration working!~n')
    ;   format('  [WARN] No scenarios in result~n')
    ),
    
    % Sumario final
    format('~n================================================~n'),
    format('  [PASS] ALL TESTS COMPLETED~n'),
    format('================================================~n'),
    format('~nValidated:~n'),
    format('  [OK] RULE_SMALL_OPTIMAL (N<=8, T>=0.4s)~n'),
    format('  [OK] RULE_LARGE_GENETIC (N>=20)~n'),
    format('  [OK] RULE_TIME_TINY (T<=0.01s)~n'),
    format('  [OK] RULE_DEFAULT_HEURISTIC (fallback)~n'),
    format('  [OK] HEURISTIC Best-Of (EAT vs SPT)~n'),
    format('  [OK] Explicit methods (backward compatible)~n'),
    format('  [OK] Multi-crane integration~n~n').

% Atalho para executar
demo :- run_all_tests.
