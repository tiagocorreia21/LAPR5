import { Service, Inject } from 'typedi';
import config from '../../config';
import { Result } from '../core/logic/Result';
import IMissingOperationPlansService from './IServices/IMissingOperationPlansService';
import IVesselVisitExecutionRepo from './IRepos/IVesselVisitExecutionRepo';
import { IVvnWithoutPlanDTO, IRegeneratePlansRequestDTO, IRegeneratePlansResponseDTO, IPlanRegenerationMetadataDTO, IVvnsByDateDTO, PriorityLevel } from '../dto/IMissingOperationPlansDTO';

@Service()
export default class MissingOperationPlansService implements IMissingOperationPlansService {

  constructor(
    @Inject(config.repos.vesselVisitExecution.name)
    private vveRepo: IVesselVisitExecutionRepo,
  ) {}

  /**
   * Get all VVNs without operation plans, optionally filtered by date
   */
  public async getVvnsWithoutPlans(date?: string): Promise<Result<IVvnWithoutPlanDTO[]>> {
    try {
      // Get all VVEs
      const vves = await this.vveRepo.findAll();
      console.log('🔍 [MissingOperationPlans] Total VVEs found:', vves.length);
      
      // Filter VVEs without operation plan
      let vvnsWithoutPlan = vves.filter(vve => !vve.operationPlanIdentifier);
      console.log('🔍 [MissingOperationPlans] VVEs without operation plan:', vvnsWithoutPlan.length);
      
      // Log details of VVEs without plans
      vvnsWithoutPlan.forEach(vve => {
        console.log('  - VVN:', vve.vvnId?.vvnId, 
                    '| vesselName:', vve.vesselName,
                    '| hasArrival:', !!vve.actualArrivalTime, 
                    '| status:', vve.status);
      });
      
      // Apply date filter if provided
      if (date) {
        const filterDate = new Date(date);
        const filterDateStr = filterDate.toISOString().split('T')[0];
        console.log('🔍 [MissingOperationPlans] Filtering by date:', filterDateStr);
        
        vvnsWithoutPlan = vvnsWithoutPlan.filter(vve => {
          if (!vve.actualArrivalTime) return false;
          const arrivalDateStr = vve.actualArrivalTime.timestamp.toISOString().split('T')[0];
          return arrivalDateStr === filterDateStr;
        });
        console.log('🔍 [MissingOperationPlans] After date filter:', vvnsWithoutPlan.length);
      }
      
      // Map to DTO format using vessel data from VVE (populated by DataSeeder)
      const dtos: IVvnWithoutPlanDTO[] = vvnsWithoutPlan.map(vve => {
        const vvnId = vve.vvnId?.vvnId || 'N/A';
        
        // Calculate estimated departure based on arrival + 12h if not set
        const arrivalDate = vve.actualArrivalTime?.timestamp || new Date();
        const departureDate = vve.actualDepartureTime?.timestamp || new Date(arrivalDate.getTime() + 12 * 60 * 60 * 1000);
        
        // Calculate submitted date (3-5 days before arrival)
        const daysBeforeArrival = 3 + Math.floor(Math.random() * 3);
        const submittedDate = new Date(arrivalDate.getTime() - daysBeforeArrival * 24 * 60 * 60 * 1000);
        
        return {
          vvnId: vvnId,
          vesselName: vve.vesselName || `Vessel ${vvnId}`,
          vesselType: vve.vesselType || 'Container Ship',
          vesselIMO: vve.vesselIMO || 'IMO0000000',
          estimatedArrival: arrivalDate.toISOString(),
          estimatedDeparture: departureDate.toISOString(),
          assignedDock: vve.assignedDock || 'North Terminal A',
          cargo: vve.cargo || 'General Cargo',
          submittedBy: vve.agent || 'Unknown Agent',
          submittedDate: submittedDate.toISOString(),
          status: vve.status || 'PENDING'
        };
      });
      
      // Sort by arrival date (ascending - earliest first)
      dtos.sort((a, b) => new Date(a.estimatedArrival).getTime() - new Date(b.estimatedArrival).getTime());
      
      console.log('✅ [MissingOperationPlans] Returning', dtos.length, 'VVNs without plans');
      return Result.ok<IVvnWithoutPlanDTO[]>(dtos);
    } catch (e) {
      console.error('Error getting VVNs without plans:', e);
      return Result.fail<IVvnWithoutPlanDTO[]>('Failed to retrieve VVNs without operation plans');
    }
  }

  /**
   * Calculate priority based on days until arrival
   */
  private calculatePriority(daysUntilArrival: number): PriorityLevel {
    if (daysUntilArrival <= 0) return 'CRITICAL';  // Today or past
    if (daysUntilArrival <= 1) return 'HIGH';      // Tomorrow
    if (daysUntilArrival <= 3) return 'MEDIUM';    // Within 3 days
    return 'LOW';                                   // More than 3 days
  }

  /**
   * Get VVNs without plans grouped by date with enhanced info
   */
  public async getVvnsWithoutPlansByDate(): Promise<Result<IVvnsByDateDTO[]>> {
    try {
      const vvnsResult = await this.getVvnsWithoutPlans();
      
      if (vvnsResult.isFailure) {
        return Result.fail<IVvnsByDateDTO[]>(vvnsResult.error);
      }
      
      const vvns = vvnsResult.getValue();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // Group by date
      const groupedByDate = new Map<string, IVvnWithoutPlanDTO[]>();
      
      vvns.forEach(vvn => {
        const date = vvn.estimatedArrival.split('T')[0];
        if (!groupedByDate.has(date)) {
          groupedByDate.set(date, []);
        }
        
        // Calculate days until arrival and priority for each VVN
        const arrivalDate = new Date(vvn.estimatedArrival);
        arrivalDate.setHours(0, 0, 0, 0);
        const daysUntilArrival = Math.ceil((arrivalDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
        
        vvn.daysUntilArrival = daysUntilArrival;
        vvn.priority = this.calculatePriority(daysUntilArrival);
        
        groupedByDate.get(date)!.push(vvn);
      });
      
      // Convert to array format with enhanced info
      const result: IVvnsByDateDTO[] = Array.from(groupedByDate.entries()).map(([date, vvns]) => {
        const dateObj = new Date(date);
        const daysUntilDate = Math.ceil((dateObj.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
        
        // Format date for display
        const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const dateFormatted = dateObj.toLocaleDateString('en-US', options);
        
        return {
          date,
          dateFormatted,
          vvnsCount: vvns.length,
          priority: this.calculatePriority(daysUntilDate),
          daysUntilDate,
          vvns
        };
      });
      
      // Sort by date (ascending)
      result.sort((a, b) => a.date.localeCompare(b.date));
      
      console.log('✅ [MissingOperationPlans] Grouped into', result.length, 'dates');
      return Result.ok<IVvnsByDateDTO[]>(result);
    } catch (e) {
      console.error('Error getting VVNs grouped by date:', e);
      return Result.fail<IVvnsByDateDTO[]>('Failed to retrieve VVNs grouped by date');
    }
  }

  /**
   * Regenerate operation plans for a specific date
   */
  public async regeneratePlansForDate(request: IRegeneratePlansRequestDTO): Promise<Result<IRegeneratePlansResponseDTO>> {
    try {
      // Validate request
      if (!request.date || !request.algorithm || !request.author) {
        return Result.fail<IRegeneratePlansResponseDTO>('Missing required fields: date, algorithm, or author');
      }
      
      // Get VVNs for the specified date
      const vvnsResult = await this.getVvnsWithoutPlans(request.date);
      
      if (vvnsResult.isFailure) {
        return Result.fail<IRegeneratePlansResponseDTO>(vvnsResult.error);
      }
      
      const vvns = vvnsResult.getValue();
      
      if (vvns.length === 0) {
        return Result.fail<IRegeneratePlansResponseDTO>('No VVNs found for the specified date');
      }
      
      // Simulate plan regeneration
      // In a real implementation, this would:
      // 1. Call the scheduling algorithm service
      // 2. Generate operation plans
      // 3. Update VVEs with operation plan identifiers
      // 4. Store metadata
      
      console.log(`Regenerating plans for ${vvns.length} VVNs on ${request.date} using ${request.algorithm}`);
      
      // Simulate updating VVEs with operation plans
      const vves = await this.vveRepo.findAll();
      let overwrittenCount = 0;
      
      for (const vve of vves) {
        if (!vve.actualArrivalTime) continue;
        
        const vveDateStr = vve.actualArrivalTime.timestamp.toISOString().split('T')[0];
        if (vveDateStr === request.date) {
          // Check if there was an existing plan
          if (vve.operationPlanIdentifier) {
            overwrittenCount++;
          }
          
          // Simulate assigning operation plan
          vve.props.operationPlanIdentifier = `PLAN-${request.date}-${vve.identifier.value}`;
          await this.vveRepo.save(vve);
        }
      }
      
      // Create metadata
      const metadata: IPlanRegenerationMetadataDTO = {
        date: request.date,
        algorithm: request.algorithm,
        author: request.author,
        createdAt: new Date().toISOString(),
        vvnsCount: vvns.length
      };
      
      // Create response
      const response: IRegeneratePlansResponseDTO = {
        success: true,
        message: `Successfully regenerated ${vvns.length} operation plans for ${request.date}`,
        metadata,
        overwrittenPlans: overwrittenCount
      };
      
      return Result.ok<IRegeneratePlansResponseDTO>(response);
    } catch (e) {
      console.error('Error regenerating plans:', e);
      return Result.fail<IRegeneratePlansResponseDTO>('Failed to regenerate operation plans');
    }
  }

  /**
   * Get available scheduling algorithms
   */
  public async getAvailableAlgorithms(): Promise<Result<string[]>> {
    try {
      // In a real implementation, this would query available algorithms from a configuration or service
      const algorithms = [
        'Genetic Algorithm',
        'Greedy Algorithm',
        'FIFO (First In, First Out)',
        'Priority-Based Scheduling',
        'Round Robin'
      ];
      
      return Result.ok<string[]>(algorithms);
    } catch (e) {
      console.error('Error getting available algorithms:', e);
      return Result.fail<string[]>('Failed to retrieve available algorithms');
    }
  }
}
