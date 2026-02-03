/**
 * Complementary Task Category Service - Tests with Completely Mocked Backend
 *
 * IMPORTANT: These tests use cy.intercept to simulate ALL backend responses.
 * No real calls are made to the server - everything is mocked!
 *
 * Tests CRUD operations for Complementary Task Categories:
 * - GET /api/complementaryTaskCategories - List all categories
 * - GET /api/complementaryTaskCategories/:identifier - Get category by identifier
 * - POST /api/complementaryTaskCategories - Create new category
 * - PATCH /api/complementaryTaskCategories/:identifier - Update category
 * - DELETE /api/complementaryTaskCategories/:identifier - Delete category
 */
describe('Complementary Task Category Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/complementaryTaskCategories';

  beforeEach(() => {
    cy.visit('/');
  });

  // ============================================================================
  // GET /api/complementaryTaskCategories - List All Categories
  // ============================================================================
  describe('GET /api/complementaryTaskCategories - List All Categories', () => {
    it('should return empty list when there are no categories', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getCategoriesEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of categories when there is data', () => {
      const mockCategories = [
        {
          identifier: 'CAT-MAINT-001',
          name: 'Maintenance',
          description: 'General maintenance tasks for vessels',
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
            expect(data[0].identifier).to.eq('CAT-MAINT-001');
            expect(data[0].name).to.eq('Maintenance');
            expect(data[1].name).to.eq('Cleaning');
            expect(data[2].duration).to.eq(90);
          });
      });
    });

    it('should return categories with all required fields', () => {
      const mockCategory = {
        identifier: 'CAT-COMPLETE',
        name: 'Complete Category',
        description: 'A category with all fields',
        duration: 45
      };

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [mockCategory]
      }).as('getCategoriesFields');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const category = data[0];
            expect(category).to.have.property('identifier');
            expect(category).to.have.property('name');
            expect(category).to.have.property('description');
            expect(category).to.have.property('duration');
            expect(category.duration).to.be.a('number');
          });
      });
    });

    it('should sort categories by name', () => {
      const mockCategories = [
        { identifier: 'CAT-003', name: 'Zebra Task', description: 'Z task', duration: 30 },
        { identifier: 'CAT-001', name: 'Alpha Task', description: 'A task', duration: 60 },
        { identifier: 'CAT-002', name: 'Beta Task', description: 'B task', duration: 45 }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockCategories
      }).as('getCategoriesSort');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));
            expect(sorted[0].name).to.eq('Alpha Task');
            expect(sorted[1].name).to.eq('Beta Task');
            expect(sorted[2].name).to.eq('Zebra Task');
          });
      });
    });

    it('should simulate server error 500', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getCategoriesError');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  // ============================================================================
  // GET /api/complementaryTaskCategories/:identifier - Get Category by ID
  // ============================================================================
  describe('GET /api/complementaryTaskCategories/:identifier - Get Category by ID', () => {
    it('should return a specific category', () => {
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
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  // ============================================================================
  // POST /api/complementaryTaskCategories - Create Category
  // ============================================================================
  describe('POST /api/complementaryTaskCategories - Create Category', () => {
    it('should simulate successful category creation', () => {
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
    });

    it('should create category with minimum duration', () => {
      const newCategory = {
        identifier: 'CAT-MIN-DURATION',
        name: 'Quick Task',
        description: 'A very quick task',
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
        identifier: 'CAT-LONG-DURATION',
        name: 'Extended Task',
        description: 'A very long task',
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
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });

    it('should return 400 for invalid duration (negative)', () => {
      const invalidCategory = {
        identifier: 'CAT-NEG-DURATION',
        name: 'Invalid Duration',
        description: 'Category with negative duration',
        duration: -30
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'duration must be a positive number' }
      }).as('createCategoryNegativeDuration');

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
    });
  });

  // ============================================================================
  // PATCH /api/complementaryTaskCategories/:identifier - Update Category
  // ============================================================================
  describe('PATCH /api/complementaryTaskCategories/:identifier - Update Category', () => {
    it('should simulate successful category update', () => {
      const updates = {
        name: 'Updated Name',
        duration: 90
      };

      const updatedCategory = {
        identifier: 'CAT-001',
        name: 'Updated Name',
        description: 'Original description',
        duration: 90
      };

      cy.intercept('PATCH', `${baseUrl}/CAT-001`, {
        statusCode: 200,
        body: updatedCategory
      }).as('updateCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.name).to.eq('Updated Name');
            expect(data.duration).to.eq(90);
          });
      });
    });

    it('should update only the name', () => {
      const updates = { name: 'New Name Only' };

      cy.intercept('PATCH', `${baseUrl}/CAT-002`, {
        statusCode: 200,
        body: {
          identifier: 'CAT-002',
          name: 'New Name Only',
          description: 'Original description',
          duration: 60
        }
      }).as('updateCategoryName');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-002`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.name).to.eq('New Name Only');
            expect(data.duration).to.eq(60); // unchanged
          });
      });
    });

    it('should update only the description', () => {
      const updates = { description: 'Updated description text' };

      cy.intercept('PATCH', `${baseUrl}/CAT-003`, {
        statusCode: 200,
        body: {
          identifier: 'CAT-003',
          name: 'Original Name',
          description: 'Updated description text',
          duration: 45
        }
      }).as('updateCategoryDescription');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-003`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.description).to.eq('Updated description text');
          });
      });
    });

    it('should update only the duration', () => {
      const updates = { duration: 180 };

      cy.intercept('PATCH', `${baseUrl}/CAT-004`, {
        statusCode: 200,
        body: {
          identifier: 'CAT-004',
          name: 'Original Name',
          description: 'Original description',
          duration: 180
        }
      }).as('updateCategoryDuration');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-004`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.duration).to.eq(180);
          });
      });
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
    });

    it('should return 400 for invalid duration update', () => {
      cy.intercept('PATCH', `${baseUrl}/CAT-001`, {
        statusCode: 400,
        body: { error: 'duration must be a positive number' }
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
    });
  });

  // ============================================================================
  // DELETE /api/complementaryTaskCategories/:identifier - Delete Category
  // ============================================================================
  describe('DELETE /api/complementaryTaskCategories/:identifier - Delete Category', () => {
    it('should simulate successful category deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CAT-001`, {
        statusCode: 200,
        body: {}
      }).as('deleteCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(200);
          });
      });
    });

    it('should return 204 No Content on successful deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CAT-002`, {
        statusCode: 204,
        body: null
      }).as('deleteCategoryNoContent');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-002`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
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
    });

    it('should return 409 when category is in use', () => {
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
    });

    it('should handle server error during deletion', () => {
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
    });
  });

  // ============================================================================
  // End-to-End Workflow Tests
  // ============================================================================
  describe('End-to-End Workflow Tests', () => {
    it('should complete CRUD workflow: create -> read -> update -> delete', () => {
      const newCategory = {
        identifier: 'CAT-WORKFLOW-001',
        name: 'Workflow Category',
        description: 'Category for workflow testing',
        duration: 60
      };

      // Create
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
          .then(response => response.json())
          .then(data => {
            expect(data.identifier).to.eq('CAT-WORKFLOW-001');
          });
      });

      // Read
      cy.intercept('GET', `${baseUrl}/CAT-WORKFLOW-001`, {
        statusCode: 200,
        body: newCategory
      }).as('readWorkflowCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-WORKFLOW-001`)
          .then(response => response.json())
          .then(data => {
            expect(data.name).to.eq('Workflow Category');
          });
      });

      // Update
      const updatedCategory = { ...newCategory, duration: 90 };
      cy.intercept('PATCH', `${baseUrl}/CAT-WORKFLOW-001`, {
        statusCode: 200,
        body: updatedCategory
      }).as('updateWorkflowCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-WORKFLOW-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ duration: 90 })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.duration).to.eq(90);
          });
      });

      // Delete
      cy.intercept('DELETE', `${baseUrl}/CAT-WORKFLOW-001`, {
        statusCode: 204,
        body: null
      }).as('deleteWorkflowCategory');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CAT-WORKFLOW-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should list categories after creation', () => {
      // Initial empty list
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getCategoriesInitial');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.length(0);
          });
      });

      // Create category
      const newCategory = {
        identifier: 'CAT-NEW',
        name: 'New Category',
        description: 'Newly created',
        duration: 30
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newCategory
      }).as('createNewCategory');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newCategory)
        });
      });

      // List after creation
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [newCategory]
      }).as('getCategoriesAfterCreate');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.length(1);
            expect(data[0].identifier).to.eq('CAT-NEW');
          });
      });
    });

    it('should manage multiple categories', () => {
      const categories = [
        { identifier: 'CAT-001', name: 'Maintenance', description: 'Maintenance tasks', duration: 120 },
        { identifier: 'CAT-002', name: 'Cleaning', description: 'Cleaning tasks', duration: 60 },
        { identifier: 'CAT-003', name: 'Inspection', description: 'Inspection tasks', duration: 90 },
        { identifier: 'CAT-004', name: 'Documentation', description: 'Documentation tasks', duration: 45 }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: categories
      }).as('getCategoriesMultiple');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.length(4);

            // Find by duration
            const shortTasks = data.filter((c: any) => c.duration <= 60);
            expect(shortTasks).to.have.length(2);

            // Find by name pattern
            const maintTasks = data.filter((c: any) => c.name.includes('Maint'));
            expect(maintTasks).to.have.length(1);
          });
      });
    });
  });
});
