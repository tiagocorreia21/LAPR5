% Bibliotecas 
:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/json)).
:- use_module(library(http/http_json)).

:- use_module(logic, [schedule_from_json_dict/2]).
:- use_module(multi_dock, [
    schedule_multi_dock_from_json/2,
    schedule_multi_dock_with_optimization/2
]).
:- use_module(scheduler_adapter, [schedule_oem_request/2]).

% Handlers HTTP
:- http_handler('/lapr5', responde_ola, []).
:- http_handler('/api/schedule', api_schedule_handler, []). % ← Nova rota para OEM
:- http_handler('/schedule_vessels', schedule_vessels_handler, []).
:- http_handler('/schedule_vessels_from_file', schedule_vessels_from_file_handler, []).
:- http_handler('/schedule_multi_dock', schedule_multi_dock_handler, []).
:- http_handler('/schedule_multi_dock_from_file', schedule_multi_dock_from_file_handler, []).
:- http_handler('/schedule_multi_dock_optimized', schedule_multi_dock_optimized_handler, []).
:- http_handler('/schedule_multi_dock_optimized_from_file', schedule_multi_dock_optimized_from_file_handler, []).

% Criação de servidor HTTP no porto 'Port'
server(Port) :-
    http_server(http_dispatch, [port(Port)]).

% Handler básico de teste
responde_ola(_Request) :-
    format('Content-type: text/plain~n~n'),
    format('Ola Pessoal!~n').

%-----------------------------------------------
%   OEM INTEGRATION - /api/schedule
%-----------------------------------------------
% Handler para integração com OEM Node.js
% Recebe: { targetDay, algorithm, vvns: [...] }
% Retorna: { success, targetDay, algorithmUsed, schedules: [...] }
%
% This handler is now a thin HTTP wrapper. All scheduling logic
% is delegated to scheduler_adapter module.
api_schedule_handler(Request) :-
    catch(
        (
            % Parse JSON request
            http_read_json_dict(Request, DictIn),
            
            % Log request
            get_dict(algorithm, DictIn, Algorithm),
            get_dict(vvns, DictIn, VVNs),
            length(VVNs, NumVVNs),
            format(user_error, '[Servidor] Request: algorithm=~w, vvns=~w~n', [Algorithm, NumVVNs]),
            
            % Delegate to adapter module
            scheduler_adapter:schedule_oem_request(DictIn, ResponseDict),
            
            % Log response
            get_dict(schedules, ResponseDict, Schedules),
            get_dict(algorithmUsed, ResponseDict, AlgorithmUsed),
            length(Schedules, NumSchedules),
            format(user_error, '[Servidor] Response: ~w schedules, algorithmUsed=~w~n', 
                   [NumSchedules, AlgorithmUsed]),
            
            % Return JSON response
            reply_json_dict(ResponseDict)
        ),
        Error,
        (
            % Error handling
            format(user_error, '[Servidor] ERROR: ~w~n', [Error]),
            reply_json_dict(_{
                success: false,
                error: 'Internal scheduler error',
                message: 'Failed to process scheduling request'
            }, [status(500)])
        )
    ).



% Handler que lê JSON do corpo do pedido (POST /schedule_vessels)
schedule_vessels_handler(Request) :-
    http_read_json_dict(Request, DictIn),
    schedule_from_json_dict(DictIn, ResultDict),
    reply_json_dict(ResultDict).

% Handler que lê JSON de um ficheiro no disco (GET /schedule_vessels_from_file)
schedule_vessels_from_file_handler(_Request) :-
    % Ficheiros de input e output
    InputFile  = 'C:/Users/adria/RiderProjects/LEI-SEM5-PI-2025-26-3DI-05/scheduler/servidor/Data/Input.json',
    OutputFile = 'C:/Users/adria/RiderProjects/LEI-SEM5-PI-2025-26-3DI-05/scheduler/servidor/Data/Output.json',

    % Ler JSON de input
    open(InputFile, read, InStream),
    json_read_dict(InStream, DictIn),
    close(InStream),

    % Chamar a lógica
    schedule_from_json_dict(DictIn, ResultDict),

    % Escrever JSON de output em ficheiro
    open(OutputFile, write, OutStream),
    json_write_dict(OutStream, ResultDict, [width(128)]),
    close(OutStream),

    % Responder em JSON via HTTP
    reply_json_dict(ResultDict).

%-----------------------------------------------
%   MULTI-DOCK HANDLERS
%-----------------------------------------------

% Handler que lê JSON do corpo do pedido (POST /schedule_multi_dock)
schedule_multi_dock_handler(Request) :-
    http_read_json_dict(Request, DictIn),
    schedule_multi_dock_from_json(DictIn, ResultDict),
    reply_json_dict(ResultDict).

% Handler que lê JSON de um ficheiro no disco (GET /schedule_multi_dock_from_file)
schedule_multi_dock_from_file_handler(_Request) :-
    % Ficheiros de input e output
    InputFile  = 'C:/Users/adria/RiderProjects/LEI-SEM5-PI-2025-26-3DI-05/scheduler/servidor/Data/Input_MultiDock.json',
    OutputFile = 'C:/Users/adria/RiderProjects/LEI-SEM5-PI-2025-26-3DI-05/scheduler/servidor/Data/Output_MultiDock.json',

    % Ler JSON de input
    open(InputFile, read, InStream),
    json_read_dict(InStream, DictIn),
    close(InStream),

    % Chamar a lógica multi-dock
    schedule_multi_dock_from_json(DictIn, ResultDict),

    % Escrever JSON de output em ficheiro (com indentação)
    open(OutputFile, write, OutStream),
    json_write_dict(OutStream, ResultDict, [width(80), tab(2)]),
    close(OutStream),

    % Responder em JSON via HTTP
    reply_json_dict(ResultDict).

%-----------------------------------------------
%   MULTI-DOCK OPTIMIZED HANDLERS
%-----------------------------------------------

% Handler que lê JSON do corpo do pedido (POST /schedule_multi_dock_optimized)
% Usa algoritmo de realocação inteligente de vessels
schedule_multi_dock_optimized_handler(Request) :-
    http_read_json_dict(Request, DictIn),
    schedule_multi_dock_with_optimization(DictIn, ResultDict),
    reply_json_dict(ResultDict).

% Handler que lê JSON de um ficheiro no disco (GET /schedule_multi_dock_optimized_from_file)
% Usa algoritmo de realocação inteligente de vessels
schedule_multi_dock_optimized_from_file_handler(_Request) :-
    % Ficheiros de input e output
    InputFile  = 'C:/Users/adria/RiderProjects/LEI-SEM5-PI-2025-26-3DI-05/scheduler/servidor/Data/Input_MultiDock_Test.json',
    OutputFile = 'C:/Users/adria/RiderProjects/LEI-SEM5-PI-2025-26-3DI-05/scheduler/servidor/Data/Output_MultiDock_Optimized.json',

    % Ler JSON de input
    open(InputFile, read, InStream),
    json_read_dict(InStream, DictIn),
    close(InStream),

    % Chamar a lógica multi-dock com otimização
    schedule_multi_dock_with_optimization(DictIn, ResultDict),

    % Escrever JSON de output em ficheiro (com indentação)
    open(OutputFile, write, OutStream),
    json_write_dict(OutStream, ResultDict, [width(80), tab(2)]),
    close(OutStream),

    % Responder em JSON via HTTP
    reply_json_dict(ResultDict).
