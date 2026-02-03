using System;
using DDDSample1.Domain.Shared;
using Domain.Model.Dock;
using Domain.Model.Shared;

namespace Domain.Model.Storage
{
    public class StorageArea : Entity<StorageAreaID>, IAggregateRoot
    {
        public StorageType Type { get; protected set; }
        public Location Location { get; protected set; }
        public MaxCapacity MaxCapacity { get; protected set; }
        public CurrentOccupancy CurrentOccupancy { get; protected set; }

        private List<DockID> _assignedDocks = new List<DockID>();
        private List<DockDistance> _dockDistances = new List<DockDistance>();

        public IReadOnlyCollection<DockID> AssignedDocks => _assignedDocks.AsReadOnly();
        public IReadOnlyCollection<DockDistance> DockDistances => _dockDistances.AsReadOnly();
        
        /// <summary>
        /// By default, a storage area serves the entire port (all docks).
        /// If AssignedDocks is empty, it means this storage area serves all docks.
        /// If AssignedDocks contains specific DockIDs, it only serves those docks.
        /// </summary>
        public bool ServesAllDocks => !_assignedDocks.Any();

        // EF needs parameterless constructor
        protected StorageArea()
        {
            Type = StorageType.WAREHOUSE;
            Location = new Location("Unknown");
            MaxCapacity = new MaxCapacity(1);
            CurrentOccupancy = new CurrentOccupancy(0);
        }

        public StorageArea(
            StorageAreaID id,
            StorageType type,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            List<DockID> assignedDocks)
        {
            Id = id;
            Type = type;
            Location = location;
            MaxCapacity = maxCapacity;
            CurrentOccupancy = currentOccupancy;
            _assignedDocks = assignedDocks;
        }

        public StorageArea(
            StorageType type,
            Location location,
            MaxCapacity maxCapacity,
            CurrentOccupancy currentOccupancy,
            List<DockID>? assignedDocks = null)
        {
            Id = new StorageAreaID(Guid.NewGuid());
            Type = type;
            Location = location;
            MaxCapacity = maxCapacity;
            CurrentOccupancy = currentOccupancy;
            _assignedDocks = assignedDocks ?? new List<DockID>();
        }

        public void AddAssignedDock(DockID dockId)
        {
            if (!_assignedDocks.Contains(dockId))
            {
                _assignedDocks.Add(dockId);
            }
        }

        public void RemoveAssignedDock(DockID dockId)
        {
            if (_assignedDocks.Contains(dockId))
            {
                _assignedDocks.Remove(dockId);
            }
        }

        public void SetAssignedDocks(List<DockID> dockIds)
        {
            _assignedDocks = dockIds ?? new List<DockID>();
        }

        public void UpdateLocation(Location newLocation)
        {
            Location = newLocation ?? throw new ArgumentNullException(nameof(newLocation));
        }

        public void UpdateMaxCapacity(MaxCapacity newMaxCapacity)
        {
            MaxCapacity = newMaxCapacity ?? throw new ArgumentNullException(nameof(newMaxCapacity));
        }

        public void UpdateOccupancy(CurrentOccupancy newOccupancy)
        {
            if (newOccupancy.Occupancy > MaxCapacity.Capacity)
            {
                throw new InvalidOperationException("Current occupancy cannot exceed maximum capacity");
            }

            CurrentOccupancy = newOccupancy;
        }

        public bool HasAvailableSpace()
        {
            return CurrentOccupancy.Occupancy < MaxCapacity.Capacity;
        }

        public int GetAvailableSpace()
        {
            return MaxCapacity.Capacity - CurrentOccupancy.Occupancy;
        }

        // Methods to manage dock distances
        public void AddDockDistance(DockDistance dockDistance)
        {
            if (dockDistance == null)
                throw new ArgumentNullException(nameof(dockDistance));

            var existing = _dockDistances.FirstOrDefault(dd => dd.DockId.AsString() == dockDistance.DockId.AsString());
            if (existing != null)
            {
                throw new InvalidOperationException($"Distance for dock {dockDistance.DockId.AsString()} already exists. Use UpdateDockDistance instead.");
            }

            _dockDistances.Add(dockDistance);
        }

        public void UpdateDockDistance(DockID? dockId, decimal newDistanceInMeters)
        {
            if (dockId == null)
                throw new ArgumentNullException(nameof(dockId));

            var existing = _dockDistances.FirstOrDefault(dd => dd.DockId.AsString() == dockId.AsString());
            if (existing == null)
            {
                throw new InvalidOperationException($"Distance for dock {dockId.AsString()} does not exist. Use AddDockDistance first.");
            }

            existing.UpdateDistance(newDistanceInMeters);
        }

        public void RemoveDockDistance(DockID? dockId)
        {
            if (dockId == null)
                throw new ArgumentNullException(nameof(dockId));

            var existing = _dockDistances.FirstOrDefault(dd => dd.DockId.AsString() == dockId!.AsString());
            if (existing != null)
            {
                _dockDistances.Remove(existing);
            }
        }

        public void SetDockDistances(List<DockDistance> dockDistances)
        {
            _dockDistances = dockDistances ?? new List<DockDistance>();
        }

        public decimal? GetDistanceToDock(DockID? dockId)
        {
            if (dockId == null)
                return null;

            var distance = _dockDistances.FirstOrDefault(dd => dd.DockId.AsString() == dockId.AsString());
            return distance?.DistanceInMeters;
        }

        /// <summary>
        /// Checks if this storage area serves a specific dock.
        /// Returns true if:
        /// - The storage area serves all docks (AssignedDocks is empty), OR
        /// - The dock is in the AssignedDocks list
        /// </summary>
        public bool ServesDock(DockID? dockId)
        {
            if (dockId == null)
                throw new ArgumentNullException(nameof(dockId));

            // If serves all docks (empty list), return true
            if (ServesAllDocks)
                return true;

            // Otherwise check if dock is in the assigned list
            return _assignedDocks.Any(d => d.AsString() == dockId!.AsString());
        }
    }
}