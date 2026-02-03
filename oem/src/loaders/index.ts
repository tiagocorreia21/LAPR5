import expressLoader from './express';
import dependencyInjectorLoader from './dependencyInjector';
import mongooseLoader from './mongoose';
import mongooseInMemoryLoader from './mongooseInMemory';
import Logger from './logger';
import DataSeeder from './dataSeeder';

import config from '../../config';

export default async ({ expressApp }) => {

  const mongoConnection = config.useInMemoryDB ? await mongooseInMemoryLoader() : await mongooseLoader();

  Logger.info(config.useInMemoryDB ? '✌️ In-Memory DB loaded and connected!' : '✌️ DB loaded and connected!');

  const userSchema = {
    name: 'userSchema',
    schema: '../persistence/schemas/userSchema',
  };

  const roleSchema = {
    name: 'roleSchema',
    schema: '../persistence/schemas/roleSchema',
  };

  const complementaryTaskSchema = {
    name: 'complementaryTaskSchema',
    schema: '../persistence/schemas/complementaryTaskSchema',
  };

  const complementaryTaskCategorySchema = {
    name: 'complementaryTaskCategorySchema',
    schema: '../persistence/schemas/complementaryTaskCategorySchema',
  };

  const incidentTypeSchema = {
    name: 'incidentTypeSchema',
    schema: '../persistence/schemas/incidentTypeSchema',
  };

  const incidentSchema = {
    name: 'incidentSchema',
    schema: '../persistence/schemas/incidentSchema',
  };

  const vesselVisitExecutionSchema = {
    name: 'vesselVisitExecutionSchema',
    schema: '../persistence/schemas/vesselVisitExecutionSchema',
  };

  const operationPlanSchema = {
    name: 'operationPlanSchema',
    schema: '../persistence/schemas/operationPlanSchema',
  };

  const auditLogSchema = {
    name: 'auditLogSchema',
    schema: '../persistence/schemas/auditLogSchema',
  };

  const roleController = {
    name: config.controllers.role.name,
    path: config.controllers.role.path,
  };

  const complementaryTaskController = {
    name: config.controllers.complementaryTask.name,
    path: config.controllers.complementaryTask.path,
  };

  const complementaryTaskCategoryController = {
    name: config.controllers.complementaryTaskCategory.name,
    path: config.controllers.complementaryTaskCategory.path,
  };

  const incidentTypeController = {
    name: config.controllers.incidentType.name,
    path: config.controllers.incidentType.path,
  };

  const incidentController = {
    name: config.controllers.incident.name,
    path: config.controllers.incident.path,
  };

  const vesselVisitExecutionController = {
    name: config.controllers.vesselVisitExecution.name,
    path: config.controllers.vesselVisitExecution.path,
  };

  const vesselVisitNotificationController = {
    name: config.controllers.vesselVisitNotification.name,
    path: config.controllers.vesselVisitNotification.path,
  };

  const operationPlanController = {
    name: config.controllers.operationPlan.name,
    path: config.controllers.operationPlan.path,
  };

  const missingOperationPlansController = {
    name: config.controllers.missingOperationPlans.name,
    path: config.controllers.missingOperationPlans.path,
  };

  const berthingUpdateController = {
    name: 'BerthingUpdateController',
    path: '../controllers/berthingUpdateController',
  };

  const roleRepo = {
    name: config.repos.role.name,
    path: config.repos.role.path,
  };

  const userRepo = {
    name: config.repos.user.name,
    path: config.repos.user.path,
  };

  const complementaryTaskRepo = {
    name: config.repos.complementaryTask.name,
    path: config.repos.complementaryTask.path,
  };

  const complementaryTaskCategoryRepo = {
    name: config.repos.complementaryTaskCategory.name,
    path: config.repos.complementaryTaskCategory.path,
  };

  const incidentTypeRepo = {
    name: config.repos.incidentType.name,
    path: config.repos.incidentType.path,
  };

  const incidentRepo = {
    name: config.repos.incident.name,
    path: config.repos.incident.path,
  };

  const vesselVisitExecutionRepo = {
    name: config.repos.vesselVisitExecution.name,
    path: config.repos.vesselVisitExecution.path,
  };

  const operationPlanRepo = {
    name: config.repos.operationPlan.name,
    path: config.repos.operationPlan.path,
  };

  const auditLogRepo = {
    name: 'AuditLogRepo',
    path: '../repos/auditLogRepo',
  };

  const roleService = {
    name: config.services.role.name,
    path: config.services.role.path,
  };

  const complementaryTaskService = {
    name: config.services.complementaryTask.name,
    path: config.services.complementaryTask.path,
  };

  const complementaryTaskCategoryService = {
    name: config.services.complementaryTaskCategory.name,
    path: config.services.complementaryTaskCategory.path,
  };

  const incidentTypeService = {
    name: config.services.incidentType.name,
    path: config.services.incidentType.path,
  };

  const incidentService = {
    name: config.services.incident.name,
    path: config.services.incident.path,
  };

  const vesselVisitExecutionService = {
    name: config.services.vesselVisitExecution.name,
    path: config.services.vesselVisitExecution.path,
  };

  const vesselVisitNotificationService = {
    name: config.services.vesselVisitNotification.name,
    path: config.services.vesselVisitNotification.path,
  };

  const operationPlanService = {
    name: config.services.operationPlan.name,
    path: config.services.operationPlan.path,
  };

  const missingOperationPlansService = {
    name: config.services.missingOperationPlans.name,
    path: config.services.missingOperationPlans.path,
  };

  const auditLogService = {
    name: 'AuditLogService',
    path: '../services/auditLogService',
  };

  const portFacilitiesClient = {
    name: 'PortFacilitiesClient',
    path: '../services/portFacilitiesClient',
  };

  await dependencyInjectorLoader({
    mongoConnection,
    schemas: [
      userSchema,
      roleSchema,
      complementaryTaskSchema,
      complementaryTaskCategorySchema,
      incidentTypeSchema,
      incidentSchema,
      vesselVisitExecutionSchema,
      operationPlanSchema,
      auditLogSchema
    ],
    controllers: [
      roleController,
      complementaryTaskController,
      complementaryTaskCategoryController,
      incidentTypeController,
      incidentController,
      vesselVisitExecutionController,
      vesselVisitNotificationController,
      operationPlanController,
      berthingUpdateController,
      missingOperationPlansController
    ],
    repos: [
      roleRepo,
      userRepo,
      complementaryTaskRepo,
      complementaryTaskCategoryRepo,
      incidentTypeRepo,
      incidentRepo,
      auditLogRepo,
      vesselVisitExecutionRepo,
      operationPlanRepo
    ],
    services: [
      roleService,
      complementaryTaskService,
      complementaryTaskCategoryService,
      incidentTypeService,
      incidentService,
      vesselVisitNotificationService,
      auditLogService,
      portFacilitiesClient,
      vesselVisitExecutionService,
      operationPlanService,
      missingOperationPlansService
    ]
  });
  Logger.info('✌️ Schemas, Controllers, Repositories, Services, etc. loaded');

  // Seed database if using in-memory database
  if (config.useInMemoryDB) {
    await DataSeeder.seed();
  }

  await expressLoader({ app: expressApp });
  Logger.info('✌️ Express loaded');
};
