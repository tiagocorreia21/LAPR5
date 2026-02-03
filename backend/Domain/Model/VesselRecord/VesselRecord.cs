using DDDSample1.Domain.Shared;
using Domain.Model.Shared;

namespace Domain.Model.Vessel
{

    public class VesselRecord : Entity<VesselRecordID>, IAggregateRoot
    {
        public ImoNumber ImoNumber { get; private set; }
        public Name VesselName { get; private set; }
        public VesselTypeID VesselTypeId { get; private set; }
        public Operator Operator { get; private set; }

        protected VesselRecord() { }

        public VesselRecord(
            VesselRecordID id,
            ImoNumber imoNumber,
            Name vesselName,
            VesselTypeID vesselTypeId,
            Operator @operator)
        {
            Id = id;
            ImoNumber = imoNumber ?? throw new ArgumentNullException(nameof(imoNumber));
            VesselName = vesselName ?? throw new ArgumentNullException(nameof(vesselName));
            VesselTypeId = vesselTypeId ?? throw new ArgumentNullException(nameof(vesselTypeId));
            Operator = @operator ?? throw new ArgumentNullException(nameof(@operator));
        }

        public VesselRecord(
            ImoNumber imoNumber,
            Name vesselName,
            VesselTypeID vesselTypeId,
            Operator @operator)
        {
            Id = new VesselRecordID(Guid.NewGuid());
            ImoNumber = imoNumber ?? throw new ArgumentNullException(nameof(imoNumber));
            VesselName = vesselName ?? throw new ArgumentNullException(nameof(vesselName));
            VesselTypeId = vesselTypeId ?? throw new ArgumentNullException(nameof(vesselTypeId));
            Operator = @operator ?? throw new ArgumentNullException(nameof(@operator));
        }

        public void UpdateImoNumber(ImoNumber imoNumber) =>
            ImoNumber = imoNumber ?? throw new ArgumentNullException(nameof(imoNumber));

        public void UpdateVesselName(Name vesselName) =>
            VesselName = vesselName ?? throw new ArgumentNullException(nameof(vesselName));

        public void UpdateVesselTypeId(VesselTypeID vesselTypeId) =>
            VesselTypeId = vesselTypeId ?? throw new ArgumentNullException(nameof(vesselTypeId));

        public void UpdateOperator(Operator @operator) =>
            Operator = @operator ?? throw new ArgumentNullException(nameof(@operator));

        public override string ToString() =>
            $"{VesselName} ({ImoNumber})";
    }
}