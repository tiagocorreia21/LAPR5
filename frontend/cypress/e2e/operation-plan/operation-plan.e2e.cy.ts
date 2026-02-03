// /// <reference types="cypress" />
//
// /**
//  * Operation Plan - E2E Tests (Real Backend Integration)
//  *
//  * These tests interact with the REAL backend without mocking.
//  * Prerequisites:
//  * - Backend server must be running (OEM module on http://localhost:4000)
//  * - Database must be accessible
//  * - Test VVNs should exist in the system for the test dates
//  *
//  * Tests for US 4.1.2 (Generation) and US 4.1.3 (Search/List)
//  */
// describe('Operation Plan - E2E Tests (Real Backend)', () => {
//   // Use direct backend URL instead of frontend proxy
//   // OEM backend runs on port 4000 with /api prefix and /operationPlans route
//   const backendUrl = Cypress.env('backendUrl') || 'http://localhost:4000';
//   const baseUrl = `${backendUrl}/api/operationPlans`;
//
//   // Test data
//   const testDate = '2026-01-10';
//   const testOperator = 'e2e-test-operator@example.com';
//
//   // ============================================================================
//   // GET /api/operation-plans - List All Plans
//   // ============================================================================
//   describe('GET /api/operation-plans - List All Plans', () => {
//     it('should return an array of operation plans from real backend', () => {
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((response) => {
//         expect(response.status).to.eq(200);
//         expect(response.body).to.be.an('array');
//       });
//     });
//
//     it('should return plans with correct structure', () => {
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((response) => {
//         expect(response.status).to.eq(200);
//         if (response.body.length > 0) {
//           const plan = response.body[0];
//           expect(plan).to.have.property('planId');
//           expect(plan).to.have.property('vvnId');
//           expect(plan).to.have.property('targetDay');
//           expect(plan).to.have.property('dockId');
//           expect(plan).to.have.property('status');
//           expect(plan).to.have.property('plannedStart');
//           expect(plan).to.have.property('plannedEnd');
//           expect(plan).to.have.property('totalOperations');
//           expect(plan.totalOperations).to.be.a('number');
//         }
//       });
//     });
//
//     it('should filter plans by date range', () => {
//       cy.request({
//         method: 'GET',
//         url: `${baseUrl}?startDate=2026-01-01&endDate=2026-01-31`
//       }).then((response) => {
//         expect(response.status).to.eq(200);
//         expect(response.body).to.be.an('array');
//
//         // All plans should be within the specified date range
//         response.body.forEach((plan: any) => {
//           const planDate = new Date(plan.targetDay);
//           expect(planDate.getTime()).to.be.gte(new Date('2026-01-01').getTime());
//           expect(planDate.getTime()).to.be.lte(new Date('2026-01-31').getTime());
//         });
//       });
//     });
//   });
//
//   // ============================================================================
//   // POST /api/operation-plans/generate - Generate Plans (US 4.1.2)
//   // ============================================================================
//   describe('POST /api/operation-plans/generate - Generate Plans', () => {
//     it('should generate operation plans for a given date with GREEDY algorithm', () => {
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           targetDate: testDate,
//           algorithm: 'GREEDY',
//           author: testOperator
//         },
//         failOnStatusCode: false
//       }).then((response) => {
//         // Accept 200 (success) or 404 (no VVNs for that date)
//         expect(response.status).to.be.oneOf([200, 404]);
//
//         if (response.status === 200) {
//           expect(response.body).to.have.property('plans');
//           expect(response.body).to.have.property('metadata');
//           expect(response.body.plans).to.be.an('array');
//
//           // Verify metadata
//           expect(response.body.metadata).to.have.property('targetDate', testDate);
//           expect(response.body.metadata).to.have.property('algorithm', 'GREEDY');
//           expect(response.body.metadata).to.have.property('author', testOperator);
//           expect(response.body.metadata).to.have.property('generatedAt');
//
//           // If plans exist, verify structure
//           if (response.body.plans.length > 0) {
//             const plan = response.body.plans[0];
//             expect(plan).to.have.property('planId');
//             expect(plan).to.have.property('vvnId');
//             expect(plan).to.have.property('operations');
//             expect(plan).to.have.property('createdBy', testOperator);
//             expect(plan).to.have.property('algorithmUsed', 'GREEDY');
//           }
//         }
//       });
//     });
//
//     it('should generate plans with GENETIC algorithm', () => {
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           targetDate: testDate,
//           algorithm: 'GENETIC',
//           author: testOperator
//         },
//         failOnStatusCode: false
//       }).then((response) => {
//         expect(response.status).to.be.oneOf([200, 404]);
//
//         if (response.status === 200) {
//           expect(response.body.metadata.algorithm).to.eq('GENETIC');
//         }
//       });
//     });
//
//     it('should generate plans with SIMULATED_ANNEALING algorithm', () => {
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           targetDate: testDate,
//           algorithm: 'SIMULATED_ANNEALING',
//           author: testOperator
//         },
//         failOnStatusCode: false
//       }).then((response) => {
//         expect(response.status).to.be.oneOf([200, 404]);
//
//         if (response.status === 200) {
//           expect(response.body.metadata.algorithm).to.eq('SIMULATED_ANNEALING');
//         }
//       });
//     });
//
//     it('should fail when algorithm is invalid', () => {
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           targetDate: testDate,
//           algorithm: 'INVALID_ALGO',
//           author: testOperator
//         },
//         failOnStatusCode: false
//       }).then((response) => {
//         expect(response.status).to.be.oneOf([400, 422]);
//       });
//     });
//
//     it('should fail when required fields are missing', () => {
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           algorithm: 'GREEDY'
//           // Missing targetDate and author
//         },
//         failOnStatusCode: false
//       }).then((response) => {
//         expect(response.status).to.be.oneOf([400, 422]);
//       });
//     });
//
//     it('should include assigned resources in generated operations', () => {
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           targetDate: testDate,
//           algorithm: 'GREEDY',
//           author: testOperator
//         },
//         failOnStatusCode: false
//       }).then((response) => {
//         if (response.status === 200 && response.body.plans.length > 0) {
//           const plan = response.body.plans[0];
//           if (plan.operations && plan.operations.length > 0) {
//             const operation = plan.operations[0];
//             expect(operation).to.have.property('plannedResources');
//             expect(operation.plannedResources).to.have.property('craneIds');
//             expect(operation.plannedResources).to.have.property('truckIds');
//             expect(operation.plannedResources.craneIds).to.be.an('array');
//             expect(operation.plannedResources.truckIds).to.be.an('array');
//           }
//         }
//       });
//     });
//   });
//
//   // ============================================================================
//   // GET /api/operation-plans/:planId - Get Plan Details
//   // ============================================================================
//   describe('GET /api/operation-plans/:planId - Get Plan Details', () => {
//     let existingPlanId: string;
//
//     before(() => {
//       // Get an existing plan ID to use for detail tests
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((response) => {
//         if (response.body.length > 0) {
//           existingPlanId = response.body[0].planId;
//         }
//       });
//     });
//
//     it('should fetch details of a specific plan', () => {
//       if (!existingPlanId) {
//         cy.log('No existing plans found, skipping test');
//         return;
//       }
//
//       cy.request({
//         method: 'GET',
//         url: `${baseUrl}/${existingPlanId}`
//       }).then((response) => {
//         expect(response.status).to.eq(200);
//         expect(response.body).to.have.property('planId', existingPlanId);
//         expect(response.body).to.have.property('operations');
//         expect(response.body.operations).to.be.an('array');
//
//         // Verify metadata fields
//         expect(response.body).to.have.property('createdAt');
//         expect(response.body).to.have.property('createdBy');
//         expect(response.body).to.have.property('algorithmUsed');
//       });
//     });
//
//     it('should return 404 for non-existent plan', () => {
//       cy.request({
//         method: 'GET',
//         url: `${baseUrl}/NONEXISTENT-PLAN-ID`,
//         failOnStatusCode: false
//       }).then((response) => {
//         expect(response.status).to.eq(404);
//       });
//     });
//
//     it('should include operation sequence in details', () => {
//       if (!existingPlanId) {
//         cy.log('No existing plans found, skipping test');
//         return;
//       }
//
//       cy.request({
//         method: 'GET',
//         url: `${baseUrl}/${existingPlanId}`
//       }).then((response) => {
//         if (response.body.operations && response.body.operations.length > 0) {
//           response.body.operations.forEach((op: any, index: number) => {
//             expect(op).to.have.property('sequenceNumber');
//             expect(op.sequenceNumber).to.be.a('number');
//           });
//
//           // Verify operations are in sequence order
//           const sequences = response.body.operations.map((op: any) => op.sequenceNumber);
//           const sortedSequences = [...sequences].sort((a, b) => a - b);
//           expect(sequences).to.deep.eq(sortedSequences);
//         }
//       });
//     });
//   });
//
//   // ============================================================================
//   // POST /api/operation-plans/save-batch - Save Generated Plans
//   // ============================================================================
//   describe('POST /api/operation-plans/save-batch - Save Plans', () => {
//     it('should save generated plans to the system', () => {
//       // First generate some plans
//       cy.request({
//         method: 'POST',
//         url: `${baseUrl}/generate`,
//         body: {
//           targetDate: testDate,
//           algorithm: 'GREEDY',
//           author: testOperator
//         },
//         failOnStatusCode: false
//       }).then((generateResponse) => {
//         if (generateResponse.status === 200 && generateResponse.body.plans.length > 0) {
//           // Then save them
//           cy.request({
//             method: 'POST',
//             url: `${baseUrl}/save-batch`,
//             body: {
//               plans: generateResponse.body.plans
//             },
//             failOnStatusCode: false
//           }).then((saveResponse) => {
//             // Accept 200 or 409 (if already saved)
//             expect(saveResponse.status).to.be.oneOf([200, 207, 409]);
//
//             if (saveResponse.status === 200) {
//               expect(saveResponse.body).to.have.property('success');
//               expect(saveResponse.body).to.have.property('savedCount');
//             }
//           });
//         }
//       });
//     });
//   });
//
//   // ============================================================================
//   // Search and Filter Tests (US 4.1.3)
//   // ============================================================================
//   describe('Search and Filter Plans', () => {
//     it('should search plans by vessel identifier', () => {
//       // First get a plan to know a valid VVN ID
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((listResponse) => {
//         if (listResponse.body.length > 0) {
//           const vvnId = listResponse.body[0].vvnId;
//
//           cy.request({
//             method: 'GET',
//             url: `${baseUrl}?vesselIdentifier=${vvnId}`
//           }).then((searchResponse) => {
//             expect(searchResponse.status).to.eq(200);
//             expect(searchResponse.body).to.be.an('array');
//
//             // All results should match the vessel identifier
//             searchResponse.body.forEach((plan: any) => {
//               expect(plan.vvnId).to.eq(vvnId);
//             });
//           });
//         }
//       });
//     });
//
//     it('should return empty array for non-existent vessel', () => {
//       cy.request({
//         method: 'GET',
//         url: `${baseUrl}?vesselIdentifier=NONEXISTENT-VVN`
//       }).then((response) => {
//         expect(response.status).to.eq(200);
//         expect(response.body).to.be.an('array');
//         expect(response.body).to.have.length(0);
//       });
//     });
//
//     it('should combine date range and vessel filters', () => {
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((listResponse) => {
//         if (listResponse.body.length > 0) {
//           const vvnId = listResponse.body[0].vvnId;
//
//           cy.request({
//             method: 'GET',
//             url: `${baseUrl}?startDate=2026-01-01&endDate=2026-01-31&vesselIdentifier=${vvnId}`
//           }).then((searchResponse) => {
//             expect(searchResponse.status).to.eq(200);
//             expect(searchResponse.body).to.be.an('array');
//
//             searchResponse.body.forEach((plan: any) => {
//               expect(plan.vvnId).to.eq(vvnId);
//               const planDate = new Date(plan.targetDay);
//               expect(planDate.getTime()).to.be.gte(new Date('2026-01-01').getTime());
//               expect(planDate.getTime()).to.be.lte(new Date('2026-01-31').getTime());
//             });
//           });
//         }
//       });
//     });
//   });
//
//   // ============================================================================
//   // Sorting Tests
//   // ============================================================================
//   describe('Sort Plans', () => {
//     it('should return plans that can be sorted by start time', () => {
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((response) => {
//         if (response.body.length > 1) {
//           const plans = response.body;
//           const sorted = [...plans].sort((a: any, b: any) =>
//             new Date(a.plannedStart).getTime() - new Date(b.plannedStart).getTime()
//           );
//
//           // Verify we can sort (test data structure supports sorting)
//           expect(sorted[0]).to.have.property('plannedStart');
//         }
//       });
//     });
//
//     it('should return plans that can be sorted by vessel name', () => {
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((response) => {
//         if (response.body.length > 1) {
//           const plans = response.body;
//           const sorted = [...plans].sort((a: any, b: any) =>
//             (a.vesselName || '').localeCompare(b.vesselName || '')
//           );
//
//           // Verify sortable structure
//           expect(sorted[0]).to.have.property('vesselName');
//         }
//       });
//     });
//
//     it('should return plans that can be sorted by expected delay', () => {
//       cy.request({
//         method: 'GET',
//         url: baseUrl
//       }).then((response) => {
//         if (response.body.length > 0) {
//           const plans = response.body;
//
//           // Verify structure supports delay sorting
//           plans.forEach((plan: any) => {
//             if (plan.expectedDelayMin !== undefined) {
//               expect(plan.expectedDelayMin).to.be.a('number');
//             }
//           });
//         }
//       });
//     });
//   });
// });
//
