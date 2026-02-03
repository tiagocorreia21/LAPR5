import { Router } from 'express';
import auth from './routes/authRoute';
import user from './routes/userRoute';
import role from './routes/roleRoute';
import vesselVisitExecution from './routes/vesselVisitExecutionRoute';
import complementaryTask from './routes/complementaryTaskRoute';
import complementaryTaskCategory from './routes/complementaryTaskCategoryRoute';
import incidentType from './routes/incidentTypeRoute';
import incident from './routes/incidentRoute';
import vesselVisitNotification from './routes/vesselVisitNotificationRoute';
import operationPlan from './routes/operationPlanRoute';
import missingOperationPlans from './routes/missingOperationPlansRoute';
import portFacilities from './routes/portFacilitiesRoute';

export default () => {
	const app = Router();

	auth(app);
	user(app);
	role(app);
	vesselVisitExecution(app);
	complementaryTask(app);
	complementaryTaskCategory(app);
	incidentType(app);
	incident(app);
	vesselVisitNotification(app);
	operationPlan(app);
	missingOperationPlans(app);
	portFacilities(app);

	return app
}
