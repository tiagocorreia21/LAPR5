/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VesselRecordService } from '../../../../src/app/services/vessel-record.service';
import { VesselRecordDTO } from '../../../../src/app/models/vessel-record.model';
import { HttpErrorResponse } from '@angular/common/http';

describe('VesselRecordService', () => {
  let service: VesselRecordService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/VesselRecord';

  const mockVesselRecordList: VesselRecordDTO[] = [
    {
      id: '1',
      uniqueIdentifier: 'VESSEL-001',
      imoNumber: 'IMO1234567',
      vesselName: 'Vessel A',
      vesselTypeId: 'TYPE-1',
      operator: 'Operator A'
    },
    {
      id: '2',
      uniqueIdentifier: 'VESSEL-002',
      imoNumber: 'IMO7654321',
      vesselName: 'Vessel B',
      vesselTypeId: 'TYPE-2',
      operator: 'Operator B'
    }
  ];

  const newVesselRecord: Partial<VesselRecordDTO> = {
    imoNumber: 'IMO9999999',
    vesselName: 'Vessel C',
    vesselTypeId: 'TYPE-3',
    operator: 'Operator C'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselRecordService]
    });
    service = TestBed.inject(VesselRecordService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllVesselRecords() should perform GET and return list', async () => {
    const promise = service.getAllVesselRecords();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockVesselRecordList);

    const data = await promise;
    expect(data).toEqual(mockVesselRecordList);
    expect(data.length).toBe(2);
  });

  it('getVesselRecordById() should perform GET with ID and return vessel record', async () => {
    const vesselRecordId = '1';
    const promise = service.getVesselRecordById(vesselRecordId);
    const req = httpMock.expectOne(`${baseUrl}/${vesselRecordId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockVesselRecordList[0]);

    const data = await promise;
    expect(data).toEqual(mockVesselRecordList[0]);
    expect(data.id).toBe(vesselRecordId);
  });

  it('getVesselRecordById() should handle 404 error', async () => {
    const vesselRecordId = '999';
    const promise = service.getVesselRecordById(vesselRecordId);
    const req = httpMock.expectOne(`${baseUrl}/${vesselRecordId}`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });

    try {
      await promise;
      fail('expected an error');
    } catch (err: any) {
      expect(err.status).toBe(404);
    }
  });

  it('getVesselRecordByImoNumber() should perform GET with IMO and return vessel record', async () => {
    const imoNumber = 'IMO1234567';
    const promise = service.getVesselRecordByImoNumber(imoNumber);
    const req = httpMock.expectOne(`${baseUrl}/imo/${imoNumber}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockVesselRecordList[0]);

    const data = await promise;
    expect(data).toEqual(mockVesselRecordList[0]);
    expect(data.imoNumber).toBe(imoNumber);
  });

  it('createVesselRecord() should perform POST and return created vessel record', async () => {
    const createdVesselRecord: VesselRecordDTO = {
      id: '3',
      uniqueIdentifier: 'VESSEL-003',
      imoNumber: 'IMO9999999',
      vesselName: 'Vessel C',
      vesselTypeId: 'TYPE-3',
      operator: 'Operator C'
    };
    const promise = service.createVesselRecord(newVesselRecord as any);
    const req = httpMock.expectOne(`${baseUrl}/CreateVesselRecord`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newVesselRecord);
    req.flush(createdVesselRecord);

    const data = await promise;
    expect(data).toEqual(createdVesselRecord);
    expect(data.vesselName).toBe('Vessel C');
  });

  it('updateVesselRecord() should perform PUT and return updated vessel record', async () => {
    const vesselRecordId = '1';
    const updateDto = { vesselName: 'Updated Vessel A' };
    const updatedVesselRecord = { ...mockVesselRecordList[0], ...updateDto };
    const promise = service.updateVesselRecord(vesselRecordId, updateDto as any);
    const req = httpMock.expectOne(`${baseUrl}/UpdateVesselRecord/${vesselRecordId}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedVesselRecord);

    const data = await promise;
    expect(data).toEqual(updatedVesselRecord);
    expect(data.vesselName).toBe('Updated Vessel A');
  });

  it('deleteVesselRecord() should perform DELETE', async () => {
    const vesselRecordId = '1';
    const promise = service.deleteVesselRecord(vesselRecordId);
    const req = httpMock.expectOne(`${baseUrl}/${vesselRecordId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    await promise;
    expect(true).toBe(true);
  });

  it('searchVesselRecords() should perform GET with query parameters', async () => {
    const imoNumber = 'IMO1234567';
    const name = 'Vessel';
    const operatorName = 'Operator';
    const promise = service.searchVesselRecords(imoNumber, name, operatorName);
    const req = httpMock.expectOne(`${baseUrl}/Search?imoNumber=${imoNumber}&name=${name}&operatorName=${operatorName}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockVesselRecordList[0]]);

    const data = await promise;
    expect(data).toEqual([mockVesselRecordList[0]]);
  });

  it('searchVesselRecords() should return empty array on 404', async () => {
    const promise = service.searchVesselRecords('NonExistent');
    const req = httpMock.expectOne(`${baseUrl}/Search?imoNumber=NonExistent`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });

    const data = await promise;
    expect(data).toEqual([]);
  });

  it('getAllVesselRecords() should propagate HTTP errors', async () => {
    const promise = service.getAllVesselRecords();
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

