import 'reflect-metadata';
import { expect } from 'chai';
import { PlanStatus } from '../../../../src/domain/OperationPlan/planStatus';

describe('PlanStatus Enum', () => {

  describe('enum values', () => {

    it('should have DRAFT status', () => {
      expect(PlanStatus.DRAFT).to.equal('DRAFT');
    });

    it('should have SCHEDULED status', () => {
      expect(PlanStatus.SCHEDULED).to.equal('SCHEDULED');
    });

    it('should have SUPERSEDED status', () => {
      expect(PlanStatus.SUPERSEDED).to.equal('SUPERSEDED');
    });

    it('should have CANCELLED status', () => {
      expect(PlanStatus.CANCELLED).to.equal('CANCELLED');
    });

  });

  describe('enum usage', () => {

    it('should allow comparison of enum values', () => {
      const status1 = PlanStatus.DRAFT;
      const status2 = PlanStatus.DRAFT;
      const status3 = PlanStatus.SCHEDULED;

      expect(status1).to.equal(status2);
      expect(status1).to.not.equal(status3);
    });

    it('should be usable in switch statements', () => {
      const testStatus = (status: PlanStatus): string => {
        switch (status) {
          case PlanStatus.DRAFT:
            return 'Plan is in draft';
          case PlanStatus.SCHEDULED:
            return 'Plan is scheduled';
          case PlanStatus.SUPERSEDED:
            return 'Plan is superseded';
          case PlanStatus.CANCELLED:
            return 'Plan is cancelled';
          default:
            return 'Unknown status';
        }
      };

      expect(testStatus(PlanStatus.DRAFT)).to.equal('Plan is in draft');
      expect(testStatus(PlanStatus.SCHEDULED)).to.equal('Plan is scheduled');
      expect(testStatus(PlanStatus.SUPERSEDED)).to.equal('Plan is superseded');
      expect(testStatus(PlanStatus.CANCELLED)).to.equal('Plan is cancelled');
    });

    it('should be usable in arrays', () => {
      const statuses: PlanStatus[] = [
        PlanStatus.DRAFT,
        PlanStatus.SCHEDULED,
        PlanStatus.SUPERSEDED,
        PlanStatus.CANCELLED
      ];

      expect(statuses).to.have.lengthOf(4);
      expect(statuses).to.include(PlanStatus.DRAFT);
      expect(statuses).to.include(PlanStatus.SCHEDULED);
      expect(statuses).to.include(PlanStatus.SUPERSEDED);
      expect(statuses).to.include(PlanStatus.CANCELLED);
    });

    it('should be usable in objects', () => {
      const statusMapping = {
        [PlanStatus.DRAFT]: 'Draft status',
        [PlanStatus.SCHEDULED]: 'Scheduled status',
        [PlanStatus.SUPERSEDED]: 'Superseded status',
        [PlanStatus.CANCELLED]: 'Cancelled status'
      };

      expect(statusMapping[PlanStatus.DRAFT]).to.equal('Draft status');
      expect(statusMapping[PlanStatus.SCHEDULED]).to.equal('Scheduled status');
      expect(statusMapping[PlanStatus.SUPERSEDED]).to.equal('Superseded status');
      expect(statusMapping[PlanStatus.CANCELLED]).to.equal('Cancelled status');
    });

  });

  describe('string conversion', () => {

    it('should convert to string', () => {
      expect(String(PlanStatus.DRAFT)).to.equal('DRAFT');
      expect(String(PlanStatus.SCHEDULED)).to.equal('SCHEDULED');
      expect(String(PlanStatus.SUPERSEDED)).to.equal('SUPERSEDED');
      expect(String(PlanStatus.CANCELLED)).to.equal('CANCELLED');
    });

    it('should work with Object.values', () => {
      const values = Object.values(PlanStatus);
      expect(values).to.have.lengthOf(4);
      expect(values).to.include('DRAFT');
      expect(values).to.include('SCHEDULED');
      expect(values).to.include('SUPERSEDED');
      expect(values).to.include('CANCELLED');
    });

    it('should work with Object.keys', () => {
      const keys = Object.keys(PlanStatus);
      expect(keys).to.have.lengthOf(4);
      expect(keys).to.include('DRAFT');
      expect(keys).to.include('SCHEDULED');
      expect(keys).to.include('SUPERSEDED');
      expect(keys).to.include('CANCELLED');
    });

  });

  describe('type checking', () => {

    it('should accept valid enum values', () => {
      const validateStatus = (status: PlanStatus): boolean => {
        return Object.values(PlanStatus).includes(status);
      };

      expect(validateStatus(PlanStatus.DRAFT)).to.be.true;
      expect(validateStatus(PlanStatus.SCHEDULED)).to.be.true;
      expect(validateStatus(PlanStatus.SUPERSEDED)).to.be.true;
      expect(validateStatus(PlanStatus.CANCELLED)).to.be.true;
    });

    it('should be usable in type guards', () => {
      const isDraftOrScheduled = (status: PlanStatus): boolean => {
        return status === PlanStatus.DRAFT || status === PlanStatus.SCHEDULED;
      };

      expect(isDraftOrScheduled(PlanStatus.DRAFT)).to.be.true;
      expect(isDraftOrScheduled(PlanStatus.SCHEDULED)).to.be.true;
      expect(isDraftOrScheduled(PlanStatus.SUPERSEDED)).to.be.false;
      expect(isDraftOrScheduled(PlanStatus.CANCELLED)).to.be.false;
    });

  });

});
