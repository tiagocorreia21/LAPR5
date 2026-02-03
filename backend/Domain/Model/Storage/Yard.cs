using System;
using System.Collections.Generic;
using Domain.Model.Dock;
using Domain.Model.Shared;
using Location = Domain.Model.Shared.Location;

namespace Domain.Model.Storage
{
    public class Yard : StorageArea
    {
        public Name Name { get; private set; }

        // EF needs parameterless constructor
        protected Yard() { }

        public Yard(
            StorageAreaID id,
            Name name,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            List<DockID> assignedDocks)
            : base(id, StorageType.YARD, location, maxCapacity, currentOccupancy, assignedDocks)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
        }

        public Yard(
            Name name,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            List<DockID>? assignedDocks = null)
            : base(StorageType.YARD, location, maxCapacity, currentOccupancy, assignedDocks)
        {
            Name = name ?? throw new ArgumentNullException(nameof(name));
        }

        public void UpdateName(Name newName)
        {
            Name = newName ?? throw new ArgumentNullException(nameof(newName));
        }
    }
}