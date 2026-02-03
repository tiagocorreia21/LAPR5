/// <reference types="jasmine" />
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Sar } from '../../../../src/app/components/sar/sar';
import { SarService, ShippingAgentRepresentativeDTO } from '../../../../src/app/services/sar/sar-service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

describe('Sar Component', () => {

  let component: Sar;
  let fixture: ComponentFixture<Sar>;
  let sarServiceSpy: jasmine.SpyObj<SarService>;
  let routerSpy: jasmine.SpyObj<Router>;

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

  beforeEach(async () => {

    const sarServiceSpyObj = jasmine.createSpyObj('SarService', [
      'getSarList',
      'getSarById',
      'getSarByEmail',
      'registerNewSar',
      'updateShippingAgentRepresentative',
      'updateShippingAgentRepresentativeByEmail'
    ]);

    const routerSpyObj = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [Sar],
      providers: [
        { provide: SarService, useValue: sarServiceSpyObj },
        { provide: Router, useValue: routerSpyObj }
      ]
    }).compileComponents();

    sarServiceSpy = TestBed.inject(SarService) as jasmine.SpyObj<SarService>;
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture = TestBed.createComponent(Sar);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {

    expect(component.currentView).toBe('none');
    expect(component.loading).toBe(false);
    expect(component.submitting).toBe(false);
    expect(component.shippingAgentRepresentatives).toEqual([]);
  });

  describe('showList', () => {

    it('should set currentView to list and load representatives', () => {

      sarServiceSpy.getSarList.and.returnValue(of(mockSarList));

      component.showList();

      expect(component.currentView).toBe('list');
      expect(sarServiceSpy.getSarList).toHaveBeenCalled();
      expect(component.shippingAgentRepresentatives).toEqual(mockSarList);
      expect(component.loading).toBe(false);
    });

    it('should handle error when loading representatives', () => {

      const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });
      sarServiceSpy.getSarList.and.returnValue(throwError(() => error));

      component.showList();

      expect(component.loading).toBe(false);
      expect(component.errorMessage).toBe('Error loading data.');
    });
  });

  describe('showRegister', () => {

    it('should set currentView to register and clear messages', () => {

      component.showRegister();

      expect(component.currentView).toBe('register');
      expect(component.successMessage).toBe('');
      expect(component.errorMessage).toBe('');
    });
  });

  describe('showUpdate', () => {

    it('should set currentView to update and reset update state', () => {

      component.showUpdate();

      expect(component.currentView).toBe('update');
      expect(component.updateStep).toBe(1);
      expect(component.updateSarEmail).toBe('');
    });
  });

  describe('loadSarForUpdate', () => {

    it('should load SAR by email successfully', () => {

      component.updateSarEmail = 'john@example.com';
      sarServiceSpy.getSarByEmail.and.returnValue(of(mockSar));

      component.loadSarForUpdate();

      expect(sarServiceSpy.getSarByEmail).toHaveBeenCalledWith('john@example.com');
      const { id, ...expectedUpdateSar } = mockSar;
      expect(component.updateSar).toEqual(expectedUpdateSar);
      expect(component.updateStep).toBe(2);
      expect(component.loading).toBe(false);
    });

    it('should show error when email is not provided', () => {

      component.updateSarEmail = '';

      component.loadSarForUpdate();

      expect(component.errorMessage).toBe('Please enter a valid email address.');
      expect(sarServiceSpy.getSarByEmail).not.toHaveBeenCalled();
    });

    it('should show error when email is invalid', () => {

      component.updateSarEmail = 'invalid-email';

      component.loadSarForUpdate();

      expect(component.errorMessage).toBe('Please enter a valid email address.');
      expect(sarServiceSpy.getSarByEmail).not.toHaveBeenCalled();
    });

    it('should handle 404 error when SAR not found', () => {

      component.updateSarEmail = 'notfound@example.com';
      const error = new HttpErrorResponse({ status: 404, statusText: 'Not Found' });
      sarServiceSpy.getSarByEmail.and.returnValue(throwError(() => error));

      component.loadSarForUpdate();

      expect(component.loading).toBe(false);
      expect(component.errorMessage).toContain('Representative with email notfound@example.com not found.');
    });
  });

  describe('submitUpdate', () => {

    it('should update SAR successfully', (done) => {

      component.updateSarEmail = 'john@example.com';
      const { id, ...updateSarWithoutId } = mockSar;
      component.updateSar = updateSarWithoutId;
      sarServiceSpy.updateShippingAgentRepresentativeByEmail.and.returnValue(of(mockSar));

      component.submitUpdate();

      expect(sarServiceSpy.updateShippingAgentRepresentativeByEmail).toHaveBeenCalledWith('john@example.com', jasmine.any(Object));
      expect(component.successMessage).toBe('Representative updated successfully!');
      expect(component.submitting).toBe(false);

      setTimeout(() => {
        expect(component.currentView).toBe('none');
        done();
      }, 2100);
    });

    it('should show error when update fails', () => {

      component.updateSarEmail = 'john@example.com';
      const error = new HttpErrorResponse({ error: { message: 'Update failed' }, status: 400 });
      sarServiceSpy.updateShippingAgentRepresentativeByEmail.and.returnValue(throwError(() => error));

      component.submitUpdate();

      expect(component.submitting).toBe(false);
      expect(component.errorMessage).toContain('Update failed');
    });

    it('should show error when email is invalid', () => {

      component.updateSarEmail = '';

      component.submitUpdate();

      expect(component.errorMessage).toBe('Invalid representative email.');
      expect(sarServiceSpy.updateShippingAgentRepresentativeByEmail).not.toHaveBeenCalled();
    });
  });

  describe('onSubmit', () => {

    it('should register new SAR successfully', (done) => {
      component.newSar = mockSar;
      sarServiceSpy.registerNewSar.and.returnValue(of(mockSar));

      component.onSubmit();

      expect(sarServiceSpy.registerNewSar).toHaveBeenCalledWith(mockSar);
      expect(component.successMessage).toBe('Representative registered successfully!');
      expect(component.submitting).toBe(false);

      setTimeout(() => {
        expect(component.currentView).toBe('none');
        done();
      }, 2100);
    });

    it('should handle registration error', () => {

      const error = new HttpErrorResponse({ error: 'Registration failed', status: 400 });
      sarServiceSpy.registerNewSar.and.returnValue(throwError(() => error));

      component.onSubmit();

      expect(component.submitting).toBe(false);
      expect(component.errorMessage).toContain('Registration failed');
    });
  });

  describe('backToMenu', () => {

    it('should reset component state', () => {

      component.currentView = 'list';
      component.shippingAgentRepresentatives = mockSarList;
      component.updateStep = 2;
      component.updateSarEmail = 'test@example.com';

      component.backToMenu();

      expect(component.currentView).toBe('none');
      expect(component.shippingAgentRepresentatives).toEqual([]);
      expect(component.updateSarEmail).toBe('');
    });
  });

  describe('resetForm', () => {

    it('should reset newSar form', () => {

      component.newSar = mockSar;

      component.resetForm();

      expect(component.newSar.name).toBe('');
      expect(component.newSar.email).toBe('');
      expect(component.successMessage).toBe('');
      expect(component.errorMessage).toBe('');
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
