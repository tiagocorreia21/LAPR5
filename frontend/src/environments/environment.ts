// Auth0 Configuration
// NOTE: audience must match the API Identifier in Auth0 Dashboard → Applications → APIs
export const environment = {
  production: false,
  auth0: {
    domain: 'dev-24t7g72wqtwqysgd.eu.auth0.com',
    clientId: 'B0fogBkd3Q12W31NGub8gxf3loBs6jbV',
    audience: 'https://bilbao-port' // Custom API identifier (NOT Management API)
  },
  apiUrl: '/api' // Backend API base URL (using proxy)
};

