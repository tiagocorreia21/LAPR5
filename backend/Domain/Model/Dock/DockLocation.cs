using DDDSample1.Domain.Shared;
    
    namespace Domain.Model.Dock;
    
    using System;
    using System.ComponentModel.DataAnnotations;
    using System.ComponentModel.DataAnnotations.Schema;
    
    /// <summary>
    /// Represents the location of a dock, identified by a bay number.
    /// </summary>
    public class DockLocation : IValueObject
    {
   
        private int _bayNumber;
    
        /// <summary>
        /// Gets the bay number of the dock location.
        /// </summary>
        public int BayNumber
        {
            get { return _bayNumber; }
            private set { _bayNumber = value; }
        }
    
        /// <summary>
        /// Initializes a new instance of the <see cref="DockLocation"/> class with the specified bay number.
        /// </summary>
        /// <param name="bayNumber">The bay number of the dock location. Must be greater than 0.</param>
        /// <exception cref="ArgumentOutOfRangeException">Thrown when the bay number is less than or equal to 0.</exception>
        public DockLocation(int bayNumber)
        {
            if (bayNumber <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(bayNumber), "BayNumber must be greater than 0.");
            }
    
            _bayNumber = bayNumber;
        }
    
        /// <summary>
        /// Parameterless constructor for Entity Framework.
        /// </summary>
        protected DockLocation()
        {
        }
    
        /// <summary>
        /// Updates the bay number of the dock location.
        /// </summary>
        /// <param name="bayNumber">The new bay number. Must be greater than 0.</param>
        /// <returns>True if the bay number was updated successfully; otherwise, false.</returns>
        public bool UpdateBayNumber(int bayNumber)
        {
            if (bayNumber <= 0)
            {
                return false;
            }
    
            _bayNumber = bayNumber;
            return true;
        }
    
        /// <summary>
        /// Returns a string representation of the dock location.
        /// </summary>
        /// <returns>A string in the format "BayNumber:{bayNumber}".</returns>
        public override string ToString()
        {
            return "BayNumber:" + _bayNumber;
        }
    
        /// <summary>
        /// Determines whether the specified object is equal to the current dock location.
        /// </summary>
        /// <param name="obj">The object to compare with the current dock location.</param>
        /// <returns>True if the specified object is equal to the current dock location; otherwise, false.</returns>
        public override bool Equals(object? obj)
        {
            return Equals(obj as DockLocation);
        }
    
        /// <summary>
        /// Determines whether the specified <see cref="DockLocation"/> is equal to the current dock location.
        /// </summary>
        /// <param name="other">The dock location to compare with the current dock location.</param>
        /// <returns>True if the specified dock location is equal to the current dock location; otherwise, false.</returns>
        public bool Equals(DockLocation? other)
        {
            if (other == null)
            {
                return false;
            }
    
            return _bayNumber == other._bayNumber;
        }
    
        /// <summary>
        /// Serves as the default hash function.
        /// </summary>
        /// <returns>A hash code for the current dock location.</returns>
        public override int GetHashCode()
        {
            return _bayNumber.GetHashCode();
        }
    }