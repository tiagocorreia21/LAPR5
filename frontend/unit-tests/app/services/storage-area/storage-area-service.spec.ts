/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StorageAreaService, StorageArea } from '../../../../src/app/services/storage-area.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('StorageAreaService', () => {
  let service: StorageAreaService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/storage-areas';

  const mockStorageAreaList: StorageArea[] = [
    {
      id: '1',
      type: 'CONTAINERS',
      name: 'Storage Area A',
      location: 'North Zone',
      maxCapacity: 1000,
      currentOccupancy: 500
    },
    {
      id: '2',
      type: 'REFRIGERATED',
      name: 'Storage Area B',
      location: 'South Zone',
      maxCapacity: 500,
      currentOccupancy: 200
    }
  ];

  const newStorageArea = {
    type: 'GENERAL',
    name: 'Storage Area C',
    location: 'East Zone',
    maxCapacity: 800,
    currentOccupancy: 0
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StorageAreaService]
    });
    service = TestBed.inject(StorageAreaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllStorageAreas() should perform GET and return list of storage areas', () => {
    service.getAllStorageAreas().subscribe((data: StorageArea[]) => {
      expect(data).toEqual(mockStorageAreaList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockStorageAreaList);
  });

  it('getStorageAreaById() should perform GET with ID and return storage area', () => {
    const storageAreaId = '1';

    service.getStorageAreaById(storageAreaId).subscribe((data: StorageArea) => {
      expect(data).toEqual(mockStorageAreaList[0]);
      expect(data.id).toBe(storageAreaId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${storageAreaId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockStorageAreaList[0]);
  });

  it('getStorageAreaById() should handle 404 error', () => {
    const storageAreaId = '999';

    service.getStorageAreaById(storageAreaId).subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(404);
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/${storageAreaId}`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });
  });

  it('createStorageArea() should perform POST and return created storage area', () => {
    const createdStorageArea = { id: '3', ...newStorageArea };

    service.createStorageArea(newStorageArea).subscribe((response: StorageArea) => {
      expect(response).toEqual(createdStorageArea);
      expect(response.name).toBe(newStorageArea.name);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newStorageArea);
    req.flush(createdStorageArea);
  });

  it('updateStorageArea() should perform PUT and return updated storage area', () => {
    const storageAreaId = '1';
    const updateData = { name: 'Updated Storage Area A' };
    const updatedStorageArea = { ...mockStorageAreaList[0], ...updateData };

    service.updateStorageArea(storageAreaId, updateData).subscribe((response: StorageArea) => {
      expect(response).toEqual(updatedStorageArea);
      expect(response.name).toBe('Updated Storage Area A');
    });

    const req = httpMock.expectOne(`${baseUrl}/${storageAreaId}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedStorageArea);
  });

  it('deleteStorageArea() should perform DELETE', () => {
    const storageAreaId = '1';

    service.deleteStorageArea(storageAreaId).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${storageAreaId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('addDock() should perform POST to add dock', () => {
    const storageAreaId = '1';
    const dockId = 'dock-1';
    const updatedStorageArea = { ...mockStorageAreaList[0], servedDockIds: [dockId] };

    service.addDock(storageAreaId, dockId).subscribe((response: StorageArea) => {
      expect(response.servedDockIds).toContain(dockId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${storageAreaId}/docks/${dockId}`);
    expect(req.request.method).toBe('POST');
    req.flush(updatedStorageArea);
  });

  it('removeDock() should perform DELETE to remove dock', () => {
    const storageAreaId = '1';
    const dockId = 'dock-1';
    const updatedStorageArea = { ...mockStorageAreaList[0], servedDockIds: [] };

    service.removeDock(storageAreaId, dockId).subscribe((response: StorageArea) => {
      expect(response.servedDockIds).not.toContain(dockId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${storageAreaId}/docks/${dockId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(updatedStorageArea);
  });

  it('getAllStorageAreas() should propagate HTTP errors', () => {
    service.getAllStorageAreas().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});

