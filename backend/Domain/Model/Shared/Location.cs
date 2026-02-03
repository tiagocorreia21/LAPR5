using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared
{
    public class Location : IValueObject
    {
        public string LocationString { get; private set; }
        
        private Location()
        {
            // For ORM
        }

        public Location(string locationString)
        {
            Validate(locationString);
            LocationString = locationString;
        }

        public string ChangeLocation(string newLocation)
        {
            Validate(newLocation);
            return LocationString = newLocation;
        }

        private void Validate(string location)
        {
            if (string.IsNullOrWhiteSpace(location))
            {
                throw new ArgumentException("Location cannot be empty", nameof(location));
            }
        }
    }
}