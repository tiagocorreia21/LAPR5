# US 4.1.13 - UML Diagrams

Esta pasta contém todos os diagramas PlantUML para a User Story 4.1.13 - Gestão de Incidentes.

## Diagramas Disponíveis

### 1. Diagramas C4 Model

#### [c1.puml](c1.puml) - Context Diagram (Nível 1)
Mostra o contexto do sistema onde o Logistics Operator interage com o Port Management System para gerir incidentes que afetam operações portuárias.

**Elementos:**
- Logistics Operator (utilizador principal)
- Port Management System
- VVE System (sistema de execução de visitas)
- Auth0 (autenticação)

#### [c2.puml](c2.puml) - Container Diagram (Nível 2)
Apresenta a arquitetura de containers: SPA Angular, API Node.js e MongoDB.

**Containers:**
- SPA (Angular) - Interface do utilizador
- OEM API (Node.js + Express) - REST API
- MongoDB - Base de dados de incidentes

### 2. Diagramas de Sequência

#### [c4_create.puml](c4_create.puml) - Criar Incidente
Fluxo detalhado para criação de um novo incidente, incluindo:
- Validação de entrada
- Verificação de unicidade do identifier
- Criação do objeto de domínio
- Persistência em MongoDB
- Status automaticamente definido como ACTIVE

#### [c4_update.puml](c4_update.puml) - Resolver Incidente
Fluxo para resolução de um incidente ativo:
- Recuperação do incidente
- Validação de business rules
- Cálculo automático de duração
- Mudança de status para RESOLVED
- Atualização na base de dados

**Nota:** Inclui exemplo de cálculo de duração (225 minutos)

#### [c4_associate_vve.puml](c4_associate_vve.puml) - Associar VVE
Processo de associação de incidentes com Vessel Visit Executions:
- Seleção de VVEs
- Adição ao array affectedVVEs
- Três opções de escopo: específicos, all ongoing, upcoming

### 3. Diagramas Estruturais

#### [class_diagram.puml](class_diagram.puml) - Diagrama de Classes
Diagrama completo mostrando todas as camadas da arquitetura:

**Domain Layer:**
- Incident (Aggregate Root)
- IncidentSeverity (Value Object com enum)
- IncidentStatus (Value Object)
- IncidentId, Identifier, Description (Value Objects)

**Application Layer:**
- IIncidentService (interface)
- IncidentService (implementação)
- IIncidentDTO (Data Transfer Object)

**Infrastructure Layer:**
- IIncidentRepo (interface)
- IncidentRepo (implementação)
- IncidentMapper
- IIncidentPersistence (schema)

**API Layer:**
- IIncidentController (interface)
- IncidentController (implementação)

#### [data_model.puml](data_model.puml) - Modelo de Dados
Estrutura das collections MongoDB:

**Incidents Collection:**
- Campos principais e tipos
- Indexes (identifier, status, startTime, severity, etc.)
- Campos computados (status, duration)
- Relacionamentos com incidentTypes e VVEs

**Campos Importantes:**
- `identifier`: String único (business key)
- `severity`: Enum (Minor, Major, Critical)
- `status`: Enum (ACTIVE, RESOLVED)
- `duration`: Número calculado em minutos
- `affectedVVEs`: Array de identificadores

#### [component_architecture.puml](component_architecture.puml) - Arquitetura de Componentes
Visão detalhada dos componentes em cada container:

**SPA Components:**
- Incident List
- Incident Detail
- Incident Form
- Incident Service (HTTP client)

**API Components:**
- Routes (18 endpoints REST)
- Controller
- Service
- Domain
- Repository
- Mapper

### 4. Diagramas Comportamentais

#### [state_diagram.puml](state_diagram.puml) - Diagrama de Estados
Ciclo de vida de um incidente:

**Estados:**
- **ACTIVE**: Incidente ativo (endTime = null)
- **RESOLVED**: Incidente resolvido (endTime definido, duration calculado)

**Transições:**
- `createIncident()`: [*] → ACTIVE
- `resolve(endTime)`: ACTIVE → RESOLVED
- `reopen()`: RESOLVED → ACTIVE
- `delete()`: RESOLVED → [*]

**Ações disponíveis por estado:**
- ACTIVE: update, add/remove VVEs
- RESOLVED: view, reopen

#### [activity_diagram.puml](activity_diagram.puml) - Diagrama de Atividades
Fluxo completo desde detecção até resolução:

**Fases:**
1. **Criação**: Detecção → Preenchimento → Validação → Persistência
2. **Gestão**: Monitorização → Updates → Associação VVEs
3. **Resolução**: Resolver → Calcular duração → Arquivo
4. **Reabertura**: (Se necessário) Reopen → Volta a ACTIVE

#### [use_cases.puml](use_cases.puml) - Casos de Uso
Todos os casos de uso organizados por categoria:

**Packages:**
- CRUD Operations (Create, View, Update, Delete)
- Incident Lifecycle (Resolve, Reopen, Calculate Duration)
- VVE Association (Add/Remove VVEs, Flags)
- Filtering & Reporting (Por vessel, date, severity, status)
- Incident Types (Selection, Hierarchy)

**Atores:**
- Logistics Operator (principal - CRUD completo)
- Port Operations Supervisor (read-only + reports)
- System Administrator (audit, delete)

## Como Visualizar

### Opção 1: VS Code com PlantUML Extension
1. Instalar extensão "PlantUML"
2. Abrir qualquer arquivo `.puml`
3. Pressionar `Alt+D` para preview

### Opção 2: PlantUML Online
1. Aceder a https://www.plantuml.com/plantuml/uml/
2. Copiar conteúdo do arquivo `.puml`
3. Colar e visualizar

### Opção 3: Gerar Imagens
```bash
# Instalar PlantUML
npm install -g node-plantuml

# Gerar PNG
puml generate *.puml --png

# Gerar SVG
puml generate *.puml --svg
```

## Relação entre Diagramas

```
c1 (Context)
  └─> c2 (Containers)
        ├─> component_architecture (Components)
        └─> class_diagram (Classes)

use_cases (Casos de Uso)
  ├─> activity_diagram (Fluxo principal)
  ├─> c4_create (UC: Create)
  ├─> c4_update (UC: Resolve)
  └─> c4_associate_vve (UC: Associate)

state_diagram (Estados)
  ├─> c4_update (Transição ACTIVE → RESOLVED)
  └─> activity_diagram (Ciclo completo)

class_diagram (Estrutura estática)
  └─> data_model (Persistência)
```

## Convenções Utilizadas

### Cores
- **#7ACFF5**: Participantes/componentes principais
- **Verde**: Operações bem-sucedidas
- **Vermelho/Laranja**: Incidentes ativos
- **Amarelo**: Severity Major

### Notações
- `<<AggregateRoot>>`: Domain-Driven Design pattern
- `<<ValueObject>>`: Objetos imutáveis
- `<<enum>>`: Enumerações
- `[*]`: Estado inicial/final
- `?`: Campos opcionais/nullable

## Notas Técnicas

### Severity Levels
- **Minor**: Impacto baixo, disrupção mínima
- **Major**: Impacto moderado, atrasos notáveis
- **Critical**: Impacto severo, disrupção significativa

### Status Types
- **ACTIVE**: endTime é null/undefined
- **RESOLVED**: endTime está definido

### Affected Scope
1. **Specific VVEs**: Array `affectedVVEs` com identificadores
2. **All Ongoing**: Flag `affectsAllOngoing = true`
3. **Upcoming**: Flag `affectsUpcoming = true`

Pode combinar múltiplas opções simultaneamente.

### Duration Calculation
```
duration (minutes) = (endTime - startTime) / 60000
```
Exemplo: 3h 45min = 225 minutos

## Referências

- User Story: [us_4113.md](../us_4113.md)
- Domain Implementation: `oem/src/domain/incidents/`
- API Routes: `oem/src/api/routes/incidentRoute.ts`
- Controller: `oem/src/controllers/Controller/incidentController.ts`
- Service: `oem/src/services/Services/incidentService.ts`
- Repository: `oem/src/repos/incidentRepo.ts`

---

**Última Atualização**: 4 de Janeiro de 2026  
**Versão**: 1.0
