using System;
using System.Collections.Generic;
using System.Linq;
using DDDSample1.Domain.Shared;
using Domain.Model.Container;

namespace Domain.Model.CargoManifest
{
    /// <summary>
    /// Represents an entry in a cargo manifest, containing containers and their cargo information.
    /// </summary>
    public class ManifestEntry : IValueObject
    {
        private List<ContainerID> _containerIDs;
        private List<CargoType> _cargoTypes;

        /// Gets the list of container IDs in this manifest entry.
        public IReadOnlyList<ContainerID> ContainerIDs => _containerIDs.AsReadOnly();

        /// <summary>
        /// Gets the list of cargo types in this manifest entry.
        /// </summary>
        public IReadOnlyList<CargoType> CargoTypes => _cargoTypes.AsReadOnly();

        /// <summary>
        /// Parameterless constructor for Entity Framework.
        /// </summary>
        protected ManifestEntry()
        {
            _containerIDs = new List<ContainerID>();
            _cargoTypes = new List<CargoType>();
        }

        /// <summary>
        /// Initializes a new instance of the <see cref="ManifestEntry"/> class.
        /// </summary>
        /// <param name="containerIDs">List of container IDs.</param>
        /// <param name="cargoTypes">List of cargo types.</param>
        /// <exception cref="ArgumentNullException">Thrown when lists are null.</exception>
        /// <exception cref="ArgumentException">Thrown when lists are empty or have different sizes.</exception>
        public ManifestEntry(List<ContainerID> containerIDs, List<CargoType> cargoTypes)
        {
            if (containerIDs == null)
                throw new ArgumentNullException(nameof(containerIDs));
            
            if (cargoTypes == null)
                throw new ArgumentNullException(nameof(cargoTypes));

            if (containerIDs.Count == 0)
                throw new ArgumentException("Container IDs list cannot be empty", nameof(containerIDs));

            if (cargoTypes.Count == 0)
                throw new ArgumentException("Cargo types list cannot be empty", nameof(cargoTypes));

            if (containerIDs.Count != cargoTypes.Count)
                throw new ArgumentException("Container IDs and Cargo types lists must have the same size");

            _containerIDs = new List<ContainerID>(containerIDs);
            _cargoTypes = new List<CargoType>(cargoTypes);
        }

        /// <summary>
        /// Adds a container with its cargo type to the manifest entry.
        /// </summary>
        /// <param name="containerID">The container ID to add.</param>
        /// <param name="cargoType">The cargo type for this container.</param>
        public void AddContainer(ContainerID containerID, CargoType cargoType)
        {
            if (containerID == null)
                throw new ArgumentNullException(nameof(containerID));

            _containerIDs.Add(containerID);
            _cargoTypes.Add(cargoType);
        }

        /// <summary>
        /// Removes a container from the manifest entry.
        /// </summary>
        /// <param name="containerID">The container ID to remove.</param>
        /// <returns>True if the container was removed, false if not found.</returns>
        public bool RemoveContainer(ContainerID containerID)
        {
            if (containerID == null)
                throw new ArgumentNullException(nameof(containerID));

            int index = _containerIDs.FindIndex(c => c.Equals(containerID));
            if (index >= 0)
            {
                _containerIDs.RemoveAt(index);
                _cargoTypes.RemoveAt(index);
                return true;
            }
            return false;
        }

        /// <summary>
        /// Gets the total number of containers in this entry.
        /// </summary>
        public int GetContainerCount() => _containerIDs.Count;

        /// <summary>
        /// Gets the cargo type for a specific container.
        /// </summary>
        /// <param name="containerID">The container ID.</param>
        /// <returns>The cargo type, or null if container not found.</returns>
        public CargoType? GetCargoTypeForContainer(ContainerID containerID)
        {
            int index = _containerIDs.FindIndex(c => c.Equals(containerID));
            return index >= 0 ? _cargoTypes[index] : null;
        }

        /// <summary>
        /// Checks if a container is in this manifest entry.
        /// </summary>
        public bool ContainsContainer(ContainerID containerID) =>
            _containerIDs.Any(c => c.Equals(containerID));

        /// <summary>
        /// Gets containers grouped by cargo type.
        /// </summary>
        public Dictionary<CargoType, List<ContainerID>> GetContainersByCargoType()
        {
            var grouped = new Dictionary<CargoType, List<ContainerID>>();
            
            for (int i = 0; i < _containerIDs.Count; i++)
            {
                var cargoType = _cargoTypes[i];
                if (!grouped.ContainsKey(cargoType))
                {
                    grouped[cargoType] = new List<ContainerID>();
                }
                grouped[cargoType].Add(_containerIDs[i]);
            }
            
            return grouped;
        }
    }
}