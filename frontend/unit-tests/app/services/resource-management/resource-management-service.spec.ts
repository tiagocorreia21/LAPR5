/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ResourceManagementService, Resource } from '../../../../src/app/services/resource-management.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('ResourceManagementService', () => {
  let service: ResourceManagementService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/resource';

  const mockResourceList: Resource[] = [
    {
      id: '1',
      description: 'Crane Alpha',
      resourceType: 'CRANE',
      status: 'AVAILABLE',
      configTime: 30,
      operationalCapacity: '50 tons',
      qualifications: ['CRANE-OP']
    },
    {
      id: '2',
      description: 'Forklift Beta',
      resourceType: 'FORKLIFT',
      status: 'IN_USE',
      configTime: 15,
      operationalCapacity: '5 tons',
      qualifications: ['FORKLIFT-OP']
    }
  ];

  const newResource: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'> = {
    description: 'Truck Gamma',
    resourceType: 'TRUCK',
    status: 'AVAILABLE',
    configTime: 20,
    operationalCapacity: '10 tons',
    qualifications: []
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ResourceManagementService]
    });
    service = TestBed.inject(ResourceManagementService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllResources() should perform GET and return list of resources', () => {
    service.getAllResources().subscribe((data: Resource[]) => {
      expect(data).toEqual(mockResourceList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockResourceList);
  });

  it('getResourceById() should perform GET with ID and return resource', () => {
    const resourceId = '1';

    service.getResourceById(resourceId).subscribe((data: Resource) => {
      expect(data).toEqual(mockResourceList[0]);
      expect(data.id).toBe(resourceId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${resourceId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResourceList[0]);
  });

  it('createResource() should perform POST and return created resource', () => {
    const createdResource = { id: '3', ...newResource };

    service.createResource(newResource).subscribe((response: Resource) => {
      expect(response).toEqual(createdResource);
      expect(response.description).toBe(newResource.description);
    });

    const req = httpMock.expectOne(`${baseUrl}/CreateResource`);
    expect(req.request.method).toBe('POST');
    req.flush(createdResource);
  });

  it('updateResource() should perform PUT and return updated resource', () => {
    const resourceId = '1';
    const updateData = { description: 'Updated Crane Alpha' };
    const updatedResource = { ...mockResourceList[0], ...updateData };

    service.updateResource(resourceId, updateData).subscribe((response: Resource) => {
      expect(response).toEqual(updatedResource);
      expect(response.description).toBe('Updated Crane Alpha');
    });

    const req = httpMock.expectOne(`${baseUrl}/UpdateResource/${resourceId}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedResource);
  });

  it('deleteResource() should perform DELETE', () => {
    const resourceId = '1';

    service.deleteResource(resourceId).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${resourceId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('getResourcesByType() should perform GET with type', () => {
    const type = 'CRANE';

    service.getResourcesByType(type).subscribe((data: Resource[]) => {
      expect(data).toEqual([mockResourceList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/type/${type}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockResourceList[0]]);
  });

  it('getResourcesByStatus() should perform GET with status', () => {
    const status = 'AVAILABLE';

    service.getResourcesByStatus(status).subscribe((data: Resource[]) => {
      expect(data).toEqual([mockResourceList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/status/${status}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockResourceList[0]]);
  });

  it('searchResources() should perform GET with query parameters', () => {
    const params = { description: 'Crane', status: 'AVAILABLE' };

    service.searchResources(params).subscribe((data: Resource[]) => {
      expect(data).toEqual([mockResourceList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/Search?description=${params.description}&status=0&`);
    expect(req.request.method).toBe('GET');
    req.flush([mockResourceList[0]]);
  });

  it('updateResourceStatus() should update resource status', () => {
    const resourceId = '1';
    const newStatus = 'MAINTENANCE';
    // Backend returns status as number (2 for MAINTENANCE), service converts it back to string
    const updatedResource = { ...mockResourceList[0], status: 2 as any };

    service.updateResourceStatus(resourceId, newStatus).subscribe((response: Resource) => {
      expect(response.status).toBe(newStatus);
    });

    const req = httpMock.expectOne(`${baseUrl}/UpdateResource/${resourceId}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.status).toBe(2); // Backend expects numeric enum
    req.flush(updatedResource);
  });

  it('removeQualification() should perform DELETE to remove qualification', () => {
    const resourceId = '1';
    const qualificationCode = 'CRANE-OP';

    service.removeQualification(resourceId, qualificationCode).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${resourceId}/qualifications/${qualificationCode}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('getAllResources() should propagate HTTP errors', () => {
    service.getAllResources().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});

