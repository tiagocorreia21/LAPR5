/// <reference types="cypress" />

/**
 * UI Test Helpers
 *
 * Common utilities for UI system tests
 */

export interface AuthConfig {
  token?: string;
  role?: string;
}

export interface MockApiConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  statusCode?: number;
  body?: any;
  alias?: string;
}

/**
 * Setup authentication in localStorage
 */
export function setupAuth(config: AuthConfig = {}) {
  cy.window().then((win) => {
    win.localStorage.setItem('auth_token', config.token || 'mock-token');
    if (config.role) {
      win.localStorage.setItem('user_role', config.role);
    }
  });
}

/**
 * Setup API intercept with common defaults
 */
export function mockApi(config: MockApiConfig) {
  const {
    method,
    url,
    statusCode = 200,
    body = [],
    alias
  } = config;

  const interceptAlias = alias || `${method.toLowerCase()}_${url.replace(/\//g, '_')}`;

  cy.intercept(method, url, {
    statusCode,
    body
  }).as(interceptAlias);

  return interceptAlias;
}

/**
 * Navigate to a page and wait for it to load
 */
export function visitPage(url: string) {
  cy.visit(url);
}

/**
 * Fill a form field by ID
 */
export function fillField(fieldId: string, value: string | number) {
  cy.get(`#${fieldId}`).should('be.visible');
  cy.get(`#${fieldId}`).clear();
  cy.get(`#${fieldId}`).type(value.toString());
}

/**
 * Fill multiple form fields
 */
export function fillForm(fields: Record<string, string | number>) {
  Object.entries(fields).forEach(([fieldId, value]) => {
    fillField(fieldId, value);
  });
}

/**
 * Select an option from a dropdown/select field
 */
export function selectOption(fieldId: string, value: string) {
  cy.get(`#${fieldId}`).select(value);
}

/**
 * Click a button by text
 */
export function clickButton(buttonText: string) {
  cy.contains('button', buttonText).click();
}

/**
 * Verify menu is visible
 */
export function verifyMenuVisible() {
  cy.contains('Select option:').should('be.visible');
}

/**
 * Navigate back to menu
 */
export function navigateToMenu() {
  cy.contains('Back to Menu').click();
  verifyMenuVisible();
}

/**
 * Wait for API call and verify request body
 */
export function verifyApiCall(alias: string, expectedBody?: any) {
  cy.wait(`@${alias}`).then((interception: any) => {
    if (interception && expectedBody && interception.request) {
      expect(interception.request.body).to.deep.include(expectedBody);
    }
  });
}

/**
 * Verify success message is displayed
 */
export function verifySuccessMessage(message: string) {
  cy.contains(message).should('be.visible');
}

/**
 * Verify error message is displayed
 */
export function verifyErrorMessage(message: string) {
  cy.contains(message).should('be.visible');
}

/**
 * Verify list is empty
 */
export function verifyEmptyList(emptyMessage?: string) {
  if (emptyMessage) {
    cy.contains(emptyMessage).should('be.visible');
  }
  cy.contains('Back to Menu').should('be.visible');
}

/**
 * Verify items in list
 */
export function verifyListItems(items: string[]) {
  items.forEach(item => {
    cy.contains(item).should('be.visible');
  });
}

/**
 * Helper to setup list view test data
 */
export function setupListViewTest(config: {
  pageUrl: string;
  listButtonText: string;
  baseUrl: string;
  mockData: any[];
  expectedItems: string[];
  emptyMessage?: string;
}) {
  return config;
}

/**
 * Helper to setup create form test data
 */
export function setupCreateFormTest(config: {
  pageUrl: string;
  registerButtonText: string;
  formTitle: string;
  baseUrl: string;
  createEndpoint: string;
  formFields: Record<string, string | number>;
  newItem: any;
  createdItem: any;
  successMessage?: string;
}) {
  return config;
}

