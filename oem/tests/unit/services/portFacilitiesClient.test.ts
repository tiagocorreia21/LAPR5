import 'reflect-metadata';
import { expect } from 'chai';
import * as sinon from 'sinon';
import axios, { AxiosInstance } from 'axios';
import PortFacilitiesClient from '../../../src/services/portFacilitiesClient';
import * as retryModule from '../../../src/utils/retry';

describe('PortFacilitiesClient - US 4.1.8', () => {
  let portFacilitiesClient: PortFacilitiesClient;
  let axiosGetStub: sinon.SinonStub;
  let axiosCreateStub: sinon.SinonStub;
  let retryStub: sinon.SinonStub;
  let sandbox: sinon.SinonSandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    // Stub axios.get
    axiosGetStub = sandbox.stub();

    // Stub axios.create to return mock instance with get method
    const mockAxiosInstance = {
      get: axiosGetStub,
    } as any;
    axiosCreateStub = sandbox.stub(axios, 'create').returns(mockAxiosInstance);

    // Stub retry to execute function immediately without retries
    retryStub = sandbox.stub(retryModule, 'retry').callsFake(async (fn: any) => {
      return await fn();
    });

    // Create instance (this will call axios.create)
    portFacilitiesClient = new PortFacilitiesClient();
  });

  afterEach(() => {
    sandbox.restore();
  });


  describe('validateDock()', () => {
    it('should return true when dock exists (200 OK)', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      axiosGetStub.resolves({
        status: 200,
        data: { id: 'DOCK-01', code: 'D01', name: 'Cais 1' },
      });

      // Act
      const result = await portFacilitiesClient.validateDock(dockId);

      // Assert
      expect(result).to.be.true;
      expect(axiosGetStub.calledOnceWith('/api/dock/DOCK-01')).to.be.true;
    });

    it('should return false when dock does not exist (404 Not Found)', async () => {
      // Arrange
      const dockId = 'DOCK-INVALID';
      const error: any = new Error('Not found');
      error.isAxiosError = true;
      error.response = { status: 404 };
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act
      const result = await portFacilitiesClient.validateDock(dockId);

      // Assert
      expect(result).to.be.false;
      expect(axiosGetStub.calledOnceWith('/api/dock/DOCK-INVALID')).to.be.true;
    });

    it('should throw error when service times out (ECONNABORTED)', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const error: any = new Error('timeout');
      error.isAxiosError = true;
      error.code = 'ECONNABORTED';
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act & Assert
      try {
        await portFacilitiesClient.validateDock(dockId);
        expect.fail('Should have thrown an error');
      } catch (err: any) {
        expect(err.message).to.equal('Port facilities service timeout');
      }
    });

    it('should throw error when service times out (ETIMEDOUT)', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const error: any = new Error('timeout');
      error.isAxiosError = true;
      error.code = 'ETIMEDOUT';
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act & Assert
      try {
        await portFacilitiesClient.validateDock(dockId);
        expect.fail('Should have thrown an error');
      } catch (err: any) {
        expect(err.message).to.equal('Port facilities service timeout');
      }
    });

    it('should throw error when cannot connect to service (ECONNREFUSED)', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const error: any = new Error('connection refused');
      error.isAxiosError = true;
      error.code = 'ECONNREFUSED';
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act & Assert
      try {
        await portFacilitiesClient.validateDock(dockId);
        expect.fail('Should have thrown an error');
      } catch (err: any) {
        expect(err.message).to.equal('Cannot connect to port facilities service');
      }
    });

    it('should throw error for other errors (500 Internal Server Error)', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const error: any = new Error('Internal Server Error');
      error.isAxiosError = true;
      error.response = { status: 500 };
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act & Assert
      try {
        await portFacilitiesClient.validateDock(dockId);
        expect.fail('Should have thrown an error');
      } catch (err: any) {
        expect(err.message).to.include('Unable to validate dock');
      }
    });

    it('should handle non-axios errors', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const error = new Error('Network error');
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(false);

      // Act & Assert
      try {
        await portFacilitiesClient.validateDock(dockId);
        expect.fail('Should have thrown an error');
      } catch (err: any) {
        expect(err.message).to.include('Unable to validate dock: Network error');
      }
    });

    it('should call correct endpoint with singular /api/dock/{id}', async () => {
      // Arrange
      const dockId = '123e4567-e89b-12d3-a456-426614174000'; // GUID format
      axiosGetStub.resolves({
        status: 200,
        data: { id: dockId },
      });

      // Act
      await portFacilitiesClient.validateDock(dockId);

      // Assert - Verify it uses singular /api/dock/ not plural /api/docks/
      expect(
        axiosGetStub.calledWith('/api/dock/123e4567-e89b-12d3-a456-426614174000')
      ).to.be.true;
    });
  });


  describe('getDock()', () => {
    it('should return dock data when dock exists', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const expectedDock = {
        id: 'DOCK-01',
        code: 'D01',
        name: 'Cais Principal',
      };
      axiosGetStub.resolves({
        status: 200,
        data: expectedDock,
      });

      // Act
      const result = await portFacilitiesClient.getDock(dockId);

      // Assert
      expect(result).to.deep.equal(expectedDock);
      expect(axiosGetStub.calledOnceWith('/api/dock/DOCK-01')).to.be.true;
    });

    it('should return null when dock does not exist (404)', async () => {
      // Arrange
      const dockId = 'DOCK-INVALID';
      const error: any = new Error('Not found');
      error.isAxiosError = true;
      error.response = { status: 404 };
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act
      const result = await portFacilitiesClient.getDock(dockId);

      // Assert
      expect(result).to.be.null;
    });

    it('should throw error for other errors (not 404)', async () => {
      // Arrange
      const dockId = 'DOCK-01';
      const error: any = new Error('Internal Server Error');
      error.isAxiosError = true;
      error.response = { status: 500 };
      axiosGetStub.rejects(error);
      sandbox.stub(axios, 'isAxiosError').returns(true);

      // Act & Assert
      try {
        await portFacilitiesClient.getDock(dockId);
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err).to.exist;
      }
    });
  });

  describe('Configuration', () => {
    it('should be initialized with correct base URL', () => {
      // Assert
      expect(
        axiosCreateStub.calledWith(
          sinon.match({
            baseURL: sinon.match.string,
            timeout: 5000,
            headers: {
              'Content-Type': 'application/json',
            },
          })
        )
      ).to.be.true;
    });

    it('should have 5 second timeout configured', () => {
      // Assert
      expect(axiosCreateStub.calledWith(sinon.match({ timeout: 5000 }))).to.be.true;
    });
  });

  describe('Integration scenarios', () => {
    it('should validate different dock ID formats (GUID)', async () => {
      // Arrange
      const guidDockId = '550e8400-e29b-41d4-a716-446655440000';
      axiosGetStub.resolves({ status: 200, data: {} });

      // Act
      const result = await portFacilitiesClient.validateDock(guidDockId);

      // Assert
      expect(result).to.be.true;
      expect(axiosGetStub.calledWith(`/api/dock/${guidDockId}`)).to.be.true;
    });

    it('should validate different dock ID formats (string code)', async () => {
      // Arrange
      const stringDockId = 'TERMINAL-A-DOCK-3';
      axiosGetStub.resolves({ status: 200, data: {} });

      // Act
      const result = await portFacilitiesClient.validateDock(stringDockId);

      // Assert
      expect(result).to.be.true;
      expect(axiosGetStub.calledWith(`/api/dock/${stringDockId}`)).to.be.true;
    });
  });
});
