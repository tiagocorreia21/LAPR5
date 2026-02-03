/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DockService, DockDto } from '../../../../src/app/services/dock.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('DockService', () => {
  let service: DockService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/Dock';

  const mockDockList: DockDto[] = [
    {
      id: '1',
      name: 'Dock A',
      dockside: 'North',
      location: 1,
      length: 200,
      depth: 15,
      maxTeu: 1000,
      maxDraft: 12,
      status: 'AVAILABLE'
    },
    {
      id: '2',
      name: 'Dock B',
      dockside: 'South',
      location: 2,
      length: 250,
      depth: 18,
      maxTeu: 1500,
      maxDraft: 15,
      status: 'OCCUPIED'
    }
  ];

  const newDock: DockDto = {
    name: 'Dock C',
    dockside: 'East',
    location: 3,
    length: 300,
    depth: 20,
    maxTeu: 2000,
    maxDraft: 18
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DockService]
    });
    service = TestBed.inject(DockService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllDocks() should perform GET and return list of docks', () => {
    service.getAllDocks().subscribe((data: DockDto[]) => {
      expect(data).toEqual(mockDockList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockDockList);
  });

  it('getDockById() should perform GET with ID and return dock', () => {
    const dockId = '1';

    service.getDockById(dockId).subscribe((data: DockDto) => {
      expect(data).toEqual(mockDockList[0]);
      expect(data.id).toBe(dockId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDockList[0]);
  });

  it('getDockById() should handle 404 error', () => {
    const dockId = '999';

    service.getDockById(dockId).subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(404);
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });
  });

  it('searchDocks() should perform GET with query parameters', () => {
    const name = 'Dock A';
    const vesselType = 'Container';
    const location = 'North';

    service.searchDocks(name, vesselType, location).subscribe((data: DockDto[]) => {
      expect(data).toEqual([mockDockList[0]]);
    });

    // URL encoding converts spaces to +, so we match the actual encoded URL
    const req = httpMock.expectOne((request) => {
      return request.url.includes(`${baseUrl}/Search`) &&
             request.url.includes('name=') &&
             request.url.includes('vesselType=Container') &&
             request.url.includes('location=North');
    });
    expect(req.request.method).toBe('GET');
    req.flush([mockDockList[0]]);
  });

  it('createDock() should perform POST and return created dock', () => {
    const createdDock = { id: '3', ...newDock };

    service.createDock(newDock).subscribe((response: DockDto) => {
      expect(response).toEqual(createdDock);
      expect(response.name).toBe(newDock.name);
    });

    const req = httpMock.expectOne(`${baseUrl}/CreateDock`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newDock);
    req.flush(createdDock);
  });

  it('updateDock() should perform PUT and return updated dock', () => {
    const dockId = '1';
    const updatedDock = { ...mockDockList[0], name: 'Updated Dock A' };

    service.updateDock(dockId, updatedDock).subscribe((response: DockDto) => {
      expect(response).toEqual(updatedDock);
      expect(response.name).toBe('Updated Dock A');
    });

    const req = httpMock.expectOne(`${baseUrl}/UpdateDock/${dockId}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedDock);
  });

  it('deleteDock() should perform DELETE', () => {
    const dockId = '1';

    service.deleteDock(dockId).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('addResource() should perform POST to add resource', () => {
    const dockId = '1';
    const resourceId = 'res-1';
    const updatedDock = { ...mockDockList[0], resourceIds: [resourceId] };

    service.addResource(dockId, resourceId).subscribe((response: DockDto) => {
      expect(response.resourceIds).toContain(resourceId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}/resources/${resourceId}`);
    expect(req.request.method).toBe('POST');
    req.flush(updatedDock);
  });

  it('removeResource() should perform DELETE to remove resource', () => {
    const dockId = '1';
    const resourceId = 'res-1';
    const updatedDock = { ...mockDockList[0], resourceIds: [] };

    service.removeResource(dockId, resourceId).subscribe((response: DockDto) => {
      expect(response.resourceIds).not.toContain(resourceId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}/resources/${resourceId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(updatedDock);
  });

  it('addStorageArea() should perform POST to add storage area', () => {
    const dockId = '1';
    const storageAreaId = 'sa-1';
    const updatedDock = { ...mockDockList[0], storageAreaIds: [storageAreaId] };

    service.addStorageArea(dockId, storageAreaId).subscribe((response: DockDto) => {
      expect(response.storageAreaIds).toContain(storageAreaId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}/storage-areas/${storageAreaId}`);
    expect(req.request.method).toBe('POST');
    req.flush(updatedDock);
  });

  it('removeStorageArea() should perform DELETE to remove storage area', () => {
    const dockId = '1';
    const storageAreaId = 'sa-1';
    const updatedDock = { ...mockDockList[0], storageAreaIds: [] };

    service.removeStorageArea(dockId, storageAreaId).subscribe((response: DockDto) => {
      expect(response.storageAreaIds).not.toContain(storageAreaId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${dockId}/storage-areas/${storageAreaId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(updatedDock);
  });

  it('getAllDocks() should propagate HTTP errors', () => {
    service.getAllDocks().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});

