const PROXY_CONFIG = [
  // OEM Backend (Node.js) - Port 4000
  {
    context: [
      '/api/operationPlans',
      '/api/vesselVisitExecutions',
      '/api/complementaryTasks',
      '/api/complementaryTaskCategories',
      '/api/operationPlans',
      '/api/incidents',
      '/api/incidentTypes',
      '/api/portFacilities',  // US 4.1.8 - Port facilities endpoints (docks)
      '/api-docs'  // Swagger documentation
    ],
    target: 'http://localhost:4000',
    secure: false,
    changeOrigin: true,
    logLevel: 'debug'
  },
  // .NET Backend - Port 8080 (default for all other /api routes)
  {
    context: ['/api'],
    target: 'http://localhost:8080',
    secure: false,
    changeOrigin: true,
    logLevel: 'debug'
  }
];

module.exports = PROXY_CONFIG;

