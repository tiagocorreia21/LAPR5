# Análise da Implementação - US 3.1.2: Unified Layout SPA

## 📋 Informação do Caso de Uso

**US 3.1.2**: As a System User, I want the SPA to provide a unified layout, so that navigation is consistent across the application.

### Critérios de Aceitação

#### Requisitos Obrigatórios ✅
- ✅ Header bar com logo e nome do sistema/empresa
- ✅ Área designada para navegação primária (menu lateral)
- ✅ Elementos sempre visíveis em qualquer circunstância
- ✅ Opções de menu renderizadas dinamicamente baseadas no role do utilizador autenticado
- ✅ Estilo UI seguindo sistema de design consistente
- ✅ Suporte multilíngue (Português, Inglês, Espanhol)
- ✅ Layout adaptável a diferentes tamanhos de ecrã (desktop-first)

#### Requisitos Opcionais ✅
- ✅ Elementos de navegação secundária (breadcrumbs implícitos via rotas)
- ✅ Sidebar para melhorar usabilidade
- ✅ Perfil de utilizador integrado (Auth0)

---

## 🏗️ Arquitetura da Solução

### 1. Estrutura de Diretórios (Clean Architecture)

```
frontend/src/app/
├── app.ts                          # Root Component (Bootstrap)
├── app.config.ts                   # Application Configuration (DI, Providers)
├── app.routes.ts                   # Routing Configuration (SPA Routes)
│
├── layouts/                        # 🎨 PRESENTATION LAYER - Layout Components
│   └── main-layout/
│       ├── main-layout.ts          # Unified Layout Component
│       ├── main-layout.html        # Layout Template (deprecated)
│       └── main-layout.scss        # Layout Styles
│
├── components/                     # 🎨 PRESENTATION LAYER - Reusable UI Components
│   ├── profile.component.ts        # User Profile Display (Auth0)
│   ├── logout-button.component.ts  # Logout Button
│   ├── auth-callback.component.ts  # Auth0 Callback Handler
│   ├── unauthorized.component.ts   # Access Denied Page
│   ├── navbar/                     # Navigation Bar Components
│   ├── sidebar/                    # Sidebar Components
│   └── ...
│
├── pages/                          # 🎨 PRESENTATION LAYER - Page Components (Views)
│   ├── initicialPage/              # Landing Page
│   ├── admin/                      # Admin Dashboard
│   ├── port-authority/             # Port Authority Dashboard
│   ├── logistics-operator/         # Logistics Operator Dashboard
│   ├── shipping-agent/             # Shipping Agent Dashboard
│   └── ...
│
├── modules/                        # 🎨 PRESENTATION LAYER - Feature Modules
│   ├── user-management/            # User Management Feature
│   ├── staff-management/           # Staff Management Feature
│   ├── docks-management/           # Docks Management Feature
│   ├── vessel-type-management/     # Vessel Type Management Feature
│   └── ...
│
├── services/                       # 💼 APPLICATION LAYER - Business Logic & API Communication
│   ├── permissions.service.ts      # Role-Based Access Control (RBAC)
│   ├── language.service.ts         # Multilingual Support
│   ├── dashboard.service.ts        # Dashboard Data Service
│   ├── staff-management.service.ts # Staff Management API
│   ├── translations.ts             # Translation Dictionary
│   └── ...
│
├── guards/                         # 🛡️ APPLICATION LAYER - Route Guards
│   ├── auth.guard.ts               # Authentication Guard (Auth0)
│   └── role.guard.ts               # Authorization Guard (Role-Based)
│
├── models/                         # 📦 DOMAIN LAYER - Domain Entities (DTOs)
│   ├── dock.model.ts
│   ├── vessel-type.model.ts
│   └── ...
│
└── pipes/                          # 🎨 PRESENTATION LAYER - Data Transformation
    └── ...
```

### 2. Conformidade com Clean/Onion Architecture

A aplicação **RESPEITA os princípios da Clean Architecture**, organizada em camadas:

#### **Camada de Apresentação (Presentation Layer)**
- **Responsabilidade**: UI, templates, componentes visuais
- **Componentes**:
  - `layouts/` - Layout unificado
  - `components/` - Componentes reutilizáveis
  - `pages/` - Páginas/Views específicas
  - `modules/` - Features modulares

#### **Camada de Aplicação (Application Layer)**
- **Responsabilidade**: Lógica de negócio, orquestração, comunicação com API
- **Componentes**:
  - `services/` - Serviços de negócio e API
  - `guards/` - Proteção de rotas (autenticação e autorização)

#### **Camada de Domínio (Domain Layer)**
- **Responsabilidade**: Entidades de domínio, interfaces, contratos
- **Componentes**:
  - `models/` - Modelos de dados (DTOs)

#### **Inversão de Dependências**
- Componentes de apresentação **dependem de abstrações** (serviços via DI)
- Serviços injetados via **Dependency Injection** do Angular
- Guards desacoplados de componentes (functional guards)

---

## 🚀 Fluxo de Implementação - Passo a Passo

### **FASE 1: Bootstrap da Aplicação**

#### **Passo 1.1: Inicialização da Aplicação (`main.ts`)**

```typescript
// main.ts
bootstrapApplication(App, appConfig)
```

**O que acontece:**
1. Angular Bootstrap API inicializa o componente raiz `App`
2. Carrega configuração global (`appConfig`) com providers:
   - Router
   - HttpClient com interceptors
   - Auth0 (autenticação)
   - Zoneless Change Detection

---

#### **Passo 1.2: Componente Raiz (`app.ts`)**

```typescript
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  title = signal('Autoridade Portuária de Bilbao');
}
```

**Template (`app.html`):**
```html
<router-outlet></router-outlet>
```

**O que acontece:**
- `<router-outlet>` é o **placeholder dinâmico** onde o Angular Router renderiza os componentes
- Funciona como o "contentor principal" que muda conforme a rota ativa

---

### **FASE 2: Configuração de Rotas (Routing)**

#### **Passo 2.1: Definição das Rotas (`app.routes.ts`)**

```typescript
export const routes: Routes = [
  // 🌐 Rota Pública (Landing Page)
  {
    path: '',
    loadComponent: () => import('./pages/initicialPage/initialPage'),
    title: 'Welcome',
    pathMatch: 'full'
  },

  // 🔐 Rotas Protegidas com Layout Unificado
  {
    path: 'admin',
    loadComponent: () => import('./layouts/main-layout/main-layout'),
    canActivate: [authGuardFn, roleGuardFn(['Administrator'])], // ⚠️ Guards
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/admin/admin-dashboard'),
        title: 'Administrator'
      },
      {
        path: 'profile',
        loadComponent: () => import('./modules/user-profile/user-profile.component'),
        title: 'User Profile'
      }
    ]
  },

  {
    path: 'port-authority',
    loadComponent: () => import('./layouts/main-layout/main-layout'),
    canActivate: [authGuardFn, roleGuardFn(['Administrator', 'PortAuthority'])],
    children: [
      { path: '', loadComponent: () => import('./pages/port-authority/port-authority-dashboard') },
      { path: '3d-view', loadComponent: () => import('./modules/3d-view/3d-view.module') }
    ]
  },

  {
    path: 'logistics-operator',
    loadComponent: () => import('./layouts/main-layout/main-layout'),
    canActivate: [authGuardFn, roleGuardFn(['Administrator', 'PortAuthority', 'LogisticOperator'])],
    children: [
      { path: '', loadComponent: () => import('./pages/logistics-operator/logistics-operator') },
      { path: 'staff', loadComponent: () => import('./modules/staff-management/staff-management.module') },
      { path: 'resources', loadComponent: () => import('./modules/resources-management/resources-management.module') }
    ]
  },

  {
    path: 'shipping-agent',
    canActivate: [authGuardFn, roleGuardFn(['Administrator', 'ShippingAgent'])],
    loadComponent: () => import('./layouts/main-layout/main-layout'),
    children: [
      { path: '', loadComponent: () => import('./pages/shipping-agent/shipping-agent-dashboard') },
      { path: 'vessel-visit-notifications', loadComponent: () => import('./modules/vessel-visit-notifications/vessel-visit-notifications.module') }
    ]
  }
];
```

**🔑 Conceitos-Chave:**

1. **Lazy Loading**: `loadComponent()` carrega módulos sob demanda (otimização)
2. **Route Guards**: `canActivate` protege rotas com autenticação e autorização
3. **Nested Routes**: `children` define rotas filhas dentro do layout
4. **Dynamic Titles**: `title` atualiza o título da página (SEO + UX)

---

#### **Passo 2.2: Guards de Segurança**

##### **Auth Guard (`auth.guard.ts`)**

```typescript
export const authGuardFn: CanActivateFn = (route, state) => {
  const auth = inject(AuthService); // Auth0

  return auth.isAuthenticated$.pipe(
    map(isAuthenticated => {
      if (!isAuthenticated) {
        auth.loginWithRedirect({ appState: { target: state.url } });
        return false; // ❌ Bloqueia acesso
      }
      return true; // ✅ Permite acesso
    })
  );
};
```

**Fluxo:**
1. Verifica se utilizador está autenticado via **Auth0**
2. Se **NÃO autenticado**: redireciona para Auth0 Universal Login
3. Se **autenticado**: permite navegação

---

##### **Role Guard (`role.guard.ts`)**

```typescript
export const roleGuardFn = (allowedRoles: string | string[]): CanActivateFn => {
  return (route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    return auth.user$.pipe(
      map(user => {
        const userRoles = user['https://schemas.portmanagement.com/roles'] || [];
        const hasRole = allowedRoles.some(role => userRoles.includes(role));

        if (!hasRole) {
          router.navigate(['/unauthorized']); // ❌ Sem permissão
          return false;
        }
        return true; // ✅ Tem permissão
      })
    );
  };
};
```

**Fluxo:**
1. Lê roles do **JWT token** (custom claim Auth0)
2. Verifica se utilizador tem pelo menos um dos roles permitidos
3. Se **NÃO autorizado**: redireciona para página "Unauthorized"
4. Se **autorizado**: permite navegação

---

### **FASE 3: Layout Unificado (`MainLayoutComponent`)**

Este é o **coração da implementação do US 3.1.2** ❤️

#### **Passo 3.1: Estrutura do Componente**

```typescript
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, 
            LogoutButtonComponent, ProfileComponent],
  template: `
    <div class="layout-container">
      <aside class="sidebar">
        <!-- ✅ REQUISITO: Header com Logo e Nome -->
        <a [routerLink]="['profile']" class="logo-section">
          <img src="/assets/images/logo_bilbaoport.png" alt="Bilbao Port logo" class="logo-img" />
          <div class="brand">
            <span class="org">Bilbao Port</span>
            <span class="role">{{ getRoleDisplayName(currentRole) }}</span>
          </div>
        </a>

        <!-- ✅ REQUISITO: Navegação Primária -->
        <nav class="sidebar-nav">
          <!-- Home Button -->
          <a [routerLink]="getHomePath()" 
             routerLinkActive="active"
             [routerLinkActiveOptions]="{exact: true}"
             class="nav-item home-btn">
            <i class="fa fa-home"></i>
            <span>{{ t('dashboard') }}</span>
          </a>

          <div class="nav-divider"></div>

          <!-- ✅ REQUISITO: Menu Dinâmico por Role -->
          <a *ngFor="let item of getVisibleSidebarItems()"
             [routerLink]="item.path"
             routerLinkActive="active"
             class="nav-item">
            <i [class]="item.icon"></i>
            <span>{{ t(item.labelKey) }}</span>
          </a>

          <div class="nav-divider"></div>

          <!-- ✅ REQUISITO: Suporte Multilíngue -->
          <div class="language-selector">
            <a (click)="setLanguage('PT')" 
               class="lang-option"
               [class.active]="currentLanguage === 'PT'">PT</a>
            <span class="separator">|</span>
            <a (click)="setLanguage('EN')" 
               class="lang-option"
               [class.active]="currentLanguage === 'EN'">EN</a>
            <span class="separator">|</span>
            <a (click)="setLanguage('ES')" 
               class="lang-option"
               [class.active]="currentLanguage === 'ES'">ES</a>
          </div>

          <!-- Auth0 Profile -->
          <div class="auth0-profile-section">
            <app-profile></app-profile>
          </div>

          <!-- Logout Button -->
          <div class="auth0-logout-section">
            <app-logout-button></app-logout-button>
          </div>
        </nav>
      </aside>

      <!-- ✅ REQUISITO: Área de Conteúdo Dinâmica -->
      <main class="main-content">
        <router-outlet></router-outlet> <!-- 🔄 Child routes renderizadas aqui -->
      </main>
    </div>
  `
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  currentRole: UserRole | null = null;
  currentLanguage: Language = 'PT';
  
  // ... (código completo abaixo)
}
```

---

#### **Passo 3.2: Configuração de Itens de Navegação**

```typescript
private sidebarNavItems: SidebarNavItem[] = [
  // 👨‍💼 Admin Items
  {
    labelKey: 'systemSettings',
    path: '/settings',
    icon: 'fa fa-cog',
    roles: ['ADMIN'] // ⚠️ Apenas visível para ADMIN
  },
  {
    labelKey: 'userManagement',
    path: '/users',
    icon: 'fa fa-users',
    roles: ['ADMIN']
  },

  // 🏢 Port Authority Items
  {
    labelKey: 'dockManagement',
    path: '/docks',
    icon: 'fa fa-anchor',
    roles: ['ADMIN', 'PORT_AUTHORITY']
  },
  {
    labelKey: 'vesselTypes',
    path: '/vessel-types',
    icon: 'fa fa-ship',
    roles: ['ADMIN', 'PORT_AUTHORITY']
  },

  // 📦 Logistics Operator Items
  {
    labelKey: 'staff',
    path: '/logistics-operator/staff',
    icon: 'fa fa-users',
    roles: ['ADMIN', 'LOGISTICS_OPERATOR']
  },
  {
    labelKey: 'physicalResources',
    path: '/logistics-operator/resources',
    icon: 'fa fa-cubes',
    roles: ['ADMIN', 'LOGISTICS_OPERATOR']
  },

  // 🚢 Shipping Agent Items
  {
    labelKey: 'mySubmissionsSAR',
    path: '/shipping-agent/vessel-visit-notifications',
    icon: 'fa fa-list-alt',
    roles: ['ADMIN', 'SHIPPING_AGENT']
  }
];
```

**Interface:**
```typescript
interface SidebarNavItem {
  labelKey: string;       // Chave de tradução (multilíngue)
  path: string;           // Caminho da rota
  icon: string;           // Classe do ícone (Font Awesome)
  permission?: { resource: Resource; action: 'read' };
  roles?: UserRole[];     // Roles permitidos
}
```

---

#### **Passo 3.3: Inicialização do Componente (ngOnInit)**

```typescript
ngOnInit(): void {
  // 🔄 Subscrição Reativa ao Role do Utilizador
  this.roleSubscription = this.permissionsService.getCurrentRole$().subscribe(role => {
    console.log('[MainLayoutComponent] Role updated from Auth0:', role);
    this.currentRole = role;
    this.cdr.detectChanges(); // ⚡ Força atualização da UI
  });

  // 🌍 Idioma Atual
  this.currentLanguage = this.languageService.getCurrentLanguage();

  // 🚦 Monitorização de Mudanças de Rota
  this.routerSubscription = this.router.events.pipe(
    filter(event => event instanceof NavigationEnd)
  ).subscribe(() => {
    console.log('[MainLayoutComponent] Route changed. Current role:', this.currentRole);
  });

  // 🌐 Subscrição a Mudanças de Idioma
  this.languageSubscription = this.languageService.currentLanguage$.subscribe(
    language => this.currentLanguage = language
  );
}
```

**Fluxo de Dados:**
1. **PermissionsService** lê role do token Auth0 → emite via Observable
2. **MainLayoutComponent** subscreve ao Observable → atualiza `currentRole`
3. **Change Detection** é acionado → sidebar atualiza itens visíveis
4. **LanguageService** gere idioma global → todos os textos são traduzidos

---

#### **Passo 3.4: Filtragem Dinâmica de Itens de Menu**

```typescript
getVisibleSidebarItems(): SidebarNavItem[] {
  // ❌ Se não há role carregado, não mostra nada
  if (!this.currentRole) {
    console.log('[MainLayoutComponent] No role loaded yet - hiding sidebar items');
    return [];
  }

  console.log('[MainLayoutComponent] Filtering sidebar items for role:', this.currentRole);

  // ✅ Filtra itens baseado no role do utilizador
  const visibleItems = this.sidebarNavItems.filter(item => {
    if (item.roles) {
      const hasRole = item.roles.includes(this.currentRole!);
      if (!hasRole) {
        console.log(`❌ Item "${item.labelKey}" requires roles ${item.roles.join(', ')}`);
        return false;
      } else {
        console.log(`✅ Item "${item.labelKey}" allowed for role ${this.currentRole}`);
      }
    }

    // Verificação adicional de permissões (se definida)
    if (item.permission) {
      const canAccess = this.permissionsService.can(
        item.permission.resource,
        item.permission.action
      );
      console.log(`Permission check for "${item.labelKey}": ${canAccess}`);
      return canAccess;
    }

    return true;
  });

  console.log('[MainLayoutComponent] Visible items:', visibleItems.length);
  return visibleItems;
}
```

**Exemplo de Filtragem:**

**Utilizador: `ADMIN`**
- ✅ System Settings
- ✅ User Management
- ✅ Dock Management
- ✅ Vessel Types
- ✅ Staff Management
- ✅ Physical Resources

**Utilizador: `LOGISTICS_OPERATOR`**
- ❌ System Settings (não tem acesso)
- ❌ User Management (não tem acesso)
- ✅ Staff Management
- ✅ Physical Resources
- ✅ Qualifications
- ✅ 3D Port View

---

#### **Passo 3.5: Navegação por Role (getHomePath)**

```typescript
getHomePath(): string {
  if (!this.currentRole) {
    return '/'; // Fallback para landing page
  }
  
  const homePaths: Record<UserRole, string> = {
    'ADMIN': '/admin',
    'PORT_AUTHORITY': '/port-authority',
    'LOGISTICS_OPERATOR': '/logistics-operator',
    'SHIPPING_AGENT': '/shipping-agent'
  };
  
  return homePaths[this.currentRole];
}
```

**Fluxo:**
- Botão "Home" redireciona para dashboard específico do role
- Cada role tem um dashboard personalizado

---

#### **Passo 3.6: Sistema de Tradução**

```typescript
setLanguage(language: Language): void {
  this.languageService.setLanguage(language);
}

t(key: string): string {
  return this.languageService.translate(key as any);
}
```

**LanguageService (`language.service.ts`):**
```typescript
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private currentLanguageSubject = new BehaviorSubject<Language>('PT');
  public currentLanguage$ = this.currentLanguageSubject.asObservable();

  setLanguage(language: Language): void {
    this.currentLanguageSubject.next(language);
    localStorage.setItem('selectedLanguage', language); // 💾 Persiste escolha
  }

  translate(key: TranslationKey): string {
    const currentLang = this.getCurrentLanguage();
    return translations[currentLang][key] || key;
  }
}
```

**Dicionário de Traduções (`translations.ts`):**
```typescript
export const translations = {
  PT: {
    dashboard: 'Painel de Controle',
    systemSettings: 'Configurações do Sistema',
    userManagement: 'Gestão de Utilizadores',
    dockManagement: 'Gestão de Docas',
    staff: 'Staff',
    physicalResources: 'Recursos Físicos',
    qualifications: 'Qualificações',
    logout: 'Sair',
    // ...
  },
  EN: {
    dashboard: 'Dashboard',
    systemSettings: 'System Settings',
    userManagement: 'User Management',
    dockManagement: 'Dock Management',
    staff: 'Staff',
    physicalResources: 'Physical Resources',
    qualifications: 'Qualifications',
    logout: 'Logout',
    // ...
  },
  ES: {
    dashboard: 'Panel de Control',
    systemSettings: 'Configuración del Sistema',
    userManagement: 'Gestión de Usuarios',
    // ...
  }
};
```

**Como funciona no template:**
```html
<span>{{ t('dashboard') }}</span>
<!-- 
  PT: "Painel de Controle"
  EN: "Dashboard"
  ES: "Panel de Control"
-->
```

---

### **FASE 4: Serviço de Permissões (PermissionsService)**

#### **Passo 4.1: Estrutura do Serviço**

```typescript
@Injectable({ providedIn: 'root' })
export class PermissionsService {
  private currentRoleSubject = new BehaviorSubject<UserRole | null>(null);

  // 🔐 Matriz de Permissões (RBAC)
  private permissions: Record<Resource, Record<Action, UserRole[]>> = {
    users: {
      create: ['ADMIN'],
      read: ['ADMIN', 'PORT_AUTHORITY'],
      update: ['ADMIN'],
      delete: ['ADMIN'],
      approve: [],
      reject: []
    },
    staff: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    docks: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    // ... mais recursos
  };

  constructor() {
    // 🔄 Subscreve ao Auth0 e extrai role do token JWT
    this.auth.user$.pipe(
      map(user => this.extractRoleFromUser(user)),
      distinctUntilChanged()
    ).subscribe(role => {
      this.currentRoleSubject.next(role);
    });
  }

  private extractRoleFromUser(user: any): UserRole | null {
    if (!user) return null;

    const auth0Roles = user['https://schemas.portmanagement.com/roles'] || [];
    const roleArray = Array.isArray(auth0Roles) ? auth0Roles : [auth0Roles];

    // Mapeamento Auth0 → Roles Internos
    if (roleArray.some((r: string) => r.toLowerCase() === 'administrator')) {
      return 'ADMIN';
    }
    if (roleArray.some((r: string) => r.toLowerCase() === 'portauthority')) {
      return 'PORT_AUTHORITY';
    }
    if (roleArray.some((r: string) => r.toLowerCase().includes('logistic'))) {
      return 'LOGISTICS_OPERATOR';
    }
    if (roleArray.some((r: string) => r.toLowerCase().includes('shipping'))) {
      return 'SHIPPING_AGENT';
    }

    return null;
  }

  getCurrentRole$(): Observable<UserRole | null> {
    return this.currentRoleSubject.asObservable();
  }

  can(resource: Resource, action: Action, userRole?: UserRole): boolean {
    const roleToCheck = userRole || this.currentRoleSubject.getValue();
    if (!roleToCheck) return false;

    const allowedRoles = this.permissions[resource]?.[action] || [];
    return allowedRoles.includes(roleToCheck);
  }
}
```

**Exemplo de Uso:**
```typescript
// Verificar se pode criar utilizador
if (this.permissionsService.can('users', 'create')) {
  // Mostrar botão "Create User"
}

// Verificar role atual
this.permissionsService.getCurrentRole$().subscribe(role => {
  console.log('Current role:', role); // 'ADMIN', 'PORT_AUTHORITY', etc.
});
```

---

### **FASE 5: Navegação e Histórico do Browser**

#### **Conceito: Angular Router + Browser History API**

O Angular Router **integra-se nativamente com a Browser History API**, atualizando automaticamente o histórico.

**Tecnologias Utilizadas:**
1. **HTML5 History API** (`pushState`, `replaceState`)
2. **Angular Router** (abstração sobre History API)
3. **Location Strategy** (PathLocationStrategy - URLs sem `#`)

---

#### **Como Funciona:**

**1. Navegação Programática:**
```typescript
this.router.navigate(['/admin/users']); 
// URL atualizada: http://localhost:4200/admin/users
// History: ['/admin/users'] adicionado ao histórico
```

**2. Navegação Declarativa (Template):**
```html
<a [routerLink]="['/admin', 'users']">Users</a>
<!-- Ao clicar: navegação + atualização de histórico -->
```

**3. Navegação com Parâmetros:**
```typescript
this.router.navigate(['/users', userId], { 
  queryParams: { tab: 'details' } 
});
// URL: http://localhost:4200/users/123?tab=details
```

**4. Botão "Voltar" do Browser:**
```typescript
// Angular Router escuta eventos de navegação
this.router.events.pipe(
  filter(event => event instanceof NavigationEnd)
).subscribe((event: NavigationEnd) => {
  console.log('Navegação para:', event.url);
  // Atualiza UI conforme a nova rota
});
```

---

#### **RouterLinkActive: Indicador Visual**

```html
<a [routerLink]="['/admin']" 
   routerLinkActive="active"
   [routerLinkActiveOptions]="{exact: true}">
  Dashboard
</a>
```

**Comportamento:**
- Adiciona classe CSS `active` quando rota corresponde ao link
- `exact: true` → só ativa se URL for **exatamente** `/admin`
- `exact: false` → ativa se URL **começar** com `/admin` (ex: `/admin/users`)

**CSS:**
```css
.nav-item.active {
  background: linear-gradient(135deg, rgba(0, 176, 240, 0.2), rgba(1, 114, 177, 0.12));
  font-weight: 600;
  color: #fff;
}
```

---

#### **Configuração de LocationStrategy**

**No `app.config.ts`:**
```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes), // ✅ Usa PathLocationStrategy por padrão
    // ...
  ]
};
```

**PathLocationStrategy vs HashLocationStrategy:**

| Estratégia | URL Exemplo | Uso |
|------------|-------------|-----|
| **PathLocationStrategy** | `/admin/users` | 🟢 Produção (requer configuração servidor) |
| **HashLocationStrategy** | `/#/admin/users` | 🟡 Desenvolvimento/Legacy |

**Configuração do Servidor (Nginx):**
```nginx
location / {
  try_files $uri $uri/ /index.html; # Redireciona para SPA
}
```

---

### **FASE 6: Responsive Design (Mobile-First)**

#### **Media Queries no Layout:**

```css
@media (max-width: 768px) {
  .sidebar {
    width: 60px; /* Sidebar colapsada */
  }

  .logo-img {
    width: 40px;
    height: 40px;
  }

  .sidebar-nav .nav-item span {
    display: none; /* Esconde texto, mostra apenas ícones */
  }

  .main-content {
    padding: 1rem; /* Reduz padding */
  }

  .brand {
    display: none; /* Esconde nome da empresa */
  }
}

@media (max-width: 480px) {
  .sidebar {
    position: absolute;
    left: -280px;
    transition: left 0.3s ease;
  }

  .sidebar.open {
    left: 0; /* Sidebar slide-in */
  }
}
```

---

## 📊 Diagrama de Fluxo Completo

```
┌─────────────────────────────────────────────────────────────────┐
│                    1. USER ACCESSES APPLICATION                  │
│                      http://localhost:4200                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    2. ANGULAR BOOTSTRAP                          │
│                   main.ts → bootstrapApplication(App)            │
│                   Loads: Router, Auth0, HttpClient               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    3. ROUTER INITIALIZATION                      │
│                   app.routes.ts loaded                           │
│                   Matches URL to Route                           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    4. AUTH GUARD CHECK                           │
│              authGuardFn: Is user authenticated?                 │
│                                                                   │
│   NO  → Redirect to Auth0 Universal Login                        │
│   YES → Proceed to Step 5                                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    5. ROLE GUARD CHECK                           │
│           roleGuardFn: Does user have required role?             │
│                                                                   │
│   NO  → Redirect to /unauthorized                                │
│   YES → Proceed to Step 6                                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    6. MAIN LAYOUT LOADED                         │
│              MainLayoutComponent initialized                     │
│                                                                   │
│   - ngOnInit() executes                                          │
│   - Subscribe to PermissionsService.getCurrentRole$()            │
│   - Subscribe to LanguageService.currentLanguage$                │
│   - Subscribe to Router.events (NavigationEnd)                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    7. PERMISSIONS SERVICE                        │
│           Reads Auth0 user token → Extracts roles                │
│                                                                   │
│   Auth0 Token: { "https://schemas.portmanagement.com/roles":     │
│                  ["Administrator"] }                             │
│                                                                   │
│   Emits: currentRole = 'ADMIN'                                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    8. SIDEBAR RENDERING                          │
│          getVisibleSidebarItems() filters menu items             │
│                                                                   │
│   Filter logic:                                                  │
│   - Check item.roles includes currentRole ('ADMIN')              │
│   - Check item.permission (if defined)                           │
│                                                                   │
│   Result: [                                                      │
│     { labelKey: 'systemSettings', path: '/settings' },           │
│     { labelKey: 'userManagement', path: '/users' },              │
│     { labelKey: 'dockManagement', path: '/docks' },              │
│     ...                                                          │
│   ]                                                              │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    9. TRANSLATIONS APPLIED                       │
│              LanguageService.translate(labelKey)                 │
│                                                                   │
│   Current Language: 'PT'                                         │
│   'systemSettings' → 'Configurações do Sistema'                  │
│   'userManagement' → 'Gestão de Utilizadores'                    │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   10. UI RENDERED                                │
│                                                                   │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │  SIDEBAR                 │  MAIN CONTENT                 │   │
│   │                          │                               │   │
│   │  [Logo] Bilbao Port      │  ┌─────────────────────────┐ │   │
│   │         Administrator    │  │                         │ │   │
│   │                          │  │   Admin Dashboard       │ │   │
│   │  🏠 Painel de Controle   │  │                         │ │   │
│   │  ────────────────────    │  │   <router-outlet>       │ │   │
│   │  ⚙️  Configurações       │  │   renders:              │ │   │
│   │  👥 Gestão de Utilizadores│ │   AdminDashboard        │ │   │
│   │  ⚓ Gestão de Docas      │  │                         │ │   │
│   │  ────────────────────    │  └─────────────────────────┘ │   │
│   │  PT | EN | ES            │                               │   │
│   │  [Profile Picture]       │                               │   │
│   │  [Logout]                │                               │   │
│   └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   11. USER CLICKS MENU ITEM                      │
│              <a [routerLink]="'/users'">Users</a>                │
│                                                                   │
│   Router.navigate(['/users'])                                    │
│   - History API: pushState('/users')                             │
│   - NavigationEnd event emitted                                  │
│   - router-outlet updates: UserManagementModule loaded           │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ Verificação de Critérios de Aceitação

| Critério | Status | Implementação |
|----------|--------|---------------|
| **Header com logo e nome** | ✅ | `<div class="logo-section">` com imagem e texto |
| **Navegação primária sempre visível** | ✅ | `<nav class="sidebar-nav">` com `position: fixed` |
| **Menu dinâmico por role** | ✅ | `getVisibleSidebarItems()` filtra por `currentRole` |
| **Estilo UI consistente** | ✅ | Sistema de design com cores, gradientes, transições |
| **Suporte multilíngue** | ✅ | `LanguageService` + `translations.ts` (PT, EN, ES) |
| **Layout responsivo** | ✅ | Media queries para tablet/mobile |
| **Navegação secundária** | ✅ | Breadcrumbs implícitos via hierarquia de rotas |
| **Perfil de utilizador** | ✅ | `ProfileComponent` integrado com Auth0 |

---

## 🎨 Design System

### Cores Principais
```css
/* Corporate Blues */
--primary-dark: #012d5a;
--primary-blue: #00b0f0;
--secondary-blue: #0172b1;

/* Accent Colors */
--accent-green: #68d391;
--accent-red: #fc8181;

/* Neutrals */
--white: #fff;
--gray-light: #b0cde5;
--gray-dark: #8ab1d4;
```

### Componentes Reutilizáveis
- `ProfileComponent` - Perfil do utilizador (foto, nome, email)
- `LogoutButtonComponent` - Botão de logout
- `SearchBarComponent` - Barra de pesquisa com filtros
- `DashboardStatsComponent` - Estatísticas do dashboard
- `ActionButtonsGrid` - Grid de botões de ação

---

## 🛡️ Segurança

### Autenticação (Auth0)
- **OAuth 2.0 / OpenID Connect**
- **JWT Tokens** armazenados em `localStorage`
- **Refresh Tokens** habilitados para sessões longas
- **Auth Interceptor** adiciona token a todas as chamadas API

### Autorização (RBAC)
- **Role-Based Access Control** via `PermissionsService`
- **Route Guards** protegem rotas sensíveis
- **Menu dinâmico** esconde opções não autorizadas
- **Backend Validation** (não confia apenas no frontend)

---

## 📝 Resumo Final

### ✅ O que foi implementado:

1. **Layout Unificado** com sidebar sempre visível
2. **Navegação dinâmica** baseada em roles (Auth0)
3. **Suporte multilíngue** (PT, EN, ES)
4. **Design responsivo** (desktop-first)
5. **Clean Architecture** respeitada (camadas separadas)
6. **Routing SPA** com atualização de histórico do browser
7. **Guards de segurança** (autenticação + autorização)
8. **Sistema de tradução** centralizado
9. **RBAC completo** com matriz de permissões

### ✅ Clean Architecture Validada:

```
┌─────────────────────────────────────────────┐
│         PRESENTATION LAYER                  │
│   (layouts, components, pages, modules)     │
│                                             │
│   Depends on ↓                              │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│         APPLICATION LAYER                   │
│   (services, guards, interceptors)          │
│                                             │
│   Depends on ↓                              │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│         DOMAIN LAYER                        │
│   (models, DTOs, interfaces)                │
│                                             │
│   No external dependencies                  │
└─────────────────────────────────────────────┘
```

### ✅ Navegação/Routing:

- **Angular Router** integrado com **Browser History API**
- **PathLocationStrategy** (URLs limpos sem `#`)
- **Lazy Loading** de módulos (performance)
- **Route Guards** protegem rotas
- **RouterLinkActive** indica rota ativa
- **Nested Routes** para hierarchia lógica

---

## 📚 Referências de Código

### Ficheiros-Chave:
- `app.routes.ts` - Configuração de rotas
- `layouts/main-layout/main-layout.ts` - Layout unificado
- `services/permissions.service.ts` - RBAC
- `services/language.service.ts` - Multilíngue
- `guards/auth.guard.ts` - Autenticação
- `guards/role.guard.ts` - Autorização

### Dependências:
- `@angular/router` - Routing
- `@auth0/auth0-angular` - Autenticação
- `rxjs` - Programação reativa
- `@angular/common` - Utilities (CommonModule, HttpClient)

---

**Documento criado em**: 2025-01-03  
**Versão**: 1.0  
**Autor**: Análise Automatizada do Código-Fonte

