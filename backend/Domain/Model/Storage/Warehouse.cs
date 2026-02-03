using System;
using System.Collections.Generic;
using Domain.Model.Dock;
using Domain.Model.Shared;

namespace Domain.Model.Storage
{
    public class Warehouse : StorageArea
    {
        public Name Name { get; private set; }

        // EF needs parameterless constructor
        protected Warehouse() { }

        public Warehouse(
            StorageAreaID id,
            Name name,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            List<DockID> assignedDocks)
            : base(id, StorageType.WAREHOUSE, location, maxCapacity, currentOccupancy, assignedDocks)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
        }

        public Warehouse(
            Name name,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            List<DockID>? assignedDocks = null)
            : base(StorageType.WAREHOUSE, location, maxCapacity, currentOccupancy, assignedDocks)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
        }

        public void UpdateName(Name newName)
        {
            Name = newName ?? throw new ArgumentNullException(nameof(newName));
        }
    }
}