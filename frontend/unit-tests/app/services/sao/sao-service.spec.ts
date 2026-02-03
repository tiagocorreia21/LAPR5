/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SaoService } from '../../../../src/app/services/sao/sao-service';
import { ShippingAgentOrganizationDTO } from '../../../../src/app/models/shipping-agent-organization.model';

describe('SaoService', () => {
  let service: SaoService;
  let httpMock: HttpTestingController;
  const baseUrl = '/api/ShippingAgentOrganization';

  const mockList: ShippingAgentOrganizationDTO[] = [
    {
      id: 1,
      legalName: 'Agent A',
      alternativeName: 'A Alt',
      identifier: 'ID-A',
      street: 'Street A',
      postalCode: '1000-001',
      taxNumber: 'TAX-A'
    },
    {
      id: 2,
      legalName: 'Agent B',
      identifier: 'ID-B',
      street: 'Street B',
      postalCode: '2000-002',
      taxNumber: 'TAX-B'
    }
  ];

  const newSao: ShippingAgentOrganizationDTO = {
    id: 3,
    legalName: 'Agent C',
    identifier: 'ID-C',
    street: 'Street C',
    postalCode: '3000-003',
    taxNumber: 'TAX-C'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SaoService]
    });
    service = TestBed.inject(SaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getSaoList() should perform GET on baseUrl and return list', () => {
    service.getSaoList().subscribe(data => {
      expect(data).toEqual(mockList);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockList);
  });

  it('registerNewSao() should perform POST on baseUrl with payload and return created item', () => {
    service.registerNewSao(newSao).subscribe(response => {
      expect(response).toEqual(newSao);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newSao);
    req.flush(newSao);
  });

  it('getSaoList() should propagate HTTP errors', () => {
    service.getSaoList().subscribe({
      next: () => fail('expected an error'),
      error: err => {
        expect(err.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(baseUrl);
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Server Error' });
  });
});
