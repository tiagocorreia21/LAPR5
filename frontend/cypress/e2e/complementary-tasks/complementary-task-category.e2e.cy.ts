/// <reference types="cypress" />

/**
 * Complementary Task Category - E2E Tests (Real Backend Integration)
 *
 * These tests interact with the REAL backend without mocking.
 * Prerequisites:
 * - Backend server must be running
 * - Database must be accessible
 */
describe('Complementary Task Category - E2E Tests (Real Backend)', () => {
  const baseUrl = '/api/complementaryTaskCategories';

  // Test data with unique identifiers
  const testCategoryId = `CAT-E2E-${Date.now()}`;
  const testCategory = {
    identifier: testCategoryId,
    name: 'E2E Test Category',
    description: 'Category created for E2E testing',
    duration: 60
  };

  after(() => {
    // Cleanup: Delete test category
    cy.request({
      method: 'DELETE',
      url: `${baseUrl}/${testCategoryId}`,
      failOnStatusCode: false
    });
  });

  // ============================================================================
  // GET /api/complementaryTaskCategories - List All Categories
  // ============================================================================
  describe('GET /api/complementaryTaskCategories - List All Categories', () => {
    it('should return an array of categories from real backend', () => {
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.be.an('array');
      });
    });

    it('should return categories with correct structure', () => {
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        expect(response.status).to.eq(200);
        if (response.body.length > 0) {
          const category = response.body[0];
          expect(category).to.have.property('identifier');
          expect(category).to.have.property('name');
          expect(category).to.have.property('description');
          expect(category).to.have.property('duration');
          expect(category.duration).to.be.a('number');
        }
      });
    });
  });

  // ============================================================================
  // POST /api/complementaryTaskCategories - Create Category
  // ============================================================================
  describe('POST /api/complementaryTaskCategories - Create Category', () => {
    it('should create a new category successfully', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: testCategory
      }).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body).to.have.property('identifier', testCategoryId);
        expect(response.body).to.have.property('name', 'E2E Test Category');
        expect(response.body).to.have.property('duration', 60);
      });
    });

    it('should fail when creating category with duplicate identifier', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: testCategory,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 409, 500]);
      });
    });

    it('should fail when creating category with missing required fields', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: 'CAT-INCOMPLETE'
          // Missing name, description, duration
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });

    it('should fail when creating category with negative duration', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: 'CAT-NEG-DURATION',
          name: 'Negative Duration',
          description: 'Test',
          duration: -30
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });
  });

  // ============================================================================
  // GET /api/complementaryTaskCategories/:identifier - Get Category by ID
  // ============================================================================
  describe('GET /api/complementaryTaskCategories/:identifier - Get Category by ID', () => {
    it('should return the created category', () => {
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${testCategoryId}`
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('identifier', testCategoryId);
        expect(response.body).to.have.property('name', 'E2E Test Category');
        expect(response.body).to.have.property('duration', 60);
      });
    });

    it('should return 404 for non-existent category', () => {
      cy.request({
        method: 'GET',
        url: `${baseUrl}/CAT-DOES-NOT-EXIST-12345`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });
  });

  // ============================================================================
  // PATCH /api/complementaryTaskCategories/:identifier - Update Category
  // ============================================================================
  describe('PATCH /api/complementaryTaskCategories/:identifier - Update Category', () => {
    it('should update category name', () => {
      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/${testCategoryId}`,
        body: {
          name: 'Updated E2E Category'
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('name', 'Updated E2E Category');
      });
    });

    it('should update category duration', () => {
      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/${testCategoryId}`,
        body: {
          duration: 90
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('duration', 90);
      });
    });

    it('should update category description', () => {
      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/${testCategoryId}`,
        body: {
          description: 'Updated description for E2E testing'
        }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('description', 'Updated description for E2E testing');
      });
    });

    it('should fail when updating non-existent category', () => {
      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/CAT-DOES-NOT-EXIST-12345`,
        body: {
          name: 'New Name'
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should fail when updating with negative duration', () => {
      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/${testCategoryId}`,
        body: {
          duration: -10
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });
  });

  // ============================================================================
  // DELETE /api/complementaryTaskCategories/:identifier - Delete Category
  // ============================================================================
  describe('DELETE /api/complementaryTaskCategories/:identifier - Delete Category', () => {
    const deleteCategoryId = `CAT-DELETE-${Date.now()}`;

    before(() => {
      // Create a category to delete
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: deleteCategoryId,
          name: 'Category to Delete',
          description: 'This category will be deleted',
          duration: 30
        },
        failOnStatusCode: false
      });
    });

    it('should delete an existing category', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${deleteCategoryId}`
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 204]);
      });
    });

    it('should return 404 when deleting already deleted category', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${deleteCategoryId}`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should return 404 when deleting non-existent category', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/CAT-DOES-NOT-EXIST-12345`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });
  });

  // ============================================================================
  // E2E Workflow Tests
  // ============================================================================
  describe('E2E Workflow Tests', () => {
    const workflowCategoryId = `CAT-WORKFLOW-${Date.now()}`;

    it('should complete full CRUD lifecycle', () => {
      // 1. CREATE
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: workflowCategoryId,
          name: 'Workflow Category',
          description: 'Category for workflow testing',
          duration: 45
        }
      }).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body.identifier).to.eq(workflowCategoryId);
      });

      // 2. READ
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${workflowCategoryId}`
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.duration).to.eq(45);
      });

      // 3. UPDATE
      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/${workflowCategoryId}`,
        body: { duration: 120 }
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.duration).to.eq(120);
      });

      // 4. VERIFY UPDATE
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${workflowCategoryId}`
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.duration).to.eq(120);
      });

      // 5. DELETE
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${workflowCategoryId}`
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 204]);
      });

      // 6. VERIFY DELETE
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${workflowCategoryId}`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should create multiple categories and list all', () => {
      const cat1Id = `CAT-MULTI-1-${Date.now()}`;
      const cat2Id = `CAT-MULTI-2-${Date.now()}`;

      // Create two categories
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: cat1Id,
          name: 'Multi Category 1',
          description: 'First category',
          duration: 30
        }
      });

      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: cat2Id,
          name: 'Multi Category 2',
          description: 'Second category',
          duration: 60
        }
      });

      // Get all and verify
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        const createdCategories = response.body.filter(
          (c: any) => c.identifier === cat1Id || c.identifier === cat2Id
        );
        expect(createdCategories.length).to.eq(2);
      });

      // Cleanup
      cy.request({ method: 'DELETE', url: `${baseUrl}/${cat1Id}`, failOnStatusCode: false });
      cy.request({ method: 'DELETE', url: `${baseUrl}/${cat2Id}`, failOnStatusCode: false });
    });

    it('should verify duration statistics across categories', () => {
      const statsCatIds: string[] = [];

      // Create categories with different durations
      const durations = [15, 30, 60, 120];

      durations.forEach((duration, index) => {
        const catId = `CAT-STATS-${index}-${Date.now()}`;
        statsCatIds.push(catId);

        cy.request({
          method: 'POST',
          url: baseUrl,
          body: {
            identifier: catId,
            name: `Stats Category ${index}`,
            description: `Category with duration ${duration}`,
            duration: duration
          },
          failOnStatusCode: false
        });
      });

      // Get all and calculate stats
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        const testCategories = response.body.filter(
          (c: any) => statsCatIds.includes(c.identifier)
        );

        if (testCategories.length === 4) {
          const totalDuration = testCategories.reduce(
            (sum: number, c: any) => sum + c.duration,
            0
          );
          expect(totalDuration).to.eq(225); // 15 + 30 + 60 + 120
        }
      });

      // Cleanup
      statsCatIds.forEach((catId) => {
        cy.request({
          method: 'DELETE',
          url: `${baseUrl}/${catId}`,
          failOnStatusCode: false
        });
      });
    });
  });
});
