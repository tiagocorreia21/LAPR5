import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SarService, ShippingAgentRepresentativeDTO } from '../../../../src/app/services/sar/sar-service';
import { HttpErrorResponse } from '@angular/common/http';

describe('SarService', () => {

  let service: SarService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/ShippingAgentRepresentative';

  const mockSarList: ShippingAgentRepresentativeDTO[] = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      phoneNumber: '123456789',
      citizenId: 'CIT123',
      shippingAgentOrganizationId: 10
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      phoneNumber: '987654321',
      citizenId: 'CIT456',
      shippingAgentOrganizationId: 20
    }
  ];

  const mockSar: ShippingAgentRepresentativeDTO = {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    phoneNumber: '123456789',
    citizenId: 'CIT123',
    shippingAgentOrganizationId: 10
  };

  const newSar: ShippingAgentRepresentativeDTO = {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob@example.com',
    phoneNumber: '555555555',
    citizenId: 'CIT789',
    shippingAgentOrganizationId: 30
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SarService]
    });

    service = TestBed.inject(SarService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getSarList() should perform GET and return list of representatives', () => {

    service.getSarList().subscribe((data: ShippingAgentRepresentativeDTO[]) => {
      expect(data).toEqual(mockSarList);
      expect(data.length).toBe(2);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockSarList);
  });

  it('registerNewSar() should perform POST and return created representative', () => {

    service.registerNewSar(newSar).subscribe((response: ShippingAgentRepresentativeDTO) => {
      expect(response).toEqual(newSar);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newSar);
    req.flush(newSar);
  });

  it('getSarById() should perform GET with ID and return representative', () => {

    const sarId = 1;

    service.getSarById(sarId).subscribe((data: ShippingAgentRepresentativeDTO) => {
      expect(data).toEqual(mockSar);
      expect(data.id).toBe(sarId);
    });

    const req = httpMock.expectOne(`${baseUrl}/${sarId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockSar);
  });

  it('getSarById() should handle 404 error', () => {

    const sarId = 999;

    service.getSarById(sarId).subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(404);
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/${sarId}`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });
  });

  it('updateShippingAgentRepresentative() should perform PUT and return updated representative', () => {

    const sarId = 1;
    const updatedSar = { ...mockSar, name: 'John Updated' };

    service.updateShippingAgentRepresentative(sarId, updatedSar).subscribe((response: ShippingAgentRepresentativeDTO) => {
      expect(response).toEqual(updatedSar);
      expect(response.name).toBe('John Updated');
    });

    const req = httpMock.expectOne(`${baseUrl}/update/${sarId}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedSar);
    req.flush(updatedSar);
  });

  it('updateShippingAgentRepresentative() should handle validation errors', () => {

    const sarId = 1;

    service.updateShippingAgentRepresentative(sarId, mockSar).subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(400);
      }
    });

    const req = httpMock.expectOne(`${baseUrl}/update/${sarId}`);
    req.flush({ message: 'Validation error' }, { status: 400, statusText: 'Bad Request' });
  });

  it('getSarList() should propagate HTTP errors', () => {

    service.getSarList().subscribe({
      next: () => fail('expected an error'),
      error: (err: HttpErrorResponse) => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});
