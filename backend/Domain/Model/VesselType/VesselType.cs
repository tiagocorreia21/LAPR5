using DDDSample1.Domain.Shared;
using Domain.Model.Shared;
using Domain.Model.VesselType;

namespace Domain.Model.Vessel
{
    public class VesselType : Entity<VesselTypeID>, IAggregateRoot
    {
        public Name Name { get; private set; }
        public Description Description { get; private set; }
        public Capacity Capacity { get; private set; }
        public MaxRows MaxRows { get; private set; }
        public MaxBays MaxBays { get; private set; }
        public MaxTiers MaxTiers { get; private set; }

        protected VesselType() { }

        public VesselType(
            VesselTypeID id,
            Name name,
            Description description,
            Capacity capacity,
            MaxRows maxRows,
            MaxBays maxBays,
            MaxTiers maxTiers)
        {
            Id = id;
            Name = name;
            Description = description;
            Capacity = capacity;
            MaxRows = maxRows;
            MaxBays = maxBays;
            MaxTiers = maxTiers;
        }

        public VesselType(
            Name name,
            Description description,
            Capacity capacity,
            MaxRows maxRows,
            MaxBays maxBays,
            MaxTiers maxTiers)
        {
            Id = new VesselTypeID(Guid.NewGuid());
            Name = name;
            Description = description;
            Capacity = capacity;
            MaxRows = maxRows;
            MaxBays = maxBays;
            MaxTiers = maxTiers;
        }

        public void UpdateName(Name name) =>
            Name = name ?? throw new ArgumentNullException(nameof(name));

        public void UpdateDescription(Description description) =>
            Description = description ?? throw new ArgumentNullException(nameof(description));

        public void UpdateCapacity(Capacity capacity) =>
            Capacity = capacity ?? throw new ArgumentNullException(nameof(capacity));

        public void UpdateMaxRows(MaxRows maxRows) =>
            MaxRows = maxRows ?? throw new ArgumentNullException(nameof(maxRows));

        public void UpdateMaxBays(MaxBays maxBays) =>
            MaxBays = maxBays ?? throw new ArgumentNullException(nameof(maxBays));

        public void UpdateMaxTiers(MaxTiers maxTiers) =>
            MaxTiers = maxTiers ?? throw new ArgumentNullException(nameof(maxTiers));

        public override string ToString() =>
            $"{Name} (Capacity: {Capacity} TEU, {MaxRows}x{MaxBays}x{MaxTiers})";
    }
}