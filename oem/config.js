import dotenv from 'dotenv';

// Set the NODE_ENV to 'development' by default
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

const envFound = dotenv.config();
if (!envFound) {
  // This error should crash whole process

  throw new Error("⚠️  Couldn't find .env file  ⚠️");
}

console.log('🔧 [Config] USE_MEMORY_DB env var:', process.env.USE_MEMORY_DB);
console.log('🔧 [Config] useInMemoryDB setting:', process.env.USE_MEMORY_DB === 'true');

export default {
  /**
   * Your favorite port : optional change to 4000 by JRT
   */
  port: parseInt(process.env.PORT, 10) || 4000,

  /**
   * Use MongoDB in memory (for development/testing)
   * Set USE_MEMORY_DB=true in .env to enable
   */
  useInMemoryDB: process.env.USE_MEMORY_DB === 'true',

  /**
   * That long string from mlab
   */
  databaseURL: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/test",

  /**
   * Your secret sauce
   */
  jwtSecret: process.env.JWT_SECRET || "my sakdfho2390asjod$%jl)!sdjas0i secret",

  /**
   * Auth0 Configuration
   */
  auth0: {
    domain: process.env.AUTH0_DOMAIN || 'dev-24t7g72wqtwqysgd.eu.auth0.com',
    audience: process.env.AUTH0_AUDIENCE || 'https://bilbao-port',
    issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL || 'https://dev-24t7g72wqtwqysgd.eu.auth0.com/',
    tokenSigningAlg: process.env.AUTH0_TOKEN_SIGNING_ALG || 'RS256',
    // Management API credentials for user management operations
    managementClientId: process.env.AUTH0_MANAGEMENT_CLIENT_ID,
    managementClientSecret: process.env.AUTH0_MANAGEMENT_CLIENT_SECRET,
    managementAudience: process.env.AUTH0_MANAGEMENT_AUDIENCE || `https://${process.env.AUTH0_DOMAIN}/api/v2/`,
    // Role claim namespace (should match Auth0 Action configuration)
    roleClaimNamespace: 'https://schemas.portmanagement.com/roles'
  },

  /**
   * Used by winston logger
   */
  logs: {
    level: process.env.LOG_LEVEL || 'info',
  },

  /**
   * API configs
   */
  api: {
    prefix: '/api',
  },

  /**
   * C# Backend API URL
   */
  csharpBackendUrl: process.env.CSHARP_BACKEND_URL || 'http://localhost:8080',

  /**
   * Prolog Scheduler API URL
   */
  schedulerUrl: process.env.SCHEDULER_URL || 'http://localhost:5000',

  controllers: {
    role: {
      name: "RoleController",
      path: "../controllers/roleController"
    },
    complementaryTask: {
      name: "ComplementaryTaskController",
      path: "../controllers/Controller/complementaryTaskController"
    },
    complementaryTaskCategory: {
      name: "ComplementaryTaskCategoryController",
      path: "../controllers/Controller/complementaryTaskCategoryController"
    },
    incidentType: {
      name: "IncidentTypeController",
      path: "../controllers/Controller/incidentTypeController"
    },
    incident: {
      name: "IncidentController",
      path: "../controllers/Controller/incidentController"
    },
    vesselVisitExecution: {
      name: "VesselVisitExecutionController",
      path: "../controllers/vesselVisitExecutionController"
    },
    vesselVisitNotification: {
      name: "VesselVisitNotificationController",
      path: "../controllers/vesselVisitNotificationController"
    },
    operationPlan: {
      name: "OperationPlanController",
      path: "../controllers/operationPlanController"
    },
    missingOperationPlans: {
      name: "MissingOperationPlansController",
      path: "../controllers/missingOperationPlansController"
    }
  },

  repos: {
    role: {
      name: "RoleRepo",
      path: "../repos/roleRepo"
    },
    user: {
      name: "UserRepo",
      path: "../repos/userRepo"
    },
    complementaryTask: {
      name: "ComplementaryTaskRepo",
      path: "../repos/complementaryTaskRepo"
    },
    complementaryTaskCategory: {
      name: "ComplementaryTaskCategoryRepo",
      path: "../repos/complementaryTaskCategoryRepo"
    },
    incidentType: {
      name: "IncidentTypeRepo",
      path: "../repos/incidentTypeRepo"
    },
    incident: {
      name: "IncidentRepo",
      path: "../repos/incidentRepo"
    },
    vesselVisitExecution: {
      name: "VesselVisitExecutionRepo",
      path: "../repos/vesselVisitExecutionRepo"
    },
    operationPlan: {
      name: "OperationPlanRepo",
      path: "../repos/operationPlanRepo"
    }
  },

  services: {
    role: {
      name: "RoleService",
      path: "../services/roleService"
    },
    complementaryTask: {
      name: "ComplementaryTaskService",
      path: "../services/Services/complementaryTaskService"
    },
    complementaryTaskCategory: {
      name: "ComplementaryTaskCategoryService",
      path: "../services/Services/complementaryTaskCategoryService"
    },
    incidentType: {
      name: "IncidentTypeService",
      path: "../services/Services/incidentTypeService"
    },
    incident: {
      name: "IncidentService",
      path: "../services/Services/incidentService"
    },
    vesselVisitExecution: {
      name: "VesselVisitExecutionService",
      path: "../services/vesselVisitExecutionService"
    },
    vesselVisitNotification: {
      name: "VesselVisitNotificationService",
      path: "../services/vesselVisitNotificationService"
    },
    operationPlan: {
      name: "OperationPlanService",
      path: "../services/operationPlanService"
    },
    missingOperationPlans: {
      name: "MissingOperationPlansService",
      path: "../services/missingOperationPlansService"
    }
  }
};
