import { Container } from 'typedi';
import config from '../../config';
import Logger from './logger';
import IComplementaryTaskCategoryService from '../services/IServices/IComplementaryTaskCategoryService';
import IComplementaryTaskService from '../services/IServices/IComplementaryTaskService';
import IIncidentTypeService from '../services/IServices/IIncidentTypeService';
import IIncidentService from '../services/IServices/IIncidentService';
import IOperationPlanRepo from '../services/IRepos/IOperationPlanRepo';
import IVesselVisitExecutionRepo from '../services/IRepos/IVesselVisitExecutionRepo';
import { OperationPlan } from '../domain/OperationPlan/operationPlan';
import { PlanStatus } from '../domain/OperationPlan/planStatus';
import { PlannedOperation } from '../domain/OperationPlan/plannedOperation';
import { TaskType } from '../domain/OperationPlan/taskType';
import { VesselVisitExecution } from '../domain/vessel-visit-execution/vesselVisitExecution';
import { VesselVisitNotificationID } from '../domain/vessel-visit-execution/vesselVisitNotificationId';
import { ActualArrivalTime } from '../domain/vessel-visit-execution/actualArrivalTime';
import { ActualBerthTime } from '../domain/vessel-visit-execution/actualBerthTime';
import { ActualUnberthTime } from '../domain/vessel-visit-execution/actualUnberthTime';
import { ActualDepartureTime } from '../domain/vessel-visit-execution/actualDepartureTime';
import { ExecutionStatus } from '../domain/vessel-visit-execution/executionStatus';
import { Identifier } from '../domain/shared/identifier';
import { TotalTurnaroundTime } from '../domain/vessel-visit-execution/totalTurnaroundTime';
import { BerthOccupancyTime } from '../domain/vessel-visit-execution/berthOccupancyTime';
import { WaitingTimeForBerthing } from '../domain/vessel-visit-execution/waitingTimeForBerthing';
import { ArrivalDelay } from '../domain/vessel-visit-execution/arrivalDelay';
import { DepartureDelay } from '../domain/vessel-visit-execution/departureDelay';
import { OperationDelays } from '../domain/vessel-visit-execution/operationDelays';

/**
 * Seeds the in-memory database with test data for development/testing
 * 
 * This seeder creates comprehensive test data for:
 * - US 4.1.5: Missing Operation Plans (VVNs without operation plans)
 * - US 4.1.10: VVE History (historical performance metrics)
 * - Complementary Tasks and Categories
 */
export default class DataSeeder {

  // Realistic vessel data for all VVNs
  private static readonly vesselData: Record<string, { name: string; type: string; imo: string; cargo: string; agent: string; dock: string }> = {
    // VVNs WITH operation plans (historical/completed)
    'VVN-2025-001': { name: 'Ever Given', type: 'Container Ship', imo: 'IMO9811000', cargo: '4,200 TEU Mixed', agent: 'Evergreen Marine Corp', dock: 'North Terminal A' },
    'VVN-2025-002': { name: 'MSC Oscar', type: 'Container Ship', imo: 'IMO9703291', cargo: '5,100 TEU Import', agent: 'Mediterranean Shipping Agency', dock: 'North Terminal B' },
    'VVN-2025-003': { name: 'CSCL Globe', type: 'Container Ship', imo: 'IMO9695121', cargo: '3,800 TEU Export', agent: 'China Shipping Lines', dock: 'South Terminal C' },
    'VVN-2025-004': { name: 'OOCL Hong Kong', type: 'Container Ship', imo: 'IMO9776171', cargo: '4,600 TEU Import/Export', agent: 'Orient Overseas Container Line', dock: 'East Berth 1' },
    'VVN-2025-005': { name: 'Madrid Maersk', type: 'Container Ship', imo: 'IMO9778791', cargo: '5,500 TEU Mixed', agent: 'Maersk Line Portugal', dock: 'West Berth 2' },
    'VVN-2025-006': { name: 'CMA CGM Marco Polo', type: 'Container Ship', imo: 'IMO9454436', cargo: '4,000 TEU Import', agent: 'CMA CGM Portugal', dock: 'Container Terminal 3' },
    'VVN-2025-007': { name: 'Cosco Shipping Universe', type: 'Container Ship', imo: 'IMO9795610', cargo: '3,600 TEU Export', agent: 'COSCO Shipping Lines', dock: 'North Terminal A' },
    'VVN-2025-008': { name: 'MOL Triumph', type: 'Container Ship', imo: 'IMO9769271', cargo: '4,900 TEU Mixed', agent: 'Mitsui O.S.K. Lines', dock: 'North Terminal B' },
    'VVN-2025-009': { name: 'Yang Ming Witness', type: 'Container Ship', imo: 'IMO9684689', cargo: '3,200 TEU Import', agent: 'Yang Ming Marine Transport', dock: 'South Terminal C' },
    'VVN-2025-010': { name: 'Hapag-Lloyd Berlin Express', type: 'Container Ship', imo: 'IMO9501344', cargo: '4,400 TEU Export', agent: 'Hapag-Lloyd Portugal', dock: 'East Berth 1' },
    'VVN-2025-011': { name: 'ONE Commitment', type: 'Container Ship', imo: 'IMO9806043', cargo: '5,000 TEU Import/Export', agent: 'Ocean Network Express', dock: 'West Berth 2' },
    'VVN-2025-012': { name: 'PIL Qinzhou', type: 'Container Ship', imo: 'IMO9635831', cargo: '2,800 TEU Mixed', agent: 'Pacific International Lines', dock: 'Container Terminal 3' },
    'VVN-2025-016': { name: 'ZIM Sammy Ofer', type: 'Container Ship', imo: 'IMO9830619', cargo: '4,500 TEU Import', agent: 'ZIM Integrated Shipping', dock: 'North Terminal A' },
    'VVN-2025-017': { name: 'Evergreen Ever Ace', type: 'Container Ship', imo: 'IMO9893890', cargo: '6,000 TEU Export', agent: 'Evergreen Marine Corp', dock: 'North Terminal B' },
    'VVN-2025-018': { name: 'Maersk Mc-Kinney Moller', type: 'Container Ship', imo: 'IMO9619907', cargo: '5,800 TEU Mixed', agent: 'Maersk Line Portugal', dock: 'South Terminal C' },
    'VVN-2025-019': { name: 'MSC Gulsun', type: 'Container Ship', imo: 'IMO9839430', cargo: '5,200 TEU Import', agent: 'Mediterranean Shipping Agency', dock: 'East Berth 1' },
    'VVN-2025-020': { name: 'HMM Algeciras', type: 'Container Ship', imo: 'IMO9863297', cargo: '4,700 TEU Export', agent: 'Hyundai Merchant Marine', dock: 'West Berth 2' },
    // US 4.1.8 Testing - DOCK_MISMATCH Warning scenario
    'VVN-WARN-001': { name: 'Test Vessel Mismatch', type: 'Container Ship', imo: 'IMO9999999', cargo: '3,500 TEU Test Cargo', agent: 'Test Shipping Lines', dock: 'East Container Terminal' },
    // VVNs WITHOUT operation plans (for US 4.1.5 testing)
    'VVN-2025-013': { name: 'MSC Isabella', type: 'Container Ship', imo: 'IMO9839442', cargo: '4,500 TEU Import/Export', agent: 'Mediterranean Shipping Agency', dock: 'North Terminal A' },
    'VVN-2025-014': { name: 'CMA CGM Jacques Saade', type: 'Container Ship', imo: 'IMO9839179', cargo: '3,800 TEU Import', agent: 'CMA CGM Portugal', dock: 'North Terminal B' },
    'VVN-2025-015': { name: 'OOCL Germany', type: 'Container Ship', imo: 'IMO9776183', cargo: '5,200 TEU Export', agent: 'Orient Overseas Container Line', dock: 'South Terminal C' },
    'VVN-2025-021': { name: 'Ever Golden', type: 'Container Ship', imo: 'IMO9832728', cargo: '4,200 TEU Import', agent: 'Evergreen Marine Corp', dock: 'East Berth 1' },
    'VVN-2025-022': { name: 'Cosco Shipping Galaxy', type: 'Container Ship', imo: 'IMO9795622', cargo: '3,600 TEU Export', agent: 'COSCO Shipping Lines', dock: 'West Berth 2' },
    'VVN-2025-023': { name: 'HMM Oslo', type: 'Container Ship', imo: 'IMO9863302', cargo: '5,800 TEU Import/Export', agent: 'Hyundai Merchant Marine', dock: 'Container Terminal 3' },
    'VVN-2025-024': { name: 'MOL Truth', type: 'Container Ship', imo: 'IMO9769283', cargo: '4,900 TEU Mixed', agent: 'Mitsui O.S.K. Lines', dock: 'North Terminal A' },
    'VVN-2025-025': { name: 'Yang Ming Wellness', type: 'Container Ship', imo: 'IMO9684691', cargo: '3,200 TEU Import', agent: 'Yang Ming Marine Transport', dock: 'North Terminal B' },
    'VVN-2025-026': { name: 'Hapag-Lloyd Bonn Express', type: 'Container Ship', imo: 'IMO9501356', cargo: '4,100 TEU Export', agent: 'Hapag-Lloyd Portugal', dock: 'South Terminal C' },
    'VVN-2025-027': { name: 'ONE Continuity', type: 'Container Ship', imo: 'IMO9806055', cargo: '5,500 TEU Import/Export', agent: 'Ocean Network Express', dock: 'East Berth 1' },
    'VVN-2025-028': { name: 'ZIM Mount Everest', type: 'Container Ship', imo: 'IMO9830621', cargo: '6,200 TEU Mixed', agent: 'ZIM Integrated Shipping', dock: 'West Berth 2' },
    'VVN-2025-029': { name: 'PIL Ningbo', type: 'Container Ship', imo: 'IMO9635843', cargo: '4,700 TEU Import', agent: 'Pacific International Lines', dock: 'Container Terminal 3' },
    'VVN-2025-030': { name: 'MSC Febe', type: 'Container Ship', imo: 'IMO9839466', cargo: '5,100 TEU Export', agent: 'Mediterranean Shipping Agency', dock: 'North Terminal A' },
    'VVN-2025-031': { name: 'CMA CGM Antoine de Saint Exupery', type: 'Container Ship', imo: 'IMO9776418', cargo: '3,900 TEU Import', agent: 'CMA CGM Portugal', dock: 'North Terminal B' },
    'VVN-2025-032': { name: 'Maersk Eindhoven', type: 'Container Ship', imo: 'IMO9778803', cargo: '4,400 TEU Mixed', agent: 'Maersk Line Portugal', dock: 'South Terminal C' },
    'VVN-2025-033': { name: 'Ever Glory', type: 'Container Ship', imo: 'IMO9832730', cargo: '5,300 TEU Import/Export', agent: 'Evergreen Marine Corp', dock: 'East Berth 1' },
    'VVN-2025-034': { name: 'Cosco Shipping Nebula', type: 'Container Ship', imo: 'IMO9795634', cargo: '4,000 TEU Export', agent: 'COSCO Shipping Lines', dock: 'West Berth 2' },
    'VVN-2025-035': { name: 'HMM Copenhagen', type: 'Container Ship', imo: 'IMO9863314', cargo: '5,600 TEU Import', agent: 'Hyundai Merchant Marine', dock: 'Container Terminal 3' },
    'VVN-2025-036': { name: 'MOL Treasure', type: 'Container Ship', imo: 'IMO9769295', cargo: '4,800 TEU Mixed', agent: 'Mitsui O.S.K. Lines', dock: 'North Terminal A' },
    'VVN-2025-037': { name: 'Yang Ming Warranty', type: 'Container Ship', imo: 'IMO9684706', cargo: '5,000 TEU Import/Export', agent: 'Yang Ming Marine Transport', dock: 'North Terminal B' },
    'VVN-2025-038': { name: 'CMA CGM Trocadero', type: 'Container Ship', imo: 'IMO9839181', cargo: '3,500 TEU Export', agent: 'CMA CGM Portugal', dock: 'South Terminal C' },
    'VVN-2025-039': { name: 'Ever Govern', type: 'Container Ship', imo: 'IMO9832742', cargo: '4,300 TEU Import', agent: 'Evergreen Marine Corp', dock: 'East Berth 1' },
    'VVN-2025-040': { name: 'MSC Mia', type: 'Container Ship', imo: 'IMO9839454', cargo: '5,900 TEU Mixed', agent: 'Mediterranean Shipping Agency', dock: 'West Berth 2' },
    'VVN-2025-041': { name: 'OOCL Japan', type: 'Container Ship', imo: 'IMO9776195', cargo: '4,600 TEU Import/Export', agent: 'Orient Overseas Container Line', dock: 'Container Terminal 3' },
    'VVN-2025-042': { name: 'Maersk Madrid', type: 'Container Ship', imo: 'IMO9778815', cargo: '3,700 TEU Export', agent: 'Maersk Line Portugal', dock: 'North Terminal A' },
    'VVN-2025-043': { name: 'HMM Dublin', type: 'Container Ship', imo: 'IMO9863326', cargo: '5,400 TEU Import', agent: 'Hyundai Merchant Marine', dock: 'North Terminal B' },
    'VVN-2025-044': { name: 'Ever Globe', type: 'Container Ship', imo: 'IMO9893905', cargo: '4,100 TEU Mixed', agent: 'Evergreen Marine Corp', dock: 'South Terminal C' },
    'VVN-2025-045': { name: 'Cosco Shipping Star', type: 'Container Ship', imo: 'IMO9795646', cargo: '5,700 TEU Import/Export', agent: 'COSCO Shipping Lines', dock: 'East Berth 1' },
  };

  // Map to store operation plan IDs by VVN ID for linking to VVEs
  private static operationPlanIdsByVVN: Map<string, string> = new Map();

  // Helper to get vessel data with fallback
  private static getVesselInfo(vvnId: string) {
    return this.vesselData[vvnId] || {
      name: `Vessel ${vvnId}`,
      type: 'Container Ship',
      imo: 'IMO' + Math.floor(Math.random() * 9000000 + 1000000),
      cargo: 'General Cargo',
      agent: 'Unknown Agent',
      dock: 'North Terminal A'
    };
  }

  public static async seed(): Promise<void> {

    try {
      Logger.info('?? Starting database seeding...');

      // Skip seeding if explicitly disabled via environment variable (for tests)
      if (process.env.SKIP_SEEDING === 'true') {
        Logger.info('??  Skipping seed: SKIP_SEEDING env var is true');
        return;
      }

      // Only seed if using in-memory database
      if (!config.useInMemoryDB) {
        Logger.info('??  Skipping seed: Not using in-memory database');
        return;
      }

      await this.seedComplementaryTaskCategories();
      await this.seedIncidentTypes();
      await this.seedOperationPlans();
      await this.seedVesselVisitExecutions();
      await this.seedComplementaryTasks();
      await this.seedIncidents();

      Logger.info('? Database seeding completed successfully!');

    } catch (error) {
      Logger.error('? Error seeding database:', error);
      throw error;
    }
  }

  /**
   * Seed Incident Types
   * Creates a hierarchical structure of incident types for port operations
   */
  private static async seedIncidentTypes(): Promise<void> {
    try {
      Logger.info('🔧 Seeding incident types...');

      const incidentTypeService: IIncidentTypeService = Container.get(config.services.incidentType.name);

      const incidentTypes = [
        // Root Types
        {
          code: 'T-INC001',
          name: 'Environmental Conditions',
          description: 'Incidents related to weather and environmental factors affecting port operations',
          severity: 'Major',
          parentTypeId: undefined
        },
        {
          code: 'T-INC002',
          name: 'Operational Failures',
          description: 'Equipment and system failures affecting port operations',
          severity: 'Critical',
          parentTypeId: undefined
        },
        {
          code: 'T-INC003',
          name: 'Safety/Security Events',
          description: 'Safety or security incidents requiring immediate attention',
          severity: 'Critical',
          parentTypeId: undefined
        },
        {
          code: 'T-INC004',
          name: 'Vessel-Related Issues',
          description: 'Issues directly related to vessel operations and conditions',
          severity: 'Major',
          parentTypeId: undefined
        },
        {
          code: 'T-INC005',
          name: 'IT System Outage',
          description: 'Information technology and communication system failures',
          severity: 'Major',
          parentTypeId: undefined
        }
      ];

      let successCount = 0;
      let failCount = 0;
      const createdTypes = new Map<string, string>(); // Map code to ID

      // First pass: Create root types
      for (const typeData of incidentTypes) {
        try {
          const result = await incidentTypeService.createIncidentType(typeData);
          if (result.isSuccess) {
            const created = result.getValue();
            createdTypes.set(created.code, created.id);
            successCount++;
            Logger.info(`  ✅ Created incident type: ${typeData.code} - ${typeData.name}`);
          } else {
            Logger.warn(`  ⚠ Failed to create ${typeData.code}: ${result.error}`);
            failCount++;
          }
        } catch (err) {
          Logger.warn(`  ⚠ Error creating ${typeData.code}: ${err}`);
          failCount++;
        }
      }

      // Second pass: Create child types (Environmental Conditions subtypes)
      const environmentalParentId = createdTypes.get('T-INC001');
      if (environmentalParentId) {
        const environmentalSubtypes = [
          {
            code: 'T-INC006',
            name: 'Heavy Fog',
            description: 'Dense fog reducing visibility and affecting vessel navigation',
            severity: 'Critical',
            parentTypeId: environmentalParentId
          },
          {
            code: 'T-INC007',
            name: 'Strong Winds',
            description: 'High wind speeds affecting crane operations and vessel berthing',
            severity: 'Major',
            parentTypeId: environmentalParentId
          },
          {
            code: 'T-INC008',
            name: 'Heavy Rain',
            description: 'Intense rainfall affecting cargo handling and safety',
            severity: 'Minor',
            parentTypeId: environmentalParentId
          }
        ];

        for (const subtype of environmentalSubtypes) {
          try {
            const result = await incidentTypeService.createIncidentType(subtype);
            if (result.isSuccess) {
              successCount++;
              Logger.info(`  ✅ Created incident subtype: ${subtype.code} - ${subtype.name}`);
            } else {
              Logger.warn(`  ⚠ Failed to create ${subtype.code}: ${result.error}`);
              failCount++;
            }
          } catch (err) {
            Logger.warn(`  ⚠ Error creating ${subtype.code}: ${err}`);
            failCount++;
          }
        }
      }

      // Third pass: Create Operational Failures subtypes
      const operationalParentId = createdTypes.get('T-INC002');
      if (operationalParentId) {
        const operationalSubtypes = [
          {
            code: 'T-INC009',
            name: 'Crane Malfunction',
            description: 'Mechanical or electrical failure of port cranes',
            severity: 'Critical',
            parentTypeId: operationalParentId
          },
          {
            code: 'T-INC010',
            name: 'Power Outage',
            description: 'Electrical power failure affecting port operations',
            severity: 'Critical',
            parentTypeId: operationalParentId
          },
          {
            code: 'T-INC011',
            name: 'Conveyor System Failure',
            description: 'Breakdown of cargo conveyor systems',
            severity: 'Major',
            parentTypeId: operationalParentId
          }
        ];

        for (const subtype of operationalSubtypes) {
          try {
            const result = await incidentTypeService.createIncidentType(subtype);
            if (result.isSuccess) {
              successCount++;
              Logger.info(`  ✅ Created incident subtype: ${subtype.code} - ${subtype.name}`);
            } else {
              Logger.warn(`  ⚠ Failed to create ${subtype.code}: ${result.error}`);
              failCount++;
            }
          } catch (err) {
            Logger.warn(`  ⚠ Error creating ${subtype.code}: ${err}`);
            failCount++;
          }
        }
      }

      Logger.info('✅ Finished seeding incident types');
      Logger.info(`📊 Results: ${successCount} created, ${failCount} failed`);

    } catch (error) {
      Logger.error('Error seeding incident types:', error);
    }
  }

  /**
   * Seed Operation Plans
   * Creates operation plans for some VVNs, leaving others without plans (for US 4.1.5 - Missing Operation Plans)
   * 
   * VVNs WITHOUT Operation Plans (for testing US 4.1.5):
   * - VVN-2025-013, VVN-2025-014: Day +1 (2 visits)
   * - VVN-2025-015: Day +2 (1 visit)
   * - VVN-2025-021, VVN-2025-022: Day +3 (2 visits)
   * - VVN-2025-023: TODAY (1 urgent visit)
   * - VVN-2025-024, VVN-2025-025: Day +4 (2 visits)
   * - VVN-2025-026, VVN-2025-027: Day +5 (2 visits)
   * - VVN-2025-028, VVN-2025-029: Day +6 (2 visits)
   * - VVN-2025-030: Day +7 (1 visit)
   * - VVN-2025-031, VVN-2025-032: Day +8 (2 visits)
   * - VVN-2025-033, VVN-2025-034: Day +9 (2 visits)
   * - VVN-2025-035, VVN-2025-036: Day +10 (2 visits)
   * - VVN-2025-037, VVN-2025-038: Day +11 (2 visits)
   * - VVN-2025-039, VVN-2025-040: Day +12 (2 visits)
   * - VVN-2025-041, VVN-2025-042: Day +13 (2 visits)
   * - VVN-2025-043, VVN-2025-044: Day +14 (2 visits)
   * - VVN-2025-045: Day +15 (1 visit)
   * 
   * Total: 28 VVNs without operation plans across 15 different dates
   */
  private static async seedOperationPlans(): Promise<void> {
    try {
      Logger.info('?? Starting to seed operation plans...');

      const operationPlanRepo = Container.get(config.repos.operationPlan.name) as IOperationPlanRepo;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // Create operation plans for specific VVNs
      // Note: VVN-2025-013, VVN-2025-014, VVN-2025-015, VVN-2025-021, VVN-2025-022, VVN-2025-023 
      // will NOT have operation plans (for missing operation plans testing)
      const operationPlansData = [
        // Historical operation plans (completed)
        {
          vvnId: 'VVN-2025-001',
          targetDay: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000),
          totalOperations: 5
        },
        {
          vvnId: 'VVN-2025-002',
          targetDay: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-B',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 22 * 60 * 60 * 1000),
          totalOperations: 6
        },
        {
          vvnId: 'VVN-2025-003',
          targetDay: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
          totalOperations: 4
        },
        {
          vvnId: 'VVN-2025-004',
          targetDay: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-C',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
          totalOperations: 5
        },
        {
          vvnId: 'VVN-2025-005',
          targetDay: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-B',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 20 * 60 * 60 * 1000),
          totalOperations: 7
        },
        {
          vvnId: 'VVN-2025-006',
          targetDay: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000 + 16 * 60 * 60 * 1000),
          totalOperations: 5
        },
        // Active operation plans (in progress)
        {
          vvnId: 'VVN-2025-007',
          targetDay: today,
          dockId: 'DOCK-A',
          status: PlanStatus.SCHEDULED,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() + 6 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() + 16 * 60 * 60 * 1000),
          totalOperations: 6
        },
        {
          vvnId: 'VVN-2025-008',
          targetDay: today,
          dockId: 'DOCK-B',
          status: PlanStatus.SCHEDULED,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() + 8 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() + 18 * 60 * 60 * 1000),
          totalOperations: 5
        },
        {
          vvnId: 'VVN-2025-009',
          targetDay: today,
          dockId: 'DOCK-C',
          status: PlanStatus.SCHEDULED,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() + 10 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() + 19 * 60 * 60 * 1000),
          totalOperations: 4
        },
        // Future operation plans (pending)
        {
          vvnId: 'VVN-2025-010',
          targetDay: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-A',
          status: PlanStatus.SCHEDULED,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000),
          totalOperations: 6
        },
        {
          vvnId: 'VVN-2025-011',
          targetDay: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-B',
          status: PlanStatus.SCHEDULED,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 20 * 60 * 60 * 1000),
          totalOperations: 5
        },
        {
          vvnId: 'VVN-2025-012',
          targetDay: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-C',
          status: PlanStatus.CANCELLED,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000 + 21 * 60 * 60 * 1000),
          totalOperations: 4
        },
        // More historical data for richer VVE history
        {
          vvnId: 'VVN-2025-016',
          targetDay: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
          totalOperations: 8
        },
        {
          vvnId: 'VVN-2025-017',
          targetDay: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-B',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000),
          totalOperations: 4
        },
        {
          vvnId: 'VVN-2025-018',
          targetDay: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000 + 19 * 60 * 60 * 1000),
          totalOperations: 6
        },
        {
          vvnId: 'VVN-2025-019',
          targetDay: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-B',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GREEDY_ALGORITHM',
          plannedStart: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000),
          totalOperations: 5
        },
        {
          vvnId: 'VVN-2025-020',
          targetDay: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000),
          dockId: 'DOCK-C',
          status: PlanStatus.DRAFT,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000),
          plannedEnd: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 22 * 60 * 60 * 1000),
          totalOperations: 7
        }
      ];

      for (const planData of operationPlansData) {
        // Create sample planned operations using correct PlannedOperationProps interface
        const operations: PlannedOperation[] = [];
        const taskTypes = [TaskType.LOAD_CONTAINER, TaskType.UNLOAD_CONTAINER, TaskType.MOVE_TO_YARD, TaskType.STACK_IN_YARD, TaskType.MOVE_TO_WAREHOUSE];
        
        for (let i = 0; i < planData.totalOperations; i++) {
          const opStart = new Date(planData.plannedStart.getTime() + i * 90 * 60 * 1000); // 90 min intervals
          const opEnd = new Date(opStart.getTime() + 60 * 60 * 1000); // 1 hour duration
          
          const operationResult = PlannedOperation.create({
            sequenceNumber: i + 1,
            taskType: taskTypes[i % taskTypes.length],
            plannedStart: opStart,
            plannedEnd: opEnd,
            assignedResources: {
              craneIds: [`CRANE-${(i % 3) + 1}`],
              truckIds: [`TRUCK-${(i % 5) + 1}`],
              staffIds: [`STAFF-${(i % 4) + 1}`, `STAFF-${(i % 4) + 5}`],
              storageAreaId: `AREA-${String.fromCharCode(65 + (i % 3))}`
            },
            notes: `Operation ${i + 1} for ${planData.vvnId}`
          });

          if (operationResult.isSuccess) {
            operations.push(operationResult.getValue());
          }
        }

        const planResult = OperationPlan.create({
          vvnId: planData.vvnId,
          targetDay: planData.targetDay,
          dockId: planData.dockId,
          status: planData.status,
          createdAt: new Date(planData.targetDay.getTime() - 2 * 24 * 60 * 60 * 1000), // Created 2 days before
          createdBy: 'system-seeder',
          algorithmUsed: planData.algorithmUsed,
          plannedStart: planData.plannedStart,
          plannedEnd: planData.plannedEnd,
          totalOperations: planData.totalOperations,
          operations: operations
        });

        if (planResult.isSuccess) {
          const savedPlan = await operationPlanRepo.save(planResult.getValue());
          // Store the operation plan ID for later use in VVE creation
          this.operationPlanIdsByVVN.set(planData.vvnId, savedPlan.planId);
          Logger.info(`  ✅ Created operation plan for ${planData.vvnId} with ID: ${savedPlan.planId}`);
        } else {
          Logger.warn(`  ⚠ Failed to create operation plan for ${planData.vvnId}: ${planResult.error}`);
        }
      }

      Logger.info('✅ Finished seeding operation plans');
      Logger.info('📋 Missing Operation Plans Test Data:');
      Logger.info('   - TODAY (1): VVN-2025-023');
      Logger.info('   - Day +1 (2): VVN-2025-013, VVN-2025-014');
      Logger.info('   - Day +2 (1): VVN-2025-015');
      Logger.info('   - Day +3 (2): VVN-2025-021, VVN-2025-022');
      Logger.info('   - Day +4 (2): VVN-2025-024, VVN-2025-025');
      Logger.info('   - Day +5 (2): VVN-2025-026, VVN-2025-027');
      Logger.info('   - Day +6 (2): VVN-2025-028, VVN-2025-029');
      Logger.info('   - Day +7 (1): VVN-2025-030');
      Logger.info('   - Day +8 (2): VVN-2025-031, VVN-2025-032');
      Logger.info('   - Day +9 (2): VVN-2025-033, VVN-2025-034');
      Logger.info('   - Day +10 (2): VVN-2025-035, VVN-2025-036');
      Logger.info('   - Day +11 (2): VVN-2025-037, VVN-2025-038');
      Logger.info('   - Day +12 (2): VVN-2025-039, VVN-2025-040');
      Logger.info('   - Day +13 (2): VVN-2025-041, VVN-2025-042');
      Logger.info('   - Day +14 (2): VVN-2025-043, VVN-2025-044');
      Logger.info('   - Day +15 (1): VVN-2025-045');
      Logger.info('🎯 Total: 28 VVNs without operation plans across 15 different dates');
    } catch (error) {
      Logger.error('Error seeding operation plans:', error);
    }
  }

  /**
   * Seed Complementary Task Categories
   */
  private static async seedComplementaryTaskCategories(): Promise<void> {

    try {
      console.log('?? Starting to seed complementary task categories...');

      const categoryService = Container.get(config.services.complementaryTaskCategory.name) as IComplementaryTaskCategoryService;

      const categories = [
        {
          identifier: 'MAINT-001',
          name: 'Routine Maintenance',
          description: 'Regular maintenance tasks for equipment and facilities',
          duration: 120
        },
        {
          identifier: 'INSP-001',
          name: 'Safety Inspection',
          description: 'Safety compliance inspections and audits',
          duration: 60
        },
        {
          identifier: 'CLEAN-001',
          name: 'Cleaning Operations',
          description: 'Vessel and port cleaning operations',
          duration: 90
        },
        {
          identifier: 'CARGO-001',
          name: 'Cargo Handling',
          description: 'Special cargo handling procedures',
          duration: 180
        },
        {
          identifier: 'REFUEL-001',
          name: 'Refueling Operations',
          description: 'Vessel refueling and bunkering operations',
          duration: 150
        },
        {
          identifier: 'REPAIR-001',
          name: 'Emergency Repairs',
          description: 'Urgent repair work for critical equipment',
          duration: 240
        },
        {
          identifier: 'WASTE-001',
          name: 'Waste Management',
          description: 'Collection and disposal of vessel waste',
          duration: 75
        },
        {
          identifier: 'SUPPLY-001',
          name: 'Provisions Supply',
          description: 'Loading food, water and supplies onto vessel',
          duration: 90
        },
        {
          identifier: 'CUSTOMS-001',
          name: 'Customs Clearance',
          description: 'Customs documentation and inspection procedures',
          duration: 45
        },
        {
          identifier: 'PILOT-001',
          name: 'Pilot Services',
          description: 'Pilotage operations for vessel navigation',
          duration: 60
        },
        {
          identifier: 'TUG-001',
          name: 'Tug Assistance',
          description: 'Tugboat assistance for docking and undocking',
          duration: 30
        },
        {
          identifier: 'MEDICAL-001',
          name: 'Medical Services',
          description: 'Medical assistance and emergency healthcare',
          duration: 120
        },
        {
          identifier: 'SECURITY-001',
          name: 'Security Operations',
          description: 'Security screening and surveillance',
          duration: 90
        },
        {
          identifier: 'DOCK-001',
          name: 'Docking Operations',
          description: 'Mooring and berthing operations',
          duration: 45
        },
        {
          identifier: 'ENV-001',
          name: 'Environmental Compliance',
          description: 'Environmental monitoring and compliance checks',
          duration: 90
        }
      ];

      Logger.info('📂 Starting to seed complementary task categories...');
      let created = 0;
      let skipped = 0;
      let failed = 0;

      for (const categoryData of categories) {
        // Check if category already exists
        const existingCategory = await categoryService.getComplementaryTaskCategory(categoryData.identifier);
        
        if (existingCategory.isSuccess) {
          Logger.info(`  ⏭️  Skipped category ${categoryData.identifier} - already exists`);
          skipped++;
          continue;
        }

        const result = await categoryService.createComplementaryTaskCategory(categoryData);

        if (result.isSuccess) {
          Logger.info(`  ✅ Created category: ${categoryData.name}`);
          created++;
        } else {
          Logger.warn(`  ❌ Failed to create category ${categoryData.name}: ${result.error}`);
          failed++;
        }
      }

      Logger.info(`✅ Finished seeding categories: ${created} created, ${skipped} skipped, ${failed} failed`);
      
      console.log('? Finished seeding categories');
    } catch (error) {
      Logger.error('Error seeding complementary task categories:', error);
    }
  }

  /**
   * Seed Complementary Tasks
   * Creates comprehensive complementary task data for testing and demonstration
   * 
   * Task Types:
   * - Maintenance tasks (routine and emergency)
   * - Safety inspections (pre-departure, cargo, equipment)
   * - Cleaning operations (deck, cargo hold, engine room)
   * - Cargo handling (hazardous, refrigerated, oversized)
   * - Refueling and bunkering operations
   * - Waste management and environmental compliance
   * - Customs and immigration clearance
   * - Pilot and tug assistance
   * - Medical services and crew changes
   * - Security operations
   * 
   * Covers 2 weeks of historical and scheduled tasks
   */
  private static async seedComplementaryTasks(): Promise<void> {

    try {
      const taskService = Container.get(config.services.complementaryTask.name) as IComplementaryTaskService;

      // Generate dates relative to current time
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      // Helper to create date with offset
      const dayOffset = (days: number, hours: number = 0, minutes: number = 0) => 
        new Date(today.getTime() + days * 24 * 60 * 60 * 1000 + hours * 60 * 60 * 1000 + minutes * 60 * 1000).toISOString();

      const tasks = [
        // ========== WEEK -2 (Historical - Completed) ==========
        {
          identifier: 'TASK-001',
          responsibleTeam: 'Maintenance Team Alpha',
          categoryId: 'MAINT-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-018',
          startTime: dayOffset(-14, 8, 0),
          endTime: dayOffset(-14, 10, 30),
          notes: 'Routine engine maintenance - Ever Given. All systems checked and operational.'
        },
        {
          identifier: 'TASK-002',
          responsibleTeam: 'Port Security Division',
          categoryId: 'SECURITY-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-018',
          startTime: dayOffset(-14, 6, 0),
          endTime: dayOffset(-14, 7, 30),
          notes: 'Pre-arrival security screening completed. Vessel cleared for berth.'
        },
        {
          identifier: 'TASK-003',
          responsibleTeam: 'Customs Authority',
          categoryId: 'CUSTOMS-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-019',
          startTime: dayOffset(-13, 9, 0),
          endTime: dayOffset(-13, 10, 15),
          notes: 'Customs documentation verified. 523 containers inspected and cleared.'
        },
        {
          identifier: 'TASK-004',
          responsibleTeam: 'Bunkering Services Ltd',
          categoryId: 'REFUEL-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-019',
          startTime: dayOffset(-13, 14, 0),
          endTime: dayOffset(-13, 17, 30),
          notes: 'Refueling completed: 2,500 MT of VLSFO delivered. All safety protocols followed.'
        },
        {
          identifier: 'TASK-005',
          responsibleTeam: 'Waste Management Team',
          categoryId: 'WASTE-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-020',
          startTime: dayOffset(-12, 11, 0),
          endTime: dayOffset(-12, 12, 45),
          notes: 'Collected 15m³ bilge water, 8m³ garbage, 3m³ sludge. Disposed per MARPOL.'
        },

        // ========== WEEK -1 (Historical - Completed) ==========
        {
          identifier: 'TASK-006',
          responsibleTeam: 'Harbor Pilots Association',
          categoryId: 'PILOT-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-001',
          startTime: dayOffset(-7, 5, 30),
          endTime: dayOffset(-7, 7, 0),
          notes: 'Pilot Captain João Silva guided vessel to Berth A3. Conditions: calm seas, good visibility.'
        },
        {
          identifier: 'TASK-007',
          responsibleTeam: 'Tug Fleet Operations',
          categoryId: 'TUG-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-001',
          startTime: dayOffset(-7, 5, 45),
          endTime: dayOffset(-7, 6, 45),
          notes: 'Tugs HERCULES and TITAN assisted berthing. No incidents reported.'
        },
        {
          identifier: 'TASK-008',
          responsibleTeam: 'Mooring Team Bravo',
          categoryId: 'DOCK-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-001',
          startTime: dayOffset(-7, 6, 30),
          endTime: dayOffset(-7, 7, 15),
          notes: 'Vessel secured with 8 mooring lines. Gangway deployed at 07:20.'
        },
        {
          identifier: 'TASK-009',
          responsibleTeam: 'Safety Inspection Team A',
          categoryId: 'INSP-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-002',
          startTime: dayOffset(-6, 8, 0),
          endTime: dayOffset(-6, 9, 30),
          notes: 'Port State Control inspection. Minor deficiency noted: fire extinguisher expired. Corrected on-site.'
        },
        {
          identifier: 'TASK-010',
          responsibleTeam: 'Hazmat Cargo Specialists',
          categoryId: 'CARGO-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-002',
          startTime: dayOffset(-6, 10, 0),
          endTime: dayOffset(-6, 14, 0),
          notes: 'Hazardous cargo handling: 45 containers IMO Class 3 (flammables). Special protocols applied.'
        },
        {
          identifier: 'TASK-011',
          responsibleTeam: 'Deck Cleaning Crew',
          categoryId: 'CLEAN-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-003',
          startTime: dayOffset(-5, 16, 0),
          endTime: dayOffset(-5, 18, 0),
          notes: 'Complete deck wash and cargo hold cleaning before grain loading.'
        },
        {
          identifier: 'TASK-012',
          responsibleTeam: 'Environmental Compliance Unit',
          categoryId: 'ENV-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-003',
          startTime: dayOffset(-5, 9, 0),
          endTime: dayOffset(-5, 10, 30),
          notes: 'Ballast water sampling and analysis. Compliant with BWM Convention standards.'
        },
        {
          identifier: 'TASK-013',
          responsibleTeam: 'Ship Chandler Services',
          categoryId: 'SUPPLY-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-004',
          startTime: dayOffset(-4, 13, 0),
          endTime: dayOffset(-4, 15, 30),
          notes: 'Provisions delivered: 2.5 tons fresh food, 500L potable water, medical supplies.'
        },
        {
          identifier: 'TASK-014',
          responsibleTeam: 'Port Medical Center',
          categoryId: 'MEDICAL-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-004',
          startTime: dayOffset(-4, 10, 0),
          endTime: dayOffset(-4, 11, 0),
          notes: 'Crew member medical evaluation. Seafarer fit for duty certification issued.'
        },
        {
          identifier: 'TASK-015',
          responsibleTeam: 'Emergency Repair Team',
          categoryId: 'REPAIR-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-005',
          startTime: dayOffset(-3, 7, 0),
          endTime: dayOffset(-3, 14, 0),
          notes: 'Emergency bow thruster repair. Parts sourced locally. Vessel cleared for departure.'
        },

        // ========== CURRENT WEEK (Mix of Completed, Ongoing, Scheduled) ==========
        {
          identifier: 'TASK-016',
          responsibleTeam: 'Maintenance Team Alpha',
          categoryId: 'MAINT-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-006',
          startTime: dayOffset(-2, 8, 0),
          endTime: dayOffset(-2, 11, 0),
          notes: 'Scheduled crane inspection and lubrication. All 4 gantry cranes operational.'
        },
        {
          identifier: 'TASK-017',
          responsibleTeam: 'Refrigerated Cargo Team',
          categoryId: 'CARGO-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-006',
          startTime: dayOffset(-2, 12, 0),
          endTime: dayOffset(-2, 18, 0),
          notes: 'Reefer container handling: 120 units at -25°C. Temperature monitoring throughout.'
        },
        {
          identifier: 'TASK-018',
          responsibleTeam: 'Harbor Pilots Association',
          categoryId: 'PILOT-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2025-007',
          startTime: dayOffset(-1, 6, 0),
          endTime: dayOffset(-1, 7, 30),
          notes: 'Pilot Captain Maria Santos. Challenging wind conditions, additional tug requested.'
        },
        {
          identifier: 'TASK-019',
          responsibleTeam: 'Safety Inspection Team B',
          categoryId: 'INSP-001',
          mode: 'BLOCKING',
          status: 'ONGOING',
          vesselVisitId: 'VVE-2025-007',
          startTime: dayOffset(0, 8, 0),
          endTime: dayOffset(0, 10, 0),
          notes: 'Pre-departure safety inspection in progress. Checking firefighting equipment.'
        },
        {
          identifier: 'TASK-020',
          responsibleTeam: 'Bunkering Services Ltd',
          categoryId: 'REFUEL-001',
          mode: 'PARALLEL',
          status: 'ONGOING',
          vesselVisitId: 'VVE-2025-008',
          startTime: dayOffset(0, 9, 0),
          endTime: dayOffset(0, 13, 0),
          notes: 'Bunkering operation in progress. Estimated 3,200 MT VLSFO. Safety perimeter established.'
        },
        {
          identifier: 'TASK-021',
          responsibleTeam: 'Customs Authority',
          categoryId: 'CUSTOMS-001',
          mode: 'BLOCKING',
          status: 'ONGOING',
          vesselVisitId: 'VVE-2025-009',
          startTime: dayOffset(0, 10, 30),
          endTime: dayOffset(0, 12, 0),
          notes: 'Import documentation verification. Random container inspection underway.'
        },
        {
          identifier: 'TASK-022',
          responsibleTeam: 'Oversized Cargo Specialists',
          categoryId: 'CARGO-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-010',
          startTime: dayOffset(0, 14, 0),
          endTime: dayOffset(0, 18, 0),
          notes: 'Scheduled: Heavy lift operation - 85-ton transformer. Mobile crane on standby.'
        },
        {
          identifier: 'TASK-023',
          responsibleTeam: 'Engine Room Cleaning Crew',
          categoryId: 'CLEAN-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-010',
          startTime: dayOffset(0, 15, 0),
          endTime: dayOffset(0, 17, 0),
          notes: 'Scheduled: Engine room deep cleaning before dry dock preparation.'
        },

        // ========== WEEK +1 (Scheduled) ==========
        {
          identifier: 'TASK-024',
          responsibleTeam: 'Port Security Division',
          categoryId: 'SECURITY-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-011',
          startTime: dayOffset(1, 5, 0),
          endTime: dayOffset(1, 6, 30),
          notes: 'ISPS Code Level 2 security sweep. High-value cargo shipment.'
        },
        {
          identifier: 'TASK-025',
          responsibleTeam: 'Mooring Team Alpha',
          categoryId: 'DOCK-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-011',
          startTime: dayOffset(1, 6, 45),
          endTime: dayOffset(1, 7, 30),
          notes: 'Scheduled berthing at Terminal A2. Fenders inspection completed.'
        },
        {
          identifier: 'TASK-026',
          responsibleTeam: 'Tug Fleet Operations',
          categoryId: 'TUG-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-012',
          startTime: dayOffset(2, 16, 0),
          endTime: dayOffset(2, 17, 0),
          notes: 'Scheduled departure assistance. Two tugs assigned: ATLAS and NEPTUNE.'
        },
        {
          identifier: 'TASK-027',
          responsibleTeam: 'Environmental Compliance Unit',
          categoryId: 'ENV-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-013',
          startTime: dayOffset(3, 8, 0),
          endTime: dayOffset(3, 10, 0),
          notes: 'Emissions monitoring during cargo operations. SOx scrubber verification.'
        },
        {
          identifier: 'TASK-028',
          responsibleTeam: 'Waste Management Team',
          categoryId: 'WASTE-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-014',
          startTime: dayOffset(4, 11, 0),
          endTime: dayOffset(4, 13, 0),
          notes: 'Scheduled waste collection. Estimated: 20m³ oily waste, 10m³ garbage.'
        },
        {
          identifier: 'TASK-029',
          responsibleTeam: 'Ship Chandler Services',
          categoryId: 'SUPPLY-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-015',
          startTime: dayOffset(5, 9, 0),
          endTime: dayOffset(5, 12, 0),
          notes: 'Full provisions replenishment for 45-day voyage. Special dietary requirements noted.'
        },
        {
          identifier: 'TASK-030',
          responsibleTeam: 'Port Medical Center',
          categoryId: 'MEDICAL-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-015',
          startTime: dayOffset(5, 14, 0),
          endTime: dayOffset(5, 16, 0),
          notes: 'Crew vaccination program. 23 crew members scheduled for immunizations.'
        },

        // ========== WEEK +2 (Scheduled) ==========
        {
          identifier: 'TASK-031',
          responsibleTeam: 'Maintenance Team Beta',
          categoryId: 'MAINT-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-016',
          startTime: dayOffset(8, 7, 0),
          endTime: dayOffset(8, 12, 0),
          notes: 'Scheduled: Shore power connection installation. Green port initiative.'
        },
        {
          identifier: 'TASK-032',
          responsibleTeam: 'Safety Inspection Team A',
          categoryId: 'INSP-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-017',
          startTime: dayOffset(9, 8, 0),
          endTime: dayOffset(9, 11, 0),
          notes: 'Scheduled: Annual cargo gear inspection and certification renewal.'
        },
        {
          identifier: 'TASK-033',
          responsibleTeam: 'Hazmat Cargo Specialists',
          categoryId: 'CARGO-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-017',
          startTime: dayOffset(9, 13, 0),
          endTime: dayOffset(9, 18, 0),
          notes: 'Scheduled: IMO Class 2.1 cargo handling. 30 LNG containers. Exclusion zone required.'
        },
        {
          identifier: 'TASK-034',
          responsibleTeam: 'Harbor Pilots Association',
          categoryId: 'PILOT-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-021',
          startTime: dayOffset(10, 5, 0),
          endTime: dayOffset(10, 7, 0),
          notes: 'Scheduled pilotage for ULCV (Ultra Large Container Vessel). Senior pilot assigned.'
        },
        {
          identifier: 'TASK-035',
          responsibleTeam: 'Customs Authority',
          categoryId: 'CUSTOMS-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-022',
          startTime: dayOffset(11, 9, 0),
          endTime: dayOffset(11, 12, 0),
          notes: 'Scheduled: Full manifest verification. 1,200 TEU mixed cargo.'
        },
        {
          identifier: 'TASK-036',
          responsibleTeam: 'Bunkering Services Ltd',
          categoryId: 'REFUEL-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-022',
          startTime: dayOffset(11, 14, 0),
          endTime: dayOffset(11, 18, 0),
          notes: 'Scheduled: LNG bunkering operation. First LNG vessel at port this month.'
        },
        {
          identifier: 'TASK-037',
          responsibleTeam: 'Emergency Repair Team',
          categoryId: 'REPAIR-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-013',
          startTime: dayOffset(12, 6, 0),
          endTime: dayOffset(12, 18, 0),
          notes: 'Scheduled: Main engine turbocharger replacement. Parts pre-ordered.'
        },
        {
          identifier: 'TASK-038',
          responsibleTeam: 'Deck Cleaning Crew',
          categoryId: 'CLEAN-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-014',
          startTime: dayOffset(13, 15, 0),
          endTime: dayOffset(13, 18, 0),
          notes: 'Scheduled: Hull cleaning and underwater inspection before class survey.'
        },
        {
          identifier: 'TASK-039',
          responsibleTeam: 'Port Security Division',
          categoryId: 'SECURITY-001',
          mode: 'BLOCKING',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-015',
          startTime: dayOffset(14, 4, 0),
          endTime: dayOffset(14, 6, 0),
          notes: 'Scheduled: VIP cargo security detail. Diplomatic shipment handling.'
        },
        {
          identifier: 'TASK-040',
          responsibleTeam: 'Environmental Compliance Unit',
          categoryId: 'ENV-001',
          mode: 'PARALLEL',
          status: 'SCHEDULED',
          vesselVisitId: 'VVE-2025-016',
          startTime: dayOffset(14, 10, 0),
          endTime: dayOffset(14, 12, 0),
          notes: 'Scheduled: Carbon intensity indicator (CII) audit. EEXI compliance verification.'
        }
      ];

      Logger.info('📋 Starting to seed complementary tasks...');
      let created = 0;
      let failed = 0;
      let skipped = 0;

      for (const taskData of tasks) {
        // Check if task already exists
        const existingTask = await taskService.getComplementaryTask(taskData.identifier);
        
        if (existingTask.isSuccess) {
          Logger.info(`  ⏭️  Skipped task ${taskData.identifier} - already exists`);
          skipped++;
          continue;
        }

        const result = await taskService.createComplementaryTask(taskData);

        if (result.isSuccess) {
          Logger.info(`  ✅ Created task: ${taskData.identifier} - ${taskData.categoryId}`);
          created++;
        } else {
          Logger.warn(`  ❌ Failed to create task ${taskData.identifier}: ${result.error}`);
          failed++;
        }
      }

      Logger.info(`✅ Finished seeding complementary tasks: ${created} created, ${skipped} skipped, ${failed} failed`);
      
      Logger.info(`✅ Finished seeding complementary tasks: ${created} created, ${failed} failed`);
      Logger.info('📊 Task Summary:');
      Logger.info('   - Historical (Week -2 to -1): 15 COMPLETED tasks');
      Logger.info('   - Current Week: 8 tasks (COMPLETED, ONGOING, SCHEDULED)');
      Logger.info('   - Future (Week +1 to +2): 17 SCHEDULED tasks');
      Logger.info('   - Total: 40 comprehensive tasks across all categories');
    } catch (error) {
      Logger.error('Error seeding complementary tasks:', error);
    }
  }

  /**
   * Seed Vessel Visit Executions (VVEs) for US 4.1.10 - VVE History
   * Creates comprehensive VVE data with various statuses, dates, and performance metrics
   * 
   * Status breakdown:
   * - COMPLETED: Historical VVEs with full performance metrics (for history analysis)
   * - IN_PROGRESS: Currently active VVEs
   * - PENDING: Scheduled VVEs (some with operation plans, some without for US 4.1.5)
   * - CANCELLED: Cancelled VVEs
   * 
   * Note: Uses repository directly to bypass VVN validation (VVNs are in C# backend)
   */
  private static async seedVesselVisitExecutions(): Promise<void> {
    try {
      Logger.info('🚢 Starting to seed vessel visit executions...');

      // Use repository directly to bypass VVN validation from C# backend
      const vveRepo = Container.get(config.repos.vesselVisitExecution.name) as IVesselVisitExecutionRepo;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const vves = [
        // ==================== COMPLETED VVEs (Last 30 days) ====================
        // These provide rich historical data for US 4.1.10 - VVE History
        
        // Week 1 (20-27 days ago) - High performance period
        {
          identifier: 'VVE-2025-018',
          vvnId: 'VVN-2025-018',
          vesselIdentifier: 'MAERSK-MCKINNEY-MOLLER',
          creatorUserId: 'system-seeder',
          operationPlanIdentifier: 'c5cda5e5-68ef-4c14-9e5a-9e4e4fe05e81',
          actualArrival: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000 + 9.25 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000 + 18.5 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 12 * 24 * 60 * 60 * 1000 + 19 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 600, // 10h
          berthOccupancyTime: 555, // 9h 15m
          waitingTimeForBerthing: 15, // 15m
          arrivalDelay: 0, // on time
          departureDelay: 0, // on time
          operationDelays: 5 // minimal delays
        },
        {
          identifier: 'VVE-2025-019',
          vvnId: 'VVN-2025-019',
          vesselIdentifier: 'MSC-GULSUN',
          creatorUserId: 'system-seeder',
          operationPlanIdentifier: 'PLAN-2025-019',
          actualArrival: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000 + 8.5 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000 + 16.75 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 540, // 9h
          berthOccupancyTime: 495, // 8h 15m
          waitingTimeForBerthing: 30, // 30m
          arrivalDelay: -5, // 5m early
          departureDelay: 0, // on time
          operationDelays: 10
        },
        {
          identifier: 'VVE-2025-020',
          vvnId: 'VVN-2025-020',
          vesselIdentifier: 'HMM-ALGECIRAS',
          creatorUserId: 'system-seeder',
          operationPlanIdentifier: 'PLAN-2025-020',
          actualArrival: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 11.25 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 21.5 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000 + 22 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 660, // 11h
          berthOccupancyTime: 615, // 10h 15m
          waitingTimeForBerthing: 15, // 15m
          arrivalDelay: 10, // 10m late
          departureDelay: 5, // 5m late
          operationDelays: 20
        },

        // Week 2 (13-20 days ago) - Mixed performance
        {
          identifier: 'VVE-2025-016',
          vvnId: 'VVN-2025-016',
          vesselIdentifier: 'ZIM-SAMMY-OFER',
          creatorUserId: 'system-seeder',
          operationPlanIdentifier: 'PLAN-2025-016',
          actualArrival: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 840, // 14h
          berthOccupancyTime: 720, // 12h
          waitingTimeForBerthing: 60, // 1h
          arrivalDelay: 50, // 50m late
          departureDelay: 40, // 40m late
          operationDelays: 90 // 1h 30m delays
        },
        {
          identifier: 'VVE-2025-017',
          vvnId: 'VVN-2025-017',
          vesselIdentifier: 'EVERGREEN-EVER-ACE',
          creatorUserId: 'system-seeder',
          operationPlanIdentifier: 'PLAN-2025-017',
          actualArrival: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 5.5 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 13.75 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 525, // 8h 45m
          berthOccupancyTime: 450, // 7h 30m
          waitingTimeForBerthing: 30, // 30m
          arrivalDelay: -10, // 10m early
          departureDelay: -5, // 5m early
          operationDelays: 0 // no delays - excellent performance
        },

        // Last 7 days - Recent history with varied performance
        {
          identifier: 'VVE-2025-001',
          vvnId: 'VVN-2025-001',
          vesselIdentifier: 'MSC-OSCAR',
          creatorUserId: 'user-ops-001',
          operationPlanIdentifier: 'PLAN-2025-001',
          actualArrival: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000 + 8.5 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000 + 18.5 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 630, // 10h 30m
          berthOccupancyTime: 570, // 9h 30m
          waitingTimeForBerthing: 30, // 30m
          arrivalDelay: 15, // 15m late
          departureDelay: 0, // on time
          operationDelays: 20
        },
        {
          identifier: 'VVE-2025-002',
          vvnId: 'VVN-2025-002',
          vesselIdentifier: 'MAERSK-ELINE',
          creatorUserId: 'user-ops-002',
          operationPlanIdentifier: 'PLAN-2025-002',
          actualArrival: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 22 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000 + 23 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 780, // 13h
          berthOccupancyTime: 660, // 11h
          waitingTimeForBerthing: 60, // 1h
          arrivalDelay: 30, // 30m late
          departureDelay: -10, // 10m early
          operationDelays: 45
        },
        {
          identifier: 'VVE-2025-003',
          vvnId: 'VVN-2025-003',
          vesselIdentifier: 'CMA-CGM-MARCO-POLO',
          creatorUserId: 'user-ops-001',
          operationPlanIdentifier: 'PLAN-2025-003',
          actualArrival: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000 + 6.25 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000 + 14 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000 + 14.5 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 510, // 8h 30m
          berthOccupancyTime: 465, // 7h 45m
          waitingTimeForBerthing: 15, // 15m
          arrivalDelay: -5, // 5m early
          departureDelay: 5, // 5m late
          operationDelays: 10
        },
        {
          identifier: 'VVE-2025-004',
          vvnId: 'VVN-2025-004',
          vesselIdentifier: 'COSCO-SHIPPING-UNIVERSE',
          creatorUserId: 'user-ops-003',
          operationPlanIdentifier: 'PLAN-2025-004',
          actualArrival: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000 + 15 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000 + 23.5 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 600, // 10h
          berthOccupancyTime: 510, // 8h 30m
          waitingTimeForBerthing: 60, // 1h - delayed berthing
          arrivalDelay: 45, // 45m late
          departureDelay: 30, // 30m late
          operationDelays: 60 // 1h delays
        },
        {
          identifier: 'VVE-2025-005',
          vvnId: 'VVN-2025-005',
          vesselIdentifier: 'EVER-GIVEN',
          creatorUserId: 'user-ops-002',
          operationPlanIdentifier: 'PLAN-2025-005',
          actualArrival: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 9.5 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 20 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000 + 21 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 720, // 12h
          berthOccupancyTime: 630, // 10h 30m
          waitingTimeForBerthing: 30, // 30m
          arrivalDelay: 20, // 20m late
          departureDelay: 10, // 10m late
          operationDelays: 35
        },
        {
          identifier: 'VVE-2025-006',
          vvnId: 'VVN-2025-006',
          vesselIdentifier: 'HAPAG-LLOYD-EXPRESS',
          creatorUserId: 'user-ops-001',
          operationPlanIdentifier: 'PLAN-2025-006',
          actualArrival: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000 + 7.25 * 60 * 60 * 1000),
          actualUnberth: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000 + 16 * 60 * 60 * 1000),
          actualDeparture: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000 + 16.5 * 60 * 60 * 1000),
          status: 'COMPLETED',
          totalTurnaroundTime: 570, // 9h 30m
          berthOccupancyTime: 525, // 8h 45m
          waitingTimeForBerthing: 15, // 15m
          arrivalDelay: 0, // on time - perfect
          departureDelay: -15, // 15m early - excellent
          operationDelays: 5 // minimal delays
        },

        // ==================== IN_PROGRESS VVEs (Today) ====================
        {
          identifier: 'VVE-2025-007',
          vvnId: 'VVN-2025-007',
          vesselIdentifier: 'OOCL-HONG-KONG',
          creatorUserId: 'user-ops-003',
          operationPlanIdentifier: 'PLAN-2025-007',
          actualArrival: new Date(today.getTime() + 6 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() + 6.5 * 60 * 60 * 1000),
          status: 'IN_PROGRESS',
          waitingTimeForBerthing: 30,
          arrivalDelay: 10
        },
        {
          identifier: 'VVE-2025-008',
          vvnId: 'VVN-2025-008',
          vesselIdentifier: 'YANG-MING-MARITIME',
          creatorUserId: 'user-ops-001',
          operationPlanIdentifier: 'PLAN-2025-008',
          actualArrival: new Date(today.getTime() + 8 * 60 * 60 * 1000),
          actualBerth: new Date(today.getTime() + 8.75 * 60 * 60 * 1000),
          status: 'IN_PROGRESS',
          waitingTimeForBerthing: 45,
          arrivalDelay: 25
        },
        {
          identifier: 'VVE-2025-009',
          vvnId: 'VVN-2025-009',
          vesselIdentifier: 'EVERGREEN-MARINE',
          creatorUserId: 'user-ops-002',
          operationPlanIdentifier: 'PLAN-2025-009',
          actualArrival: new Date(today.getTime() + 10 * 60 * 60 * 1000),
          status: 'IN_PROGRESS',
          arrivalDelay: 5
        },

        // ==================== US 4.1.8 TESTING - DOCK_MISMATCH Warning ====================
        // VVE with dock mismatch: plannedDockId != actualDockId
        // This VVE is IN_PROGRESS and berthed at a different dock than planned
        {
          identifier: 'VVE-WARN-001',
          vvnId: 'VVN-WARN-001',
          vesselIdentifier: 'TEST-VESSEL-MISMATCH',
          creatorUserId: 'user-ops-001',
          operationPlanIdentifier: 'PLAN-WARN-001',
          actualArrival: new Date(today.getTime() + 2 * 60 * 60 * 1000), // Today, 2 hours from now
          actualBerth: new Date(today.getTime() + 2.5 * 60 * 60 * 1000), // 30m after arrival
          status: 'IN_PROGRESS',
          waitingTimeForBerthing: 30,
          arrivalDelay: 0,
          // US 4.1.8 - Dock mismatch scenario
          plannedDockId: '641462ea-365f-4038-9dfc-ed17157f1795', // East Container Terminal (planned)
          actualDockId: '2c25c3ef-bf25-4e35-a0b3-41e0a93a7d80'  // North Terminal (actual - DIFFERENT!)
        },

        // ==================== PENDING VVEs (Future) ====================
        // With operation plans
        {
          identifier: 'VVE-2025-010',
          vvnId: 'VVN-2025-010',
          vesselIdentifier: 'APL-SINGAPORE',
          creatorUserId: 'user-ops-001',
          operationPlanIdentifier: 'PLAN-2025-010',
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-011',
          vvnId: 'VVN-2025-011',
          vesselIdentifier: 'MOL-TRIUMPH',
          creatorUserId: 'user-ops-003',
          operationPlanIdentifier: 'PLAN-2025-011',
          status: 'PENDING'
        },
        // CANCELLED VVE
        {
          identifier: 'VVE-2025-012',
          vvnId: 'VVN-2025-012',
          vesselIdentifier: 'ZIM-INTEGRATED',
          creatorUserId: 'user-ops-002',
          operationPlanIdentifier: 'PLAN-2025-012',
          actualArrival: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000).toISOString(), // 7 days ago, 11:00
          status: 'CANCELLED',
          arrivalDelay: 120 // 2h late before cancellation
        },
        // ==================== VVEs WITHOUT Operation Plans (US 4.1.5 - Missing Operation Plans) ====================
        // Full 2-week coverage: TODAY through Day +15 (28 VVNs without plans)
        
        // TODAY (Day 0) - 1 urgent visit
        {
          identifier: 'VVE-2025-023',
          vvnId: 'VVN-2025-023',
          vesselIdentifier: 'HMM-OSLO',
          creatorUserId: 'user-ops-001',
          // NO operationPlanIdentifier - URGENT - needs plan TODAY
          actualArrival: new Date(today.getTime() + 11 * 60 * 60 * 1000), // Today 11:00
          status: 'PENDING'
        },
        
        // Day +1 - 2 visits
        {
          identifier: 'VVE-2025-013',
          vvnId: 'VVN-2025-013',
          vesselIdentifier: 'MSC-ISABELLA',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000), // Tomorrow, 09:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-014',
          vvnId: 'VVN-2025-014',
          vesselIdentifier: 'CMA-CGM-JACQUES-SAADE',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000), // Tomorrow, 14:00
          status: 'PENDING'
        },
        
        // Day +2 - 1 visit
        {
          identifier: 'VVE-2025-015',
          vvnId: 'VVN-2025-015',
          vesselIdentifier: 'OOCL-GERMANY',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000), // Day +2, 11:00
          status: 'PENDING'
        },
        
        // Day +3 - 2 visits
        {
          identifier: 'VVE-2025-021',
          vvnId: 'VVN-2025-021',
          vesselIdentifier: 'EVER-GOLDEN',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000), // Day +3, 08:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-022',
          vvnId: 'VVN-2025-022',
          vesselIdentifier: 'COSCO-SHIPPING-GALAXY',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000 + 15 * 60 * 60 * 1000), // Day +3, 15:00
          status: 'PENDING'
        },
        
        // Day +4 - 2 visits
        {
          identifier: 'VVE-2025-024',
          vvnId: 'VVN-2025-024',
          vesselIdentifier: 'MOL-TRUTH',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000), // Day +4, 07:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-025',
          vvnId: 'VVN-2025-025',
          vesselIdentifier: 'YANG-MING-WELLNESS',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000 + 16 * 60 * 60 * 1000), // Day +4, 16:00
          status: 'PENDING'
        },
        
        // Day +5 - 2 visits
        {
          identifier: 'VVE-2025-026',
          vvnId: 'VVN-2025-026',
          vesselIdentifier: 'HAPAG-LLOYD-BONN-EXPRESS',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000), // Day +5, 09:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-027',
          vvnId: 'VVN-2025-027',
          vesselIdentifier: 'ONE-CONTINUITY',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000), // Day +5, 18:00
          status: 'PENDING'
        },
        
        // Day +6 - 2 visits
        {
          identifier: 'VVE-2025-028',
          vvnId: 'VVN-2025-028',
          vesselIdentifier: 'ZIM-MOUNT-EVEREST',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000), // Day +6, 06:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-029',
          vvnId: 'VVN-2025-029',
          vesselIdentifier: 'PIL-NINGBO',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000), // Day +6, 14:00
          status: 'PENDING'
        },
        
        // Day +7 (1 week) - 1 visit
        {
          identifier: 'VVE-2025-030',
          vvnId: 'VVN-2025-030',
          vesselIdentifier: 'MSC-FEBE',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000), // Day +7, 10:00
          status: 'PENDING'
        },
        
        // Day +8 - 2 visits
        {
          identifier: 'VVE-2025-031',
          vvnId: 'VVN-2025-031',
          vesselIdentifier: 'CMA-CGM-ANTOINE',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 8 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000), // Day +8, 08:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-032',
          vvnId: 'VVN-2025-032',
          vesselIdentifier: 'MAERSK-EINDHOVEN',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 8 * 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000), // Day +8, 17:00
          status: 'PENDING'
        },
        
        // Day +9 - 2 visits
        {
          identifier: 'VVE-2025-033',
          vvnId: 'VVN-2025-033',
          vesselIdentifier: 'EVER-GLORY',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 9 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000), // Day +9, 07:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-034',
          vvnId: 'VVN-2025-034',
          vesselIdentifier: 'COSCO-SHIPPING-NEBULA',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 9 * 24 * 60 * 60 * 1000 + 15 * 60 * 60 * 1000), // Day +9, 15:00
          status: 'PENDING'
        },
        
        // Day +10 - 2 visits
        {
          identifier: 'VVE-2025-035',
          vvnId: 'VVN-2025-035',
          vesselIdentifier: 'HMM-COPENHAGEN',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000), // Day +10, 09:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-036',
          vvnId: 'VVN-2025-036',
          vesselIdentifier: 'MOL-TREASURE',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000 + 19 * 60 * 60 * 1000), // Day +10, 19:00
          status: 'PENDING'
        },
        
        // Day +11 - 2 visits
        {
          identifier: 'VVE-2025-037',
          vvnId: 'VVN-2025-037',
          vesselIdentifier: 'YANG-MING-WARRANTY',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 11 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000), // Day +11, 06:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-038',
          vvnId: 'VVN-2025-038',
          vesselIdentifier: 'CMA-CGM-TROCADERO',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 11 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000), // Day +11, 13:00
          status: 'PENDING'
        },
        
        // Day +12 - 2 visits
        {
          identifier: 'VVE-2025-039',
          vvnId: 'VVN-2025-039',
          vesselIdentifier: 'EVER-GOVERN',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000), // Day +12, 08:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-040',
          vvnId: 'VVN-2025-040',
          vesselIdentifier: 'MSC-MIA',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000 + 16 * 60 * 60 * 1000), // Day +12, 16:00
          status: 'PENDING'
        },
        
        // Day +13 - 2 visits
        {
          identifier: 'VVE-2025-041',
          vvnId: 'VVN-2025-041',
          vesselIdentifier: 'OOCL-JAPAN',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000), // Day +13, 07:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-042',
          vvnId: 'VVN-2025-042',
          vesselIdentifier: 'MAERSK-MADRID',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000), // Day +13, 14:00
          status: 'PENDING'
        },
        
        // Day +14 (2 weeks) - 2 visits
        {
          identifier: 'VVE-2025-043',
          vvnId: 'VVN-2025-043',
          vesselIdentifier: 'HMM-DUBLIN',
          creatorUserId: 'user-ops-002',
          actualArrival: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000), // Day +14, 09:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-044',
          vvnId: 'VVN-2025-044',
          vesselIdentifier: 'EVER-GLOBE',
          creatorUserId: 'user-ops-003',
          actualArrival: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000), // Day +14, 17:00
          status: 'PENDING'
        },
        
        // Day +15 - 1 final visit (beyond 2 weeks for buffer)
        {
          identifier: 'VVE-2025-045',
          vvnId: 'VVN-2025-045',
          vesselIdentifier: 'COSCO-SHIPPING-STAR',
          creatorUserId: 'user-ops-001',
          actualArrival: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000), // Day +15, 12:00
          status: 'PENDING'
        },
        {
          identifier: 'VVE-2025-016',
          vvnId: 'VVN-2025-016',
          vesselIdentifier: 'HMM-ALGECIRAS',
          creatorUserId: 'user-ops-002',
          operationPlanIdentifier: 'PLAN-2025-016',
          actualArrival: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000).toISOString(), // 10 days ago, 13:00
          actualBerth: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000).toISOString(), // 10 days ago, 14:00
          actualUnberth: new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), // 9 days ago, 02:00
          actualDeparture: new Date(today.getTime() - 9 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(), // 9 days ago, 03:00
          status: 'COMPLETED',
          totalTurnaroundTime: 840, // 14h
          berthOccupancyTime: 720, // 12h
          waitingTimeForBerthing: 60, // 1h
          arrivalDelay: 50, // 50m late
          departureDelay: 40, // 40m late
          operationDelays: 90 // 1h 30m delays
        },
        {
          identifier: 'VVE-2025-017',
          vvnId: 'VVN-2025-017',
          vesselIdentifier: 'K-LINE-NAVIGATOR',
          creatorUserId: 'user-ops-003',
          operationPlanIdentifier: 'PLAN-2025-017',
          actualArrival: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000).toISOString(), // 8 days ago, 05:00
          actualBerth: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 5.5 * 60 * 60 * 1000).toISOString(), // 8 days ago, 05:30
          actualUnberth: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 13 * 60 * 60 * 1000).toISOString(), // 8 days ago, 13:00
          actualDeparture: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000 + 13.75 * 60 * 60 * 1000).toISOString(), // 8 days ago, 13:45
          status: 'COMPLETED',
          totalTurnaroundTime: 525, // 8h 45m
          berthOccupancyTime: 450, // 7h 30m
          waitingTimeForBerthing: 30, // 30m
          arrivalDelay: -10, // 10m early
          departureDelay: -5, // 5m early
          operationDelays: 0 // no delays
        }
      ];

      let successCount = 0;
      let failCount = 0;

      for (const vveData of vves) {
        try {
          // Get vessel information from vesselData
          const vesselInfo = this.getVesselInfo(vveData.vvnId);
          
          // Parse dates (handle both Date objects and ISO strings)
          const parseDate = (d: Date | string | undefined): Date | undefined => {
            if (!d) return undefined;
            return typeof d === 'string' ? new Date(d) : d;
          };

          // Create identifier
          const identifierResult = Identifier.create(vveData.identifier);
          if (identifierResult.isFailure) {
            Logger.warn(`  ⚠ Failed to create identifier for ${vveData.identifier}`);
            failCount++;
            continue;
          }

          // Determine status (Note: PENDING maps to SUSPENDED as VVE enum doesn't have PENDING)
          let status: ExecutionStatus;
          switch (vveData.status) {
            case 'COMPLETED': status = ExecutionStatus.COMPLETED; break;
            case 'IN_PROGRESS': status = ExecutionStatus.IN_PROGRESS; break;
            case 'PENDING': status = ExecutionStatus.SUSPENDED; break; // PENDING VVEs use SUSPENDED status
            case 'CANCELLED': status = ExecutionStatus.CANCELLED; break;
            case 'SUSPENDED': status = ExecutionStatus.SUSPENDED; break;
            default: status = ExecutionStatus.SUSPENDED;
          }

          // Get the actual operation plan ID from the map (if one was created for this VVN)
          const actualOperationPlanId = this.operationPlanIdsByVVN.get(vveData.vvnId);
          const operationPlanIdentifier = actualOperationPlanId || vveData.operationPlanIdentifier;

          // Create VVE domain object directly (bypasses VVN validation)
          const vveResult = VesselVisitExecution.create({
            identifier: identifierResult.getValue(),
            vvnId: new VesselVisitNotificationID(vveData.vvnId),
            vesselIdentifier: vveData.vesselIdentifier || vesselInfo.name.toUpperCase().replace(/\s+/g, '-'),
            creatorUserId: vveData.creatorUserId || 'system-seeder',
            operationPlanIdentifier: operationPlanIdentifier,
            status: status,
            actualArrivalTime: parseDate(vveData.actualArrival) ? new ActualArrivalTime(parseDate(vveData.actualArrival)!) : undefined,
            actualBerthTime: parseDate(vveData.actualBerth) ? new ActualBerthTime(parseDate(vveData.actualBerth)!) : undefined,
            actualUnberthTime: parseDate(vveData.actualUnberth) ? new ActualUnberthTime(parseDate(vveData.actualUnberth)!) : undefined,
            actualDepartureTime: parseDate(vveData.actualDeparture) ? new ActualDepartureTime(parseDate(vveData.actualDeparture)!) : undefined,
            totalTurnaroundTime: vveData.totalTurnaroundTime !== undefined 
              ? TotalTurnaroundTime.create(vveData.totalTurnaroundTime).getValue() 
              : undefined,
            berthOccupancyTime: vveData.berthOccupancyTime !== undefined 
              ? BerthOccupancyTime.create(vveData.berthOccupancyTime).getValue() 
              : undefined,
            waitingTimeForBerthing: vveData.waitingTimeForBerthing !== undefined 
              ? WaitingTimeForBerthing.create(vveData.waitingTimeForBerthing).getValue() 
              : undefined,
            arrivalDelay: vveData.arrivalDelay !== undefined 
              ? ArrivalDelay.create(vveData.arrivalDelay).getValue() 
              : undefined,
            departureDelay: vveData.departureDelay !== undefined 
              ? DepartureDelay.create(vveData.departureDelay).getValue() 
              : undefined,
            operationDelays: vveData.operationDelays !== undefined 
              ? OperationDelays.create(vveData.operationDelays).getValue() 
              : undefined,
            // Vessel information for display
            vesselName: vesselInfo.name,
            vesselType: vesselInfo.type,
            vesselIMO: vesselInfo.imo,
            cargo: vesselInfo.cargo,
            agent: vesselInfo.agent,
            assignedDock: vesselInfo.dock,
            // US 4.1.8 - Berthing information
            actualDockId: (vveData as any).actualDockId,
            plannedDockId: (vveData as any).plannedDockId,
          });

          if (vveResult.isFailure) {
            Logger.warn(`  ⚠ Failed to create VVE ${vveData.identifier}: ${vveResult.errorValue()}`);
            failCount++;
            continue;
          }

          // Save directly to repository
          await vveRepo.save(vveResult.getValue());
          successCount++;
          Logger.info(`  ✅ Created VVE: ${vveData.identifier} (${vveData.status}${vveData.operationPlanIdentifier ? '' : ' - NO PLAN'}) - ${vesselInfo.name}`);
          
        } catch (err) {
          Logger.warn(`  ⚠ Error creating VVE ${vveData.identifier}: ${err}`);
          failCount++;
        }
      }

      Logger.info('✅ Finished seeding vessel visit executions');
      Logger.info(`📊 Results: ${successCount} created, ${failCount} failed`);
      Logger.info(`📈 Created ${vves.filter(v => v.status === 'COMPLETED').length} COMPLETED VVEs for history analysis`);
      Logger.info(`📋 Created ${vves.filter(v => !v.operationPlanIdentifier).length} VVEs WITHOUT operation plans for US 4.1.5 testing`);
      Logger.info('📅 Missing Operation Plans Coverage (2 weeks):');
      Logger.info('   - TODAY (Day 0): 1 urgent visit (VVE-2025-023)');
      Logger.info('   - Day +1 to +7: 13 visits (week 1)');
      Logger.info('   - Day +8 to +15: 14 visits (week 2)');
      Logger.info('   - Total: 28 VVNs without operation plans across 15 different dates');
      Logger.info('');
      Logger.info('🚨 US 4.1.8 - DOCK_MISMATCH Warning Test Data:');
      Logger.info('   ✅ Seeded VVE identifier: VVE-WARN-001');
      Logger.info('   📍 Planned Dock ID (East Container Terminal): 641462ea-365f-4038-9dfc-ed17157f1795');
      Logger.info('   📍 Actual Dock ID (North Terminal): 2c25c3ef-bf25-4e35-a0b3-41e0a93a7d80');
      Logger.info('   📝 Status: IN_PROGRESS');
      Logger.info('   🔄 To test DOCK_MISMATCH warning:');
      Logger.info('      PUT /api/vesselVisitExecutions/VVE-WARN-001/berthing');
      Logger.info('      Body: { "actualBerthTime": "<ISO-8601>", "actualDockId": "2c25c3ef-bf25-4e35-a0b3-41e0a93a7d80" }');
      Logger.info('      Expected: response.warnings includes DOCK_MISMATCH');
    } catch (error) {
      Logger.error('Error seeding vessel visit executions:', error);
    }
  }

  /**
   * Seed Incidents
   * Creates sample incidents affecting port operations, some linked to VVEs
   */
  private static async seedIncidents(): Promise<void> {
    try {
      Logger.info('🚨 Seeding incidents...');

      const incidentService: IIncidentService = Container.get(config.services.incident.name);

      const now = new Date();
      const incidents = [
        // Active incident - Heavy Fog (affects multiple VVEs)
        {
          identifier: 'INC-2025-001',
          incidentTypeId: 'T-INC006', // Heavy Fog (will be resolved to actual ID)
          startTime: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          endTime: undefined, // Still active
          severity: 'Critical',
          description: 'Dense fog covering the port area, visibility reduced to less than 100 meters. Affecting vessel navigation and berthing operations.',
          responsibleUserId: 'operator-001',
          status: 'ACTIVE',
          affectedVVEs: ['VVE-2025-001', 'VVE-2025-002'],
          affectsAllOngoing: false,
          affectsUpcoming: true
        },
        // Resolved incident - Crane Malfunction
        {
          identifier: 'INC-2025-002',
          incidentTypeId: 'T-INC009', // Crane Malfunction
          startTime: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
          endTime: new Date(now.getTime() - 20 * 60 * 60 * 1000).toISOString(), // 20 hours ago
          severity: 'Critical',
          description: 'Crane #3 at North Terminal experienced hydraulic system failure. Required emergency maintenance and affected cargo handling operations.',
          responsibleUserId: 'operator-002',
          status: 'RESOLVED',
          affectedVVEs: ['VVE-2025-003'],
          affectsAllOngoing: false,
          affectsUpcoming: false
        },
        // Active incident - IT System Outage
        {
          identifier: 'INC-2025-003',
          incidentTypeId: 'T-INC005', // IT System Outage
          startTime: new Date(now.getTime() - 8 * 60 * 1000).toISOString(), // 8 minutes ago
          endTime: undefined,
          severity: 'Major',
          description: 'Port management system experiencing intermittent connectivity issues affecting cargo tracking and documentation processing.',
          responsibleUserId: 'operator-001',
          status: 'ACTIVE',
          affectedVVEs: [],
          affectsAllOngoing: true, // Affects all ongoing operations
          affectsUpcoming: false
        },
        // Resolved incident - Strong Winds
        {
          identifier: 'INC-2025-004',
          incidentTypeId: 'T-INC007', // Strong Winds
          startTime: new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString(), // 2 days ago
          endTime: new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString(), // 1.5 days ago
          severity: 'Major',
          description: 'Wind speeds exceeding 50 km/h. Crane operations were temporarily suspended for safety reasons.',
          responsibleUserId: 'operator-003',
          status: 'RESOLVED',
          affectedVVEs: ['VVE-2025-004', 'VVE-2025-005'],
          affectsAllOngoing: false,
          affectsUpcoming: false
        },
        // Resolved incident - Power Outage
        {
          identifier: 'INC-2025-005',
          incidentTypeId: 'T-INC010', // Power Outage
          startTime: new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString(), // 3 days ago
          endTime: new Date(now.getTime() - 70 * 60 * 60 * 1000).toISOString(), // ~3 days ago (2h duration)
          severity: 'Critical',
          description: 'Partial power outage in East Terminal affecting lighting and some cargo handling equipment. Backup generators activated.',
          responsibleUserId: 'operator-002',
          status: 'RESOLVED',
          affectedVVEs: ['VVE-2025-006'],
          affectsAllOngoing: false,
          affectsUpcoming: false
        }
      ];

      let successCount = 0;
      let failCount = 0;

      // Get incident type service to resolve codes to IDs
      const incidentTypeService: IIncidentTypeService = Container.get(config.services.incidentType.name);

      for (const incidentData of incidents) {
        try {
          // Try to get the actual incident type ID from the code
          const typeResult = await incidentTypeService.getIncidentType(incidentData.incidentTypeId);
          
          if (typeResult.isSuccess) {
            incidentData.incidentTypeId = typeResult.getValue().id;
          } else {
            // If type not found, skip this incident
            Logger.warn(`  ⚠ Incident type ${incidentData.incidentTypeId} not found, skipping incident ${incidentData.identifier}`);
            failCount++;
            continue;
          }

          const result = await incidentService.createIncident(incidentData);
          if (result.isSuccess) {
            successCount++;
            const statusBadge = incidentData.status === 'ACTIVE' ? '🔴 ACTIVE' : '✅ RESOLVED';
            Logger.info(`  ✅ Created incident: ${incidentData.identifier} - ${statusBadge} - ${incidentData.description.substring(0, 50)}...`);
          } else {
            Logger.warn(`  ⚠ Failed to create ${incidentData.identifier}: ${result.error}`);
            failCount++;
          }
        } catch (err) {
          Logger.warn(`  ⚠ Error creating ${incidentData.identifier}: ${err}`);
          failCount++;
        }
      }

      Logger.info('✅ Finished seeding incidents');
      Logger.info(`📊 Results: ${successCount} created, ${failCount} failed`);
      Logger.info(`🔴 Active incidents: ${incidents.filter(i => i.status === 'ACTIVE').length}`);
      Logger.info(`✅ Resolved incidents: ${incidents.filter(i => i.status === 'RESOLVED').length}`);

    } catch (error) {
      Logger.error('Error seeding incidents:', error);
    }
  }
}

