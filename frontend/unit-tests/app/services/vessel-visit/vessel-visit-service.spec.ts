/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { VesselVisitService, VesselVisitNotificationDTO, ManifestType, CargoType } from '../../../../src/app/services/vessel-visit.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('VesselVisitService', () => {
  let service: VesselVisitService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/VesselVisitNotifications';

  const mockNotificationList: VesselVisitNotificationDTO[] = [
    {
      id: '1',
      status: 'PENDING',
      volume: 1000,
      captainName: 'Captain Smith',
      crewCount: 20,
      safetyOfficers: ['OFF001', 'OFF002'],
      entryDate: '2025-01-20T10:00:00Z',
      vesselRecordId: 'vessel-1',
      vesselName: 'Vessel A',
      vesselImo: 'IMO1234567'
    },
    {
      id: '2',
      status: 'APPROVED',
      volume: 2000,
      captainName: 'Captain Jones',
      crewCount: 25,
      safetyOfficers: ['OFF003'],
      entryDate: '2025-01-21T10:00:00Z',
      exitDate: '2025-01-22T10:00:00Z',
      assignedDockId: 'dock-1',
      assignedDockName: 'Dock A',
      vesselRecordId: 'vessel-2',
      vesselName: 'Vessel B',
      vesselImo: 'IMO7654321'
    }
  ];

  const newNotification: VesselVisitNotificationDTO = {
    status: 'PENDING',
    volume: 1500,
    captainName: 'Captain Brown',
    crewCount: 22,
    safetyOfficers: ['OFF004'],
    entryDate: '2025-01-23T10:00:00Z',
    vesselRecordId: 'vessel-3',
    cargoManifest: {
      manifestType: ManifestType.UNLODING,
      containers: [
        {
          isoNumber: 'ABCD1234567',
          cargoType: CargoType.GENERAL,
          bay: 1,
          row: 2,
          tier: 3
        }
      ]
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [VesselVisitService]
    });
    service = TestBed.inject(VesselVisitService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll() should perform GET and return list of notifications', () => {
    service.getAll().subscribe((data: VesselVisitNotificationDTO[]) => {
      expect(data).toEqual(mockNotificationList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockNotificationList);
  });

  it('getById() should perform GET with ID and return notification', () => {
    const notificationId = '1';

    service.getById(notificationId).subscribe((data: VesselVisitNotificationDTO) => {
      expect(data).toEqual(mockNotificationList[0]);
      expect(data.id).toBe(notificationId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${notificationId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockNotificationList[0]);
  });

  it('create() should perform POST and return created notification', () => {
    const createdNotification = { id: '3', ...newNotification };

    service.create(newNotification).subscribe((response: VesselVisitNotificationDTO) => {
      expect(response).toEqual(createdNotification);
      expect(response.captainName).toBe(newNotification.captainName);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newNotification);
    req.flush(createdNotification);
  });

  it('update() should perform PUT and return updated notification', () => {
    const notificationId = '1';
    const updateData = { captainName: 'Updated Captain Smith' };
    const updatedNotification = { ...mockNotificationList[0], ...updateData };

    service.update(notificationId, updateData).subscribe((response: VesselVisitNotificationDTO) => {
      expect(response).toEqual(updatedNotification);
      expect(response.captainName).toBe('Updated Captain Smith');
    });

    const req = httpMock.expectOne(`${baseUrl}/${notificationId}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedNotification);
  });

  it('delete() should perform DELETE', () => {
    const notificationId = '1';

    service.delete(notificationId).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${notificationId}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('approve() should perform PATCH to approve notification', () => {
    const notificationId = '1';
    const dockId = 'dock-1';
    const officerId = 'OFF001';
    const approvedNotification = { ...mockNotificationList[0], status: 'APPROVED', assignedDockId: dockId };

    service.approve(notificationId, dockId, officerId).subscribe((response: VesselVisitNotificationDTO) => {
      expect(response.status).toBe('APPROVED');
      expect(response.assignedDockId).toBe(dockId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${notificationId}/approve?dockId=${dockId}&officerId=${officerId}`);
    expect(req.request.method).toBe('PATCH');
    req.flush(approvedNotification);
  });

  it('reject() should perform PATCH to reject notification', () => {
    const notificationId = '1';
    const rejectionReason = 'Insufficient documentation';
    const officerId = 'OFF001';
    const rejectedNotification = { ...mockNotificationList[0], status: 'REJECTED', rejectionReason };

    service.reject(notificationId, rejectionReason, officerId).subscribe((response: VesselVisitNotificationDTO) => {
      expect(response.status).toBe('REJECTED');
      expect(response.rejectionReason).toBe(rejectionReason);
    });

    const req = httpMock.expectOne(`${baseUrl}/${notificationId}/reject?rejectionReason=${encodeURIComponent(rejectionReason)}&officerId=${officerId}`);
    expect(req.request.method).toBe('PATCH');
    req.flush(rejectedNotification);
  });

  it('submit() should perform PATCH to submit notification', () => {
    const notificationId = '1';
    const submittedNotification = { ...mockNotificationList[0], status: 'SUBMITTED' };

    service.submit(notificationId).subscribe((response: VesselVisitNotificationDTO) => {
      expect(response.status).toBe('SUBMITTED');
    });

    const req = httpMock.expectOne(`${baseUrl}/${notificationId}/submit`);
    expect(req.request.method).toBe('PATCH');
    req.flush(submittedNotification);
  });

  it('getPending() should perform GET for pending notifications', () => {
    service.getPending().subscribe((data: VesselVisitNotificationDTO[]) => {
      expect(data).toEqual([mockNotificationList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/pending`);
    expect(req.request.method).toBe('GET');
    req.flush([mockNotificationList[0]]);
  });

  it('search() should perform GET with query parameters', () => {
    const status = 'PENDING';
    const startDate = '2025-01-20';
    const endDate = '2025-01-25';

    service.search(status, startDate, endDate).subscribe((data: VesselVisitNotificationDTO[]) => {
      expect(data).toEqual([mockNotificationList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/Search?status=${status}&startDate=${startDate}&endDate=${endDate}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockNotificationList[0]]);
  });

  it('getAll() should propagate HTTP errors', () => {
    service.getAll().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});

