// This file ensures TypeScript recognizes Cypress global functions
// The types are provided by the Cypress package, but some IDEs need this explicit reference

// Cypress Chainable interface
interface Chainable<T = any> {
  intercept(method: string, url: string | RegExp, response?: any): Chainable<null>;
  visit(url: string): Chainable<Window>;
  contains(text: string): Chainable<JQuery<HTMLElement>>;
  contains(selector: string, text?: string): Chainable<JQuery<HTMLElement>>;
  get(selector: string): Chainable<JQuery<HTMLElement>>;
  wait(alias: string): Chainable<null>;
  window(): Chainable<Window>;
  click(): Chainable<JQuery<HTMLElement>>;
  clear(): Chainable<JQuery<HTMLElement>>;
  type(text: string): Chainable<JQuery<HTMLElement>>;
  select(value: string): Chainable<JQuery<HTMLElement>>;
  should(chainers: string, value?: any): Chainable<JQuery<HTMLElement>>;
  should(chainers: string): Chainable<JQuery<HTMLElement>>;
  its(property: string): Chainable<any>;
  then(callback: (value: T) => void | Chainable<any> | Promise<any>): Chainable<any>;
  as(alias: string): Chainable<T>;
  clearLocalStorage(): Chainable<null>;
  clearCookies(): Chainable<null>;
  request(options: { method?: string; url: string; body?: any; failOnStatusCode?: boolean }): Chainable<any>;
  request(url: string): Chainable<any>;
  log(message: string): Chainable<null>;
  wrap<T>(value: T): Chainable<T>;
}

// Mocha globals - declared at top level for global scope
declare function describe(description: string, callback: () => void): void;
declare function it(description: string, callback: (done?: any) => void): void;
declare function beforeEach(callback: () => void): void;
declare function afterEach(callback: () => void): void;
declare function before(callback: () => void): void;
declare function after(callback: () => void): void;

// Cypress and Chai globals - declared at top level for global scope
declare var cy: Chainable;
declare var expect: any; // Chai expect

