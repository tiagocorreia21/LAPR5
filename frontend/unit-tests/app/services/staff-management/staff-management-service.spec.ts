/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StaffManagementService, Staff } from '../../../../src/app/services/staff-management.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('StaffManagementService', () => {
  let service: StaffManagementService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/staff';

  const mockStaffList: Staff[] = [
    {
      mecanographicNumber: 'EMP001',
      name: 'John Doe',
      email: 'john.doe@port.com',
      phone: '+351912345678',
      shortName: 'JDOE',
      status: 'AVAILABLE',
      qualifications: ['CRANE', 'FORKLIFT']
    },
    {
      mecanographicNumber: 'EMP002',
      name: 'Jane Smith',
      email: 'jane.smith@port.com',
      phone: '+351987654321',
      shortName: 'JSMITH',
      status: 'UNAVAILABLE',
      qualifications: ['CRANE']
    }
  ];

  const newStaff: Omit<Staff, 'id' | 'createdAt' | 'updatedAt'> = {
    name: 'Bob Johnson',
    email: 'bob.johnson@port.com',
    phone: '+351911222333',
    shortName: 'BJOHNSON',
    status: 'AVAILABLE',
    qualifications: []
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StaffManagementService]
    });
    service = TestBed.inject(StaffManagementService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllStaff() should perform GET and return list of staff', () => {
    service.getAllStaff().subscribe((data: Staff[]) => {
      expect(data).toEqual(mockStaffList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockStaffList);
  });

  it('getStaffById() should perform GET with ID and return staff', () => {
    const staffId = 'EMP001';

    service.getStaffById(staffId).subscribe((data: Staff) => {
      expect(data).toEqual(mockStaffList[0]);
      expect(data.mecanographicNumber).toBe(staffId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${staffId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockStaffList[0]);
  });

  it('getStaffByMecanographicNumber() should perform GET with mecanographic number', () => {
    const mecanographicNumber = 'EMP001';

    service.getStaffByMecanographicNumber(mecanographicNumber).subscribe((data: Staff) => {
      expect(data).toEqual(mockStaffList[0]);
      expect(data.mecanographicNumber).toBe(mecanographicNumber);
    });

    const req = httpMock.expectOne(`${baseUrl}/${mecanographicNumber}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockStaffList[0]);
  });

  it('createStaff() should perform POST and return created staff', () => {
    const createdStaff = { mecanographicNumber: 'EMP003', ...newStaff };

    service.createStaff(newStaff).subscribe((response: Staff) => {
      expect(response).toEqual(createdStaff);
      expect(response.name).toBe(newStaff.name);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newStaff);
    req.flush(createdStaff);
  });

  it('updateStaff() should perform PUT and return updated staff', () => {
    const mecanographicNumber = 'EMP001';
    const updateData = { name: 'Updated John Doe' };
    const updatedStaff = { ...mockStaffList[0], ...updateData };

    service.updateStaff(mecanographicNumber, updateData).subscribe((response: Staff) => {
      expect(response).toEqual(updatedStaff);
      expect(response.name).toBe('Updated John Doe');
    });

    const req = httpMock.expectOne(`${baseUrl}/${mecanographicNumber}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedStaff);
  });

  it('deleteStaff() should perform DELETE', () => {
    const mecanographicNumber = 'EMP001';

    service.deleteStaff(mecanographicNumber).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${mecanographicNumber}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('getStaffByDepartment() should perform GET with department', () => {
    const department = 'Operations';

    service.getStaffByDepartment(department).subscribe((data: Staff[]) => {
      expect(data).toEqual([mockStaffList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/department/${department}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockStaffList[0]]);
  });

  it('getStaffByPosition() should perform GET with position', () => {
    const position = 'Operator';

    service.getStaffByPosition(position).subscribe((data: Staff[]) => {
      expect(data).toEqual([mockStaffList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/position/${position}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockStaffList[0]]);
  });

  it('searchStaff() should perform GET with query parameters', () => {
    const params = { name: 'John', status: 'AVAILABLE' };

    service.searchStaff(params).subscribe((data: Staff[]) => {
      expect(data).toEqual([mockStaffList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/search?name=${params.name}&status=${params.status}&`);
    expect(req.request.method).toBe('GET');
    req.flush([mockStaffList[0]]);
  });

  it('toggleStaffStatus() should update staff status', () => {
    const mecanographicNumber = 'EMP001';
    const newStatus = 'UNAVAILABLE';
    const updatedStaff = { ...mockStaffList[0], status: newStatus };

    service.toggleStaffStatus(mecanographicNumber, newStatus).subscribe((response: Staff) => {
      expect(response.status).toBe(newStatus);
    });

    const req = httpMock.expectOne(`${baseUrl}/${mecanographicNumber}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedStaff);
  });

  it('removeQualification() should perform DELETE to remove qualification', () => {
    const mecanographicNumber = 'EMP001';
    const qualificationCode = 'CRANE';

    service.removeQualification(mecanographicNumber, qualificationCode).subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/${mecanographicNumber}/qualifications/${qualificationCode}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('getAllStaff() should propagate HTTP errors', () => {
    service.getAllStaff().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});

