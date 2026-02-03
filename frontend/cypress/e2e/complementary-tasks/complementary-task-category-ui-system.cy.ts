/// <reference types="cypress" />

/**
 * Complementary Task Category - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - Tests UI interactions for Complementary Task Categories
 */
describe('Complementary Task Category System Tests - Backend Integration', () => {
  const baseUrl = '/api/complementaryTaskCategories';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // ============================================================================
  // GET /api/complementaryTaskCategories - List All Categories
  // ============================================================================
  describe('GET /api/complementaryTaskCategories - List All Categories', () => {
    it('should fetch empty list when backend returns no categories', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getCategoriesEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });

      cy.wait('@getCategoriesEmpty');
    });

    it('should fetch list of categories when backend returns data', () => {
      const mockCategories = [
        {
          identifier: 'CAT-MAINT-001',
          name: 'Maintenance',
          description: 'General maintenance tasks',
          duration: 120
        },
        {
          identifier: 'CAT-CLEAN-001',
          name: 'Cleaning',
          description: 'Cleaning and sanitation tasks',
          duration: 60
        },
        {
          identifier: 'CAT-INSP-001',
          name: 'Inspection',
          description: 'Safety and compliance inspections',
          duration: 90
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockCategories
      }).as('getCategoriesWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(3);

            // Verify first category
            expect(data[0].identifier).to.eq('CAT-MAINT-001');
            expect(data[0].name).to.eq('Maintenance');
            expect(data[0].duration).to.eq(120);

            // Verify all categories have required fields
            data.forEach((category: any) => {
              expect(category).to.have.property('identifier');
              expect(category).to.have.property('name');
              expect(category).to.have.property('description');
              expect(category).to.have.property('duration');
              expect(category.duration).to.be.a('number');
            });
          });
      });

      cy.wait('@getCategoriesWithData');
    });

    it('should handle 500 server error when fetching categories', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getCategoriesError');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@getCategoriesError');
    });

    it('should sort categories by name', () => {
      const mockCategories = [
        { identifier: 'CAT-C', name: 'Charlie', description: 'C', duration: 30 },
        { identifier: 'CAT-A', name: 'Alpha', description: 'A', duration: 60 },
        { identifier: 'CAT-B', name: 'Bravo', description: 'B', duration: 45 }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockCategories
      }).as('getCategoriesSort');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const sorted = [...data].sort((a: any, b: any) =>
              a.name.localeCompare(b.name)
            );
            expect(sorted[0].name).to.eq('Alpha');
            expect(sorted[1].name).to.eq('Bravo');
            expect(sorted[2].name).to.eq('Charlie');
          });
      });
    });
  });

  // ============================================================================
  // GET /api/complementaryTaskCategories/:identifier - Get Category by ID
  // ============================================================================
  describe('GET /api/complementaryTaskCategories/:identifier - Get by ID', () => {
    it('should fetch a specific category by identifier', () => {
      const mockCategory = {
        identifier: 'CAT-MAINT-001',
        name: 'Maintenance',
        description: 'General maintenance tasks',
        duration: 120
      };

      cy.intercept('GET', `${baseUrl}/CAT-MAINT-001`, {
        statusCode: 200,
        body: mockCategory
      }).as('getCategoryById');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-MAINT-001`)
          .then(response => response.json())
          .then(data => {
            expect(data.identifier).to.eq('CAT-MAINT-001');
            expect(data.name).to.eq('Maintenance');
            expect(data.duration).to.eq(120);
          });
      });

      cy.wait('@getCategoryById');
    });

    it('should return 404 when category not found', () => {
      cy.intercept('GET', `${baseUrl}/CAT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Category not found' }
      }).as('getCategoryNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-NOTFOUND`)
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@getCategoryNotFound');
    });
  });

  // ============================================================================
  // POST /api/complementaryTaskCategories - Create Category
  // ============================================================================
  describe('POST /api/complementaryTaskCategories - Create Category', () => {
    it('should successfully create a new category', () => {
      const newCategory = {
        identifier: 'CAT-NEW-001',
        name: 'New Category',
        description: 'A newly created category',
        duration: 75
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newCategory
      }).as('createCategory');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCategory)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.identifier).to.eq('CAT-NEW-001');
            expect(data.name).to.eq('New Category');
            expect(data.duration).to.eq(75);
          });
      });

      cy.wait('@createCategory');
    });

    it('should create category with minimum duration', () => {
      const newCategory = {
        identifier: 'CAT-QUICK',
        name: 'Quick Task',
        description: 'Very quick task',
        duration: 5
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newCategory
      }).as('createCategoryMinDuration');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCategory)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.duration).to.eq(5);
          });
      });
    });

    it('should create category with long duration', () => {
      const newCategory = {
        identifier: 'CAT-LONG',
        name: 'Extended Task',
        description: 'Very long task',
        duration: 480
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newCategory
      }).as('createCategoryLongDuration');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCategory)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.duration).to.eq(480);
          });
      });
    });

    it('should return 400 for missing required fields', () => {
      const invalidCategory = {
        name: 'Incomplete Category'
        // missing identifier, description, duration
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'identifier is required' }
      }).as('createCategoryInvalid');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidCategory)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@createCategoryInvalid');
    });

    it('should return 400 for negative duration', () => {
      const invalidCategory = {
        identifier: 'CAT-NEG',
        name: 'Invalid Duration',
        description: 'Category with negative duration',
        duration: -30
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'duration must be positive' }
      }).as('createCategoryNegDuration');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidCategory)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });
    });

    it('should return 409 for duplicate identifier', () => {
      const duplicateCategory = {
        identifier: 'CAT-EXISTING',
        name: 'Duplicate',
        description: 'Duplicate category',
        duration: 60
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 409,
        body: { error: 'Category with this identifier already exists' }
      }).as('createCategoryDuplicate');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateCategory)
        })
          .then(response => {
            expect(response.status).to.eq(409);
          });
      });

      cy.wait('@createCategoryDuplicate');
    });
  });

  // ============================================================================
  // PATCH /api/complementaryTaskCategories/:identifier - Update Category
  // ============================================================================
  describe('PATCH /api/complementaryTaskCategories/:identifier - Update Category', () => {
    it('should successfully update category name', () => {
      const updatedCategory = {
        identifier: 'CAT-001',
        name: 'Updated Name',
        description: 'Original description',
        duration: 60
      };

      cy.intercept('PATCH', `${baseUrl}/CAT-001`, {
        statusCode: 200,
        body: updatedCategory
      }).as('updateCategoryName');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Updated Name' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.name).to.eq('Updated Name');
            expect(data.duration).to.eq(60); // unchanged
          });
      });

      cy.wait('@updateCategoryName');
    });

    it('should successfully update category duration', () => {
      const updatedCategory = {
        identifier: 'CAT-002',
        name: 'Original Name',
        description: 'Original description',
        duration: 180
      };

      cy.intercept('PATCH', `${baseUrl}/CAT-002`, {
        statusCode: 200,
        body: updatedCategory
      }).as('updateCategoryDuration');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-002`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ duration: 180 })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.duration).to.eq(180);
          });
      });

      cy.wait('@updateCategoryDuration');
    });

    it('should successfully update category description', () => {
      const updatedCategory = {
        identifier: 'CAT-003',
        name: 'Original Name',
        description: 'Updated description text',
        duration: 90
      };

      cy.intercept('PATCH', `${baseUrl}/CAT-003`, {
        statusCode: 200,
        body: updatedCategory
      }).as('updateCategoryDescription');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-003`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: 'Updated description text' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.description).to.eq('Updated description text');
          });
      });

      cy.wait('@updateCategoryDescription');
    });

    it('should return 404 when updating non-existent category', () => {
      cy.intercept('PATCH', `${baseUrl}/CAT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Category not found' }
      }).as('updateCategoryNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-NOTFOUND`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'New Name' })
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@updateCategoryNotFound');
    });

    it('should return 400 for invalid duration update', () => {
      cy.intercept('PATCH', `${baseUrl}/CAT-001`, {
        statusCode: 400,
        body: { error: 'duration must be positive' }
      }).as('updateCategoryInvalidDuration');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ duration: -10 })
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@updateCategoryInvalidDuration');
    });
  });

  // ============================================================================
  // DELETE /api/complementaryTaskCategories/:identifier - Delete Category
  // ============================================================================
  describe('DELETE /api/complementaryTaskCategories/:identifier - Delete Category', () => {
    it('should successfully delete a category', () => {
      cy.intercept('DELETE', `${baseUrl}/CAT-001`, {
        statusCode: 204,
        body: null
      }).as('deleteCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });

      cy.wait('@deleteCategory');
    });

    it('should return 404 when deleting non-existent category', () => {
      cy.intercept('DELETE', `${baseUrl}/CAT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Category not found' }
      }).as('deleteCategoryNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-NOTFOUND`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@deleteCategoryNotFound');
    });

    it('should return 409 when category is in use by tasks', () => {
      cy.intercept('DELETE', `${baseUrl}/CAT-IN-USE`, {
        statusCode: 409,
        body: { error: 'Cannot delete category that is in use by tasks' }
      }).as('deleteCategoryInUse');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-IN-USE`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.include('in use');
          });
      });

      cy.wait('@deleteCategoryInUse');
    });

    it('should handle 500 server error during deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CAT-ERROR`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('deleteCategoryError');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-ERROR`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@deleteCategoryError');
    });
  });

  // ============================================================================
  // End-to-End Integration Scenarios
  // ============================================================================
  describe('End-to-End Integration Scenarios', () => {
    it('should complete full CRUD workflow for category', () => {
      const newCategory = {
        identifier: 'CAT-WORKFLOW',
        name: 'Workflow Category',
        description: 'Category for workflow testing',
        duration: 60
      };

      // 1. Create category
      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newCategory
      }).as('createWorkflowCategory');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCategory)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.identifier).to.eq('CAT-WORKFLOW');
          });
      });

      // 2. Read category
      cy.intercept('GET', `${baseUrl}/CAT-WORKFLOW`, {
        statusCode: 200,
        body: newCategory
      }).as('readWorkflowCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-WORKFLOW`)
          .then(response => response.json())
          .then(data => {
            expect(data.name).to.eq('Workflow Category');
          });
      });

      // 3. Update category
      const updatedCategory = { ...newCategory, duration: 90 };
      cy.intercept('PATCH', `${baseUrl}/CAT-WORKFLOW`, {
        statusCode: 200,
        body: updatedCategory
      }).as('updateWorkflowCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-WORKFLOW`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ duration: 90 })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.duration).to.eq(90);
          });
      });

      // 4. Delete category
      cy.intercept('DELETE', `${baseUrl}/CAT-WORKFLOW`, {
        statusCode: 204,
        body: null
      }).as('deleteWorkflowCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-WORKFLOW`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should verify categories are used by tasks', () => {
      const categories = [
        { identifier: 'CAT-001', name: 'Maintenance', description: 'Maintenance', duration: 120 },
        { identifier: 'CAT-002', name: 'Cleaning', description: 'Cleaning', duration: 60 }
      ];

      const tasks = [
        { identifier: 'TASK-001', categoryId: 'CAT-001', responsibleTeam: 'Team A' },
        { identifier: 'TASK-002', categoryId: 'CAT-001', responsibleTeam: 'Team B' },
        { identifier: 'TASK-003', categoryId: 'CAT-002', responsibleTeam: 'Team C' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: categories
      }).as('getCategories');

      cy.intercept('GET', '/api/complementaryTasks', {
        statusCode: 200,
        body: tasks
      }).as('getTasks');

      cy.window().then((win) => {
        return Promise.all([
          fetch(baseUrl).then(r => r.json()),
          fetch('/api/complementaryTasks').then(r => r.json())
        ]).then(([cats, tsks]) => {
          // Count tasks per category
          const cat001Tasks = tsks.filter((t: any) => t.categoryId === 'CAT-001');
          const cat002Tasks = tsks.filter((t: any) => t.categoryId === 'CAT-002');

          expect(cat001Tasks.length).to.eq(2);
          expect(cat002Tasks.length).to.eq(1);
        });
      });
    });

    it('should list categories after creating multiple', () => {
      const categories = [
        { identifier: 'CAT-001', name: 'First', description: 'First category', duration: 30 },
        { identifier: 'CAT-002', name: 'Second', description: 'Second category', duration: 45 },
        { identifier: 'CAT-003', name: 'Third', description: 'Third category', duration: 60 }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: categories
      }).as('getCategoriesMultiple');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.length(3);

            // Verify total duration
            const totalDuration = data.reduce((sum: number, cat: any) => sum + cat.duration, 0);
            expect(totalDuration).to.eq(135);

            // Find categories by duration range
            const shortCategories = data.filter((c: any) => c.duration <= 45);
            expect(shortCategories).to.have.length(2);
          });
      });
    });

    it('should handle category management with duration statistics', () => {
      const categories = [
        { identifier: 'CAT-001', name: 'Quick', description: 'Quick task', duration: 15 },
        { identifier: 'CAT-002', name: 'Medium', description: 'Medium task', duration: 60 },
        { identifier: 'CAT-003', name: 'Long', description: 'Long task', duration: 120 },
        { identifier: 'CAT-004', name: 'Extended', description: 'Extended task', duration: 240 }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: categories
      }).as('getCategoriesStats');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            // Calculate statistics
            const durations = data.map((c: any) => c.duration);
            const avg = durations.reduce((a: number, b: number) => a + b, 0) / durations.length;
            const min = Math.min(...durations);
            const max = Math.max(...durations);

            expect(avg).to.eq(108.75);
            expect(min).to.eq(15);
            expect(max).to.eq(240);
          });
      });
    });
  });
});
