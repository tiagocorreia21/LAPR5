using System;
using DDDSample1.Domain.Shared;

namespace Domain.Model.Storage
{
    public class MaxCapacity : IValueObject
    {
        public int Capacity { get; private set; }
        
        private MaxCapacity()
        {
            // For ORM
        }

        public MaxCapacity(int capacity)
        {
            Validate(capacity);
            Capacity = capacity;
        }

        private void Validate(int capacity)
        {
            if (capacity <= 0)
            {
                throw new ArgumentException("Max capacity must be greater than 0", nameof(capacity));
            }
        }

        public void ChangeCapacity(int newCapacity)
        {
            Validate(newCapacity);
            Capacity = newCapacity;
        }
    }
}