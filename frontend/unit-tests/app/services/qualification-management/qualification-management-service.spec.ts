/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { QualificationManagementService, Qualification } from '../../../../src/app/services/qualification-management.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('QualificationManagementService', () => {
  let service: QualificationManagementService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/qualification';

  const mockQualificationList: Qualification[] = [
    {
      id: '1',
      code: 'CRANE-OP',
      designation: 'Crane Operator',
      description: 'Certified crane operator qualification'
    },
    {
      id: '2',
      code: 'FORKLIFT-OP',
      designation: 'Forklift Operator',
      description: 'Certified forklift operator qualification'
    }
  ];

  const newQualification: Omit<Qualification, 'id' | 'createdAt' | 'updatedAt'> = {
    designation: 'Safety Officer',
    description: 'Port safety officer certification'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [QualificationManagementService]
    });
    service = TestBed.inject(QualificationManagementService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAllQualifications() should perform GET and return list of qualifications', () => {
    service.getAllQualifications().subscribe((data: Qualification[]) => {
      expect(data).toEqual(mockQualificationList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockQualificationList);
  });

  it('getQualificationById() should perform GET with ID and return qualification', () => {
    const qualificationId = '1';

    service.getQualificationById(qualificationId).subscribe((data: Qualification) => {
      expect(data).toEqual(mockQualificationList[0]);
      expect(data.id).toBe(qualificationId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${qualificationId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockQualificationList[0]);
  });

  it('getQualificationByCode() should perform GET with code and return qualification', () => {
    const code = 'CRANE-OP';

    service.getQualificationByCode(code).subscribe((data: Qualification) => {
      expect(data).toEqual(mockQualificationList[0]);
      expect(data.code).toBe(code);
    });

    const req = httpMock.expectOne(`${baseUrl}/${code}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockQualificationList[0]);
  });

  it('createQualification() should perform POST and return created qualification', () => {
    const createdQualification = { id: '3', code: 'SAFETY-OFF', ...newQualification };

    service.createQualification(newQualification).subscribe((response: Qualification) => {
      expect(response).toEqual(createdQualification);
      expect(response.designation).toBe(newQualification.designation);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newQualification);
    req.flush(createdQualification);
    
    // Handle the automatic refreshQualifications() call that happens after createQualification
    const refreshReq = httpMock.expectOne(baseUrl);
    expect(refreshReq.request.method).toBe('GET');
    refreshReq.flush(mockQualificationList);
  });

  it('updateQualification() should perform PUT and return updated qualification', () => {
    const code = 'CRANE-OP';
    const updateData = { description: 'Updated crane operator qualification' };
    const updatedQualification = { ...mockQualificationList[0], ...updateData };

    service.updateQualification(code, updateData).subscribe((response: Qualification) => {
      expect(response).toEqual(updatedQualification);
      expect(response.description).toBe('Updated crane operator qualification');
    });

    const req = httpMock.expectOne(`${baseUrl}/${code}`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedQualification);
    
    // Handle the automatic refreshQualifications() call that happens after updateQualification
    const refreshReq = httpMock.expectOne(baseUrl);
    expect(refreshReq.request.method).toBe('GET');
    refreshReq.flush(mockQualificationList);
  });

  it('getQualificationsByCategory() should perform GET with category', () => {
    const category = 'Operations';

    service.getQualificationsByCategory(category).subscribe((data: Qualification[]) => {
      expect(data).toEqual([mockQualificationList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/category/${category}`);
    expect(req.request.method).toBe('GET');
    req.flush([mockQualificationList[0]]);
  });

  it('getRequiredQualifications() should perform GET', () => {
    service.getRequiredQualifications().subscribe((data: Qualification[]) => {
      expect(data).toEqual(mockQualificationList);
    });

    const req = httpMock.expectOne(`${baseUrl}/required`);
    expect(req.request.method).toBe('GET');
    req.flush(mockQualificationList);
  });

  it('searchQualifications() should perform GET with query parameters', () => {
    const params = { code: 'CRANE', name: 'Operator' };

    service.searchQualifications(params).subscribe((data: Qualification[]) => {
      expect(data).toEqual([mockQualificationList[0]]);
    });

    const req = httpMock.expectOne(`${baseUrl}/search?code=${params.code}&name=${params.name}&`);
    expect(req.request.method).toBe('GET');
    req.flush([mockQualificationList[0]]);
  });

  it('getAllQualifications() should propagate HTTP errors', () => {
    service.getAllQualifications().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});

