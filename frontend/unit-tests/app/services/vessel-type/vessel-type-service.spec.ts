/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VesselTypeService } from '../../../../src/app/services/vessel-type.service';
import { VesselTypeDTO } from '../../../../src/app/models/vessel-type.model';
import { HttpErrorResponse } from '@angular/common/http';

describe('VesselTypeService', () => {
  let service: VesselTypeService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/VesselType';

  const mockVesselTypeList: VesselTypeDTO[] = [
    {
      id: '1',
      uniqueIdentifier: 'VT-001',
      name: 'Container Ship',
      description: 'Large container vessel',
      capacityValue: 20000,
      category: 'CARGO',
      maxRows: 20,
      maxBays: 30,
      maxTiers: 10
    },
    {
      id: '2',
      uniqueIdentifier: 'VT-002',
      name: 'Bulk Carrier',
      description: 'Bulk cargo vessel',
      capacityValue: 50000,
      category: 'CARGO',
      maxRows: 15,
      maxBays: 25,
      maxTiers: 8
    }
  ];

  const newVesselType: Partial<VesselTypeDTO> = {
    name: 'Tanker',
    description: 'Oil tanker',
    capacityValue: 100000,
    category: 'CARGO',
    maxRows: 12,
    maxBays: 20,
    maxTiers: 6
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselTypeService]
    });
    service = TestBed.inject(VesselTypeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllVesselTypes() should perform GET and return list', async () => {
    const promise = service.getAllVesselTypes();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockVesselTypeList);

    const data = await promise;
    expect(data).toEqual(mockVesselTypeList);
    expect(data.length).toBe(2);
  });

  it('getVesselTypeById() should perform GET with ID and return vessel type', async () => {
    const vesselTypeId = '1';
    const promise = service.getVesselTypeById(vesselTypeId);
    const req = httpMock.expectOne(`${baseUrl}/${vesselTypeId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockVesselTypeList[0]);

    const data = await promise;
    expect(data).toEqual(mockVesselTypeList[0]);
    expect(data.id).toBe(vesselTypeId);
  });

  it('getVesselTypeById() should handle 404 error', async () => {
    const vesselTypeId = '999';
    const promise = service.getVesselTypeById(vesselTypeId);
    const req = httpMock.expectOne(`${baseUrl}/${vesselTypeId}`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });

    try {
      await promise;
      fail('expected an error');
    } catch (err: any) {
      expect(err.status).toBe(404);
    }
  });

  it('getVesselTypeByName() should perform GET with name and return vessel type', async () => {
    const name = 'Container Ship';
    const promise = service.getVesselTypeByName(name);
    const req = httpMock.expectOne(`${baseUrl}/name/${name}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockVesselTypeList[0]);

    const data = await promise;
    expect(data).toEqual(mockVesselTypeList[0]);
    expect(data.name).toBe(name);
  });

  it('createVesselType() should perform POST and return created vessel type', async () => {
    const createdVesselType: VesselTypeDTO = {
      id: '3',
      uniqueIdentifier: newVesselType.uniqueIdentifier || 'VT-003',
      name: newVesselType.name || 'Tanker',
      description: newVesselType.description || 'Oil tanker',
      capacityValue: newVesselType.capacityValue || 100000,
      category: newVesselType.category || 'CARGO',
      maxRows: newVesselType.maxRows || 12,
      maxBays: newVesselType.maxBays || 20,
      maxTiers: newVesselType.maxTiers || 6
    };
    const promise = service.createVesselType(newVesselType as any);
    const req = httpMock.expectOne(`${baseUrl}/CreateVesselType`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newVesselType);
    req.flush(createdVesselType);

    const data = await promise;
    expect(data).toEqual(createdVesselType);
    expect(data.name).toBe(createdVesselType.name);
  });

  it('updateVesselType() should perform PUT and return updated vessel type', async () => {
    const vesselTypeId = '1';
    const updateDto = { name: 'Updated Container Ship' };
    const updatedVesselType = { ...mockVesselTypeList[0], ...updateDto };
    const promise = service.updateVesselType(vesselTypeId, updateDto as any);
    const req = httpMock.expectOne(`${baseUrl}/UpdateVesselType/${vesselTypeId}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedVesselType);

    const data = await promise;
    expect(data).toEqual(updatedVesselType);
    expect(data.name).toBe('Updated Container Ship');
  });

  it('deleteVesselType() should perform DELETE', async () => {
    const vesselTypeId = '1';
    const promise = service.deleteVesselType(vesselTypeId);
    const req = httpMock.expectOne(`${baseUrl}/${vesselTypeId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    await promise;
    expect(true).toBe(true);
  });

  it('searchVesselTypes() should perform GET with query parameters', async () => {
    const name = 'Container';
    const category = 'CARGO';
    const promise = service.searchVesselTypes(name, category);
    const req = httpMock.expectOne(`${baseUrl}/Search?name=${name}&category=${category}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockVesselTypeList[0]]);

    const data = await promise;
    expect(data).toEqual([mockVesselTypeList[0]]);
  });

  it('searchVesselTypes() should return empty array on 404', async () => {
    const promise = service.searchVesselTypes('NonExistent');
    const req = httpMock.expectOne(`${baseUrl}/Search?name=NonExistent`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });

    const data = await promise;
    expect(data).toEqual([]);
  });

  it('getAllVesselTypes() should propagate HTTP errors', async () => {
    const promise = service.getAllVesselTypes();
    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });

    try {
      await promise;
      fail('expected an error');
    } catch (err: any) {
      expect(err.status).toBe(500);
    }
  });
});

