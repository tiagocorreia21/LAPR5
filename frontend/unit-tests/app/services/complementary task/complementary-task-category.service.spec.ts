import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  ComplementaryTaskCategoryService,
  ComplementaryTaskCategory,
  CreateComplementaryTaskCategoryRequest,
  UpdateComplementaryTaskCategoryRequest
} from '../../../../src/app/services/complementary-task-category.service';
import { environment } from '../../../../src/environments/environment';

describe('ComplementaryTaskCategoryService', () => {
  let service: ComplementaryTaskCategoryService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/complementaryTaskCategories`;

  const mockCategory: ComplementaryTaskCategory = {
    identifier: 'CAT-001',
    name: 'Maintenance',
    description: 'Regular maintenance tasks',
    duration: 60
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ComplementaryTaskCategoryService]
    });
    service = TestBed.inject(ComplementaryTaskCategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAllCategories', () => {
    it('should return all categories', () => {
      const mockCategories: ComplementaryTaskCategory[] = [mockCategory];

      service.getAllCategories().subscribe(categories => {
        expect(categories).toEqual(mockCategories);
        expect(categories.length).toBe(1);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockCategories);
    });
  });

  describe('getCategoryByIdentifier', () => {
    it('should return a specific category', () => {
      service.getCategoryByIdentifier('CAT-001').subscribe(category => {
        expect(category).toEqual(mockCategory);
      });

      const req = httpMock.expectOne(`${apiUrl}/CAT-001`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCategory);
    });
  });

  describe('createCategory', () => {
    it('should create a new category', () => {
      const createRequest: CreateComplementaryTaskCategoryRequest = {
        identifier: 'CAT-002',
        name: 'Security',
        description: 'Security related tasks',
        duration: 30
      };

      service.createCategory(createRequest).subscribe(category => {
        expect(category.identifier).toBe('CAT-002');
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createRequest);
      req.flush({ ...createRequest });
    });
  });

  describe('updateCategory', () => {
    it('should update an existing category', () => {
      const updateRequest: UpdateComplementaryTaskCategoryRequest = {
        duration: 90
      };

      service.updateCategory('CAT-001', updateRequest).subscribe(category => {
        expect(category.duration).toBe(90);
      });

      const req = httpMock.expectOne(`${apiUrl}/CAT-001`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateRequest);
      req.flush({ ...mockCategory, duration: 90 });
    });
  });

  describe('deleteCategory', () => {
    it('should delete a category', () => {
      service.deleteCategory('CAT-001').subscribe(response => {
        expect(response).toBeUndefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/CAT-001`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('Error handling', () => {
    it('should handle 404 error when category not found', () => {
      service.getCategoryByIdentifier('INVALID').subscribe(
        () => fail('should have failed with 404 error'),
        (error) => {
          expect(error.status).toBe(404);
        }
      );

      const req = httpMock.expectOne(`${apiUrl}/INVALID`);
      req.flush('Category not found', { status: 404, statusText: 'Not Found' });
    });

    it('should handle validation errors', () => {
      const invalidRequest: CreateComplementaryTaskCategoryRequest = {
        identifier: '',
        name: '',
        description: '',
        duration: -1
      };

      service.createCategory(invalidRequest).subscribe(
        () => fail('should have failed with validation error'),
        (error) => {
          expect(error.status).toBe(400);
        }
      );

      const req = httpMock.expectOne(apiUrl);
      req.flush('Validation failed', { status: 400, statusText: 'Bad Request' });
    });
  });
});
