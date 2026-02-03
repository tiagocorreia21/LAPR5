using System;
using DDDSample1.Domain.Shared;

namespace Domain.Model.Storage
{
    public class CurrentOccupancy : IValueObject
    {
        public int Occupancy { get; private set; }
        
        private CurrentOccupancy()
        {
            // For ORM
        }

        public CurrentOccupancy(int occupancy)
        {
            Validate(occupancy);
            Occupancy = occupancy;
        }

        private void Validate(int occupancy)
        {
            if (occupancy < 0)
            {
                throw new ArgumentException("Current occupancy cannot be negative", nameof(occupancy));
            }
        }

        public void ChangeOccupancy(int newOccupancy)
        {
            Validate(newOccupancy);
            Occupancy = newOccupancy;
        }

        public void Increment(int amount = 1)
        {
            Validate(Occupancy + amount);
            Occupancy += amount;
        }

        public void Decrement(int amount = 1)
        {
            Validate(Occupancy - amount);
            Occupancy -= amount;
        }
    }
}