using System;
using DDDSample1.Domain.Shared;
using Domain.Model.Dock;

namespace Domain.Model.Storage
{
    /// <summary>
    /// Value Object representing the distance between a storage area and a specific dock.
    /// Used for logistics planning and optimization.
    /// </summary>
    public class DockDistance : IValueObject
    {
        public DockID DockId { get; private set; }
        public decimal DistanceInMeters { get; private set; }

        protected DockDistance()
        {
            // For ORM
        }

        public DockDistance(DockID dockId, decimal distanceInMeters)
        {
            Validate(dockId, distanceInMeters);
            DockId = dockId;
            DistanceInMeters = distanceInMeters;
        }

        private void Validate(DockID dockId, decimal distanceInMeters)
        {
            if (dockId == null)
            {
                throw new ArgumentNullException(nameof(dockId), "DockID cannot be null");
            }

            if (distanceInMeters < 0)
            {
                throw new ArgumentException("Distance cannot be negative", nameof(distanceInMeters));
            }
        }

        public void UpdateDistance(decimal newDistanceInMeters)
        {
            if (newDistanceInMeters < 0)
            {
                throw new ArgumentException("Distance cannot be negative", nameof(newDistanceInMeters));
            }
            DistanceInMeters = newDistanceInMeters;
        }

        public override bool Equals(object? obj)
        {
            if (obj is not DockDistance other)
                return false;

            return DockId.AsString().Equals(other.DockId.AsString()) &&
                   DistanceInMeters == other.DistanceInMeters;
        }

        public override int GetHashCode()
        {
            return HashCode.Combine(DockId.AsString(), DistanceInMeters);
        }
    }
}

