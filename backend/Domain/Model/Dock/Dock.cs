using System;
using System.Collections.Generic;
using System.Linq;
using DDDSample1.Domain.Shared;
using Domain.Model.Shared;
using Domain.Model.Storage;
using Domain.Model.Vessel;
using TodoApi.Models.FisicalResources;

namespace Domain.Model.Dock
{
    public class Dock : Entity<DockID>, IAggregateRoot
    {
        public Name Name { get; private set; }
        public Dockside Dockside { get; private set; }
        public DockLocation Location { get; private set; }
        public DockLength Length { get; private set; }
        public DockDepth Depth { get; private set; }
        public MaxTEU MaxTEU { get; private set; }
        public MaxDraftMeters MaxDraft { get; private set; }
        public DockStatus Status { get; private set; }

        private List<ResourceID> _resourceIds = new List<ResourceID>();
        public IReadOnlyCollection<ResourceID> ResourceIds => _resourceIds.AsReadOnly();

        private List<VesselTypeID> _allowedVesselTypeIds = new List<VesselTypeID>();
        public IReadOnlyCollection<VesselTypeID> AllowedVesselTypeIds => _allowedVesselTypeIds.AsReadOnly();

        private List<StorageAreaID> _storageAreaIds = new List<StorageAreaID>();
        public IReadOnlyCollection<StorageAreaID> StorageAreaIds => _storageAreaIds.AsReadOnly();

        // EF needs parameterless constructor
        protected Dock()
        {
            Name = null!;
            Dockside = null!;
            Location = null!;
            Length = null!;
            Depth = null!;
            MaxTEU = null!;
            MaxDraft = null!;
        }

        public Dock(
            DockID id,
            Name name,
            Dockside dockside,
            DockLocation location,
            DockLength length,
            DockDepth depth,
            MaxTEU maxTeu,
            MaxDraftMeters maxDraft,
            List<ResourceID>? resourceIds = null,
            List<VesselTypeID>? allowedVesselTypeIds = null,
            List<StorageAreaID>? storageAreaIds = null)
        {
            Id = id;
            Name = name;
            Dockside = dockside;
            Location = location;
            Length = length;
            Depth = depth;
            MaxTEU = maxTeu;
            MaxDraft = maxDraft;
            Status = DockStatus.AVAILABLE;
            _resourceIds = resourceIds ?? new List<ResourceID>();
            _allowedVesselTypeIds = allowedVesselTypeIds ?? new List<VesselTypeID>();
            _storageAreaIds = storageAreaIds ?? new List<StorageAreaID>();
        }

        public Dock(
            Name name,
            Dockside dockside,
            DockLocation location,
            DockLength length,
            DockDepth depth,
            MaxTEU maxTeu,
            MaxDraftMeters maxDraft,
            List<ResourceID>? resourceIds = null,
            List<VesselTypeID>? allowedVesselTypeIds = null,
            List<StorageAreaID>? storageAreaIds = null)
        {
            Id = new DockID(Guid.NewGuid());
            Name = name;
            Dockside = dockside;
            Location = location;
            Length = length;
            Depth = depth;
            MaxTEU = maxTeu;
            MaxDraft = maxDraft;
            Status = DockStatus.AVAILABLE;
            _resourceIds = resourceIds ?? new List<ResourceID>();
            _allowedVesselTypeIds = allowedVesselTypeIds ?? new List<VesselTypeID>();
            _storageAreaIds = storageAreaIds ?? new List<StorageAreaID>();
        }

        // Update methods
        public void UpdateName(Name name) =>
            Name = name ?? throw new ArgumentNullException(nameof(name));

        public void UpdateDockside(Dockside dockside) =>
            Dockside = dockside ?? throw new ArgumentNullException(nameof(dockside));

        public void UpdateLocation(DockLocation location) =>
            Location = location ?? throw new ArgumentNullException(nameof(location));

        public void UpdateMaxTEU(MaxTEU maxTeu) =>
            MaxTEU = maxTeu ?? throw new ArgumentNullException(nameof(maxTeu));

        public void UpdateMaxDraft(MaxDraftMeters maxDraft) =>
            MaxDraft = maxDraft ?? throw new ArgumentNullException(nameof(maxDraft));

        public void UpdateLength(DockLength length) =>
            Length = length ?? throw new ArgumentNullException(nameof(length));

        public void UpdateDepth(DockDepth depth) =>
            Depth = depth ?? throw new ArgumentNullException(nameof(depth));

        public void UpdateStatus(DockStatus status) => Status = status;

        public bool IsAvailable() => Status == DockStatus.AVAILABLE;

        // Resource management methods
        public void AddResource(ResourceID resourceId)
        {
            if (resourceId == null)
                throw new ArgumentNullException(nameof(resourceId));

            if (!_resourceIds.Contains(resourceId))
            {
                _resourceIds.Add(resourceId);
            }
        }

        public void RemoveResource(ResourceID resourceId)
        {
            if (resourceId == null)
                throw new ArgumentNullException(nameof(resourceId));

            _resourceIds.Remove(resourceId);
        }

        public void SetResources(List<ResourceID> resourceIds)
        {
            _resourceIds = resourceIds ?? new List<ResourceID>();
        }

        public bool HasResource(ResourceID resourceId)
        {
            return _resourceIds.Contains(resourceId);
        }

        public List<ResourceID> GetResources()
        {
            return _resourceIds;
        }

        // Vessel type management methods
        public void AddAllowedVesselType(VesselTypeID vesselTypeId)
        {
            if (vesselTypeId == null)
                throw new ArgumentNullException(nameof(vesselTypeId));

            if (!_allowedVesselTypeIds.Contains(vesselTypeId))
            {
                _allowedVesselTypeIds.Add(vesselTypeId);
            }
        }

        public void RemoveAllowedVesselType(VesselTypeID vesselTypeId)
        {
            if (vesselTypeId == null)
                throw new ArgumentNullException(nameof(vesselTypeId));

            _allowedVesselTypeIds.Remove(vesselTypeId);
        }

        public void SetAllowedVesselTypes(List<VesselTypeID> vesselTypeIds)
        {
            _allowedVesselTypeIds = vesselTypeIds ?? new List<VesselTypeID>();
        }

        public bool IsVesselTypeAllowed(VesselTypeID vesselTypeId)
        {
            return _allowedVesselTypeIds.Contains(vesselTypeId);
        }

        // Storage area management methods
        public void AddStorageArea(StorageAreaID storageAreaId)
        {
            if (storageAreaId == null)
                throw new ArgumentNullException(nameof(storageAreaId));

            if (!_storageAreaIds.Contains(storageAreaId))
            {
                _storageAreaIds.Add(storageAreaId);
            }
        }

        public void RemoveStorageArea(StorageAreaID storageAreaId)
        {
            if (storageAreaId == null)
                throw new ArgumentNullException(nameof(storageAreaId));

            _storageAreaIds.Remove(storageAreaId);
        }

        public void SetStorageAreas(List<StorageAreaID> storageAreaIds)
        {
            _storageAreaIds = storageAreaIds ?? new List<StorageAreaID>();
        }

        public bool HasStorageArea(StorageAreaID storageAreaId)
        {
            return _storageAreaIds.Contains(storageAreaId);
        }

        public List<StorageAreaID> GetStorageAreas()
        {
            return _storageAreaIds;
        }
    }
}