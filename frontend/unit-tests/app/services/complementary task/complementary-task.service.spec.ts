import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  ComplementaryTaskService,
  ComplementaryTask,
  ComplementaryTaskStatus,
  ComplementaryTaskMode,
  CreateComplementaryTaskRequest,
  UpdateComplementaryTaskRequest
} from '../../../../src/app/services/complementary-task.service';
import { environment } from '../../../../src/environments/environment';

describe('ComplementaryTaskService', () => {
  let service: ComplementaryTaskService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/complementaryTasks`;

  const mockTask: ComplementaryTask = {
    identifier: 'TASK-001',
    responsibleTeam: 'Maintenance Team',
    categoryId: 'CAT-001',
    vesselVisitId: 'VVE-2025-001',
    mode: ComplementaryTaskMode.PARALLEL,
    status: ComplementaryTaskStatus.ONGOING,
    startTime: '2025-12-24T10:00:00Z',
    endTime: '2025-12-24T12:00:00Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ComplementaryTaskService]
    });
    service = TestBed.inject(ComplementaryTaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAllComplementaryTasks', () => {
    it('should return all tasks', () => {
      const mockTasks: ComplementaryTask[] = [mockTask];

      service.getAllComplementaryTasks().subscribe(tasks => {
        expect(tasks).toEqual(mockTasks);
        expect(tasks.length).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockTasks);
    });
  });

  describe('getComplementaryTaskByIdentifier', () => {
    it('should return a specific task', () => {
      service.getComplementaryTaskByIdentifier('TASK-001').subscribe(task => {
        expect(task).toEqual(mockTask);
      });

      const req = httpMock.expectOne(`${apiUrl}/TASK-001`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTask);
    });
  });

  describe('createComplementaryTask', () => {
    it('should create a new task', () => {
      const createRequest: CreateComplementaryTaskRequest = {
        identifier: 'TASK-002',
        responsibleTeam: 'Security Team',
        categoryId: 'CAT-002',
        vesselVisitId: 'VVE-2025-002',
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.ONGOING,
        startTime: '2025-12-24T14:00:00Z',
        endTime: '2025-12-24T16:00:00Z'
      };

      service.createComplementaryTask(createRequest).subscribe(task => {
        expect(task.identifier).toBe('TASK-002');
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createRequest);
      req.flush({ ...createRequest });
    });
  });

  describe('updateComplementaryTask', () => {
    it('should update an existing task', () => {
      const updateRequest: UpdateComplementaryTaskRequest = {
        status: ComplementaryTaskStatus.COMPLETED
      };

      service.updateComplementaryTask('TASK-001', updateRequest).subscribe(task => {
        expect(task.status).toBe(ComplementaryTaskStatus.COMPLETED);
      });

      const req = httpMock.expectOne(`${apiUrl}/TASK-001`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateRequest);
      req.flush({ ...mockTask, status: ComplementaryTaskStatus.COMPLETED });
    });
  });

  describe('deleteComplementaryTask', () => {
    it('should delete a task', () => {
      service.deleteComplementaryTask('TASK-001').subscribe(response => {
        expect(response).toBeUndefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/TASK-001`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('Error handling', () => {
    it('should handle 404 error when task not found', () => {
      service.getComplementaryTaskByIdentifier('INVALID').subscribe(
        () => fail('should have failed with 404 error'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/INVALID`);
      req.flush('Task not found', { status: 404, statusText: 'Not Found' });
    });

    it('should handle 500 server error', () => {
      service.getAllComplementaryTasks().subscribe(
        () => fail('should have failed with 500 error'),
        (error) => {
          expect(error.status).toBe(500);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
