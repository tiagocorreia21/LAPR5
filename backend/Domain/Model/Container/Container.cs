using System;
using DDDSample1.Domain.Shared;

namespace Domain.Model.Container
{
    public class Container : Entity<ContainerID>, IAggregateRoot
    {
        public ISO ISO { get; private set; }
        public CargoType CargoType { get; private set; }
        public ContainerStatus Status { get; private set; }
        public Location Location { get; private set; }

        // EF needs parameterless constructor
        protected Container() { }

        /// Constructor with specified ID.
        public Container(
            ContainerID id,
            ISO iso,
            CargoType cargoType,
            Location location)
        {
            Id = id ?? throw new ArgumentNullException(nameof(id));
            ISO = iso ?? throw new ArgumentNullException(nameof(iso));
            CargoType = cargoType;
            Location = location ?? throw new ArgumentNullException(nameof(location));
            Status = ContainerStatus.STORED; // Default status when created
        }

        /// Constructor without ID (auto-generates new GUID).
        public Container(
            ISO iso,
            CargoType cargoType,
            Location location)
        {
            Id = new ContainerID(Guid.NewGuid());
            ISO = iso ?? throw new ArgumentNullException(nameof(iso));
            CargoType = cargoType;
            Location = location ?? throw new ArgumentNullException(nameof(location));
            Status = ContainerStatus.STORED; // Default status when created
        }

        // Update methods
        public void UpdateISO(ISO iso) =>
            ISO = iso ?? throw new ArgumentNullException(nameof(iso));

        public void UpdateCargoType(CargoType cargoType) =>
            CargoType = cargoType;

        public void UpdateLocation(Location location) =>
            Location = location ?? throw new ArgumentNullException(nameof(location));

        public void UpdateStatus(ContainerStatus status) =>
            Status = status;

        // Business logic methods
        public bool IsStored() => Status == ContainerStatus.STORED;
        public bool IsInTransit() => Status == ContainerStatus.IN_TRANSIT;
        public bool IsLoaded() => Status == ContainerStatus.LOADED;
        public bool RequiresInspection() => Status == ContainerStatus.INSPECTION;
    }
}