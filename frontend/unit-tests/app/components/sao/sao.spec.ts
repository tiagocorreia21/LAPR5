import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Sao } from '../../../../src/app/components';
import { SaoService } from '../../../../src/app/services/sao/sao-service';
import { ShippingAgentOrganizationDTO } from '../../../../src/app/models/shipping-agent-organization.model';
import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { of, throwError } from 'rxjs';

describe('Sao Component', () => {
  let component: Sao;
  let fixture: ComponentFixture<Sao>;
  let mockSaoService: jasmine.SpyObj<SaoService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockCdr: jasmine.SpyObj<ChangeDetectorRef>;

  const mockSaoData: ShippingAgentOrganizationDTO[] = [
    {
      id: 1,
      legalName: 'Test SAO 1',
      alternativeName: 'Test Alt 1',
      identifier: 'ID001',
      street: 'Test Street 1',
      postalCode: '1000-001',
      taxNumber: '123456789'
    },
    {
      id: 2,
      legalName: 'Test SAO 2',
      alternativeName: 'Test Alt 2',
      identifier: 'ID002',
      street: 'Test Street 2',
      postalCode: '2000-002',
      taxNumber: '987654321'
    }
  ];

  beforeEach(async () => {
    mockSaoService = jasmine.createSpyObj('SaoService', ['getSaoList', 'registerNewSao']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockCdr = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);

    await TestBed.configureTestingModule({
      imports: [Sao],
      providers: [
        { provide: SaoService, useValue: mockSaoService },
        { provide: Router, useValue: mockRouter },
        { provide: ChangeDetectorRef, useValue: mockCdr }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Sao);
    component = fixture.componentInstance;
    // Manually inject the mocked ChangeDetectorRef
    (component as any).cdr = mockCdr;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.currentView).toBe('none');
    expect(component.loading).toBe(false);
    expect(component.submitting).toBe(false);
    expect(component.successMessage).toBe('');
    expect(component.errorMessage).toBe('');
    expect(component.shippingAgentOrganizations).toEqual([]);
  });

  describe('goBack', () => {
    it('should navigate to port-authority', () => {
      component.goBack();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/port-authority']);
    });
  });

  describe('loadShippingAgentOrganizations', () => {
    it('should load SAO list successfully', fakeAsync(() => {
      mockSaoService.getSaoList.and.returnValue(of(mockSaoData));

      component.loadShippingAgentOrganizations();
      tick();

      expect(component.loading).toBe(false);
      expect(component.shippingAgentOrganizations).toEqual(mockSaoData);
      expect(component.errorMessage).toBe('');
      expect(mockCdr.detectChanges).toHaveBeenCalled();
    }));

    it('should handle error when loading SAO list', fakeAsync(() => {
      const error = new Error('Network error');
      mockSaoService.getSaoList.and.returnValue(throwError(() => error));

      component.loadShippingAgentOrganizations();
      tick();

      expect(component.loading).toBe(false);
      expect(component.errorMessage).toBe('Error loading data.');
      expect(mockCdr.detectChanges).toHaveBeenCalled();
    }));
  });

  describe('showList', () => {
    it('should set currentView to list and load data', () => {
      mockSaoService.getSaoList.and.returnValue(of(mockSaoData));
      spyOn(component, 'clearMessages');
      spyOn(component, 'loadShippingAgentOrganizations');

      component.showList();

      expect(component.currentView).toBe('list');
      expect(component.clearMessages).toHaveBeenCalled();
      expect(component.loadShippingAgentOrganizations).toHaveBeenCalled();
    });
  });

  describe('showRegister', () => {
    it('should set currentView to register and clear messages', () => {
      spyOn(component, 'clearMessages');

      component.showRegister();

      expect(component.currentView).toBe('register');
      expect(component.clearMessages).toHaveBeenCalled();
    });
  });

  describe('backToMenu', () => {
    it('should reset view to none and clear data', () => {
      component.shippingAgentOrganizations = mockSaoData;
      component.currentView = 'list';
      spyOn(component, 'clearMessages');

      component.backToMenu();

      expect(component.currentView).toBe('none');
      expect(component.shippingAgentOrganizations).toEqual([]);
      expect(component.clearMessages).toHaveBeenCalled();
    });
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.newSao = mockSaoData[0];
    });

    it('should register new SAO successfully', fakeAsync(() => {
      mockSaoService.registerNewSao.and.returnValue(of(mockSaoData[0]));
      spyOn(component, 'resetForm');
      spyOn(component, 'backToMenu');

      component.onSubmit();
      tick();

      expect(component.submitting).toBe(false);
      expect(component.successMessage).toBe('Organization registered successfully!');
      expect(mockCdr.detectChanges).toHaveBeenCalled();

      tick(2000);
      expect(component.resetForm).toHaveBeenCalled();
      expect(component.backToMenu).toHaveBeenCalled();
    }));

    it('should handle error when registering SAO', fakeAsync(() => {
      const error = new Error('Registration failed');
      mockSaoService.registerNewSao.and.returnValue(throwError(() => error));

      component.onSubmit();
      tick();

      expect(component.submitting).toBe(false);
      expect(component.errorMessage).toBe('Error registering organization. Please try again.');
      expect(mockCdr.detectChanges).toHaveBeenCalled();
    }));
  });

  describe('resetForm', () => {
    it('should reset newSao object', () => {
      component.newSao = mockSaoData[0];
      spyOn(component, 'clearMessages');

      component.resetForm();

      expect(component.newSao).toEqual({
        legalName: '',
        alternativeName: '',
        identifier: '',
        street: '',
        postalCode: '',
        taxNumber: ''
      });
      expect(component.clearMessages).toHaveBeenCalled();
    });

    it('should reset form when form object is provided', () => {
      const mockForm = { resetForm: jasmine.createSpy('resetForm') };
      component.newSao = mockSaoData[0];

      component.resetForm(mockForm);

      expect(mockForm.resetForm).toHaveBeenCalled();
    });
  });

  describe('clearMessages', () => {
    it('should clear success and error messages', () => {
      component.successMessage = 'Success!';
      component.errorMessage = 'Error!';

      component.clearMessages();

      expect(component.successMessage).toBe('');
      expect(component.errorMessage).toBe('');
    });
  });
});
