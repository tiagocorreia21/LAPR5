using System;
using DDDSample1.Domain.Shared;

namespace Domain.Model.CargoManifest
{
    public class CargoManifest : Entity<CargoManifestID>, IAggregateRoot
    {
        public ManifestType ManifestType { get; private set; }
        public ManifestEntry ManifestEntry { get; private set; }

        // EF needs parameterless constructor
        protected CargoManifest() { }

        public CargoManifest(
            CargoManifestID id,
            ManifestType manifestType,
            ManifestEntry manifestEntry)
        {
            Id = id;
            ManifestType = manifestType;
            ManifestEntry = manifestEntry;
        }

        public CargoManifest(
            ManifestType manifestType,
            ManifestEntry manifestEntry)
        {
            Id = new CargoManifestID(Guid.NewGuid());
            ManifestType = manifestType;
            ManifestEntry = manifestEntry;
        }
        
        // Business logic methods
        public bool IsLoadingManifest() => ManifestType == ManifestType.LOADING;
        
        public bool IsUnloadingManifest() => ManifestType == ManifestType.UNLODING;

        public int GetTotalContainers() => ManifestEntry.GetContainerCount();
    }
}