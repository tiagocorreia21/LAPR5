﻿using Domain.IRepository;
using Microsoft.EntityFrameworkCore;
using Domain.Model.VesselVisitNotification;

namespace DataModel.Repository;

public class VesselVisitNotificationRepository : BaseRepository<VisitNotification, VisitNotificationID>, IVesselVisitNotificationRepository
{
    public VesselVisitNotificationRepository(AbsanteeContext context) : base(context.VisitNotifications)
    {
    }

    public new async Task<List<VisitNotification>> GetAllAsync()
    {
        // Value objects (Volume, RejectionReason, VesselRecordId, ShippingAgentRepresentativeId) são carregados automaticamente (HasConversion)
        // Owned entities (CrewInfo, ETA, ETD) são carregados automaticamente
        // SafetyOfficers (OwnsMany) é carregado automaticamente
        // As foreign keys (VesselRecordId, ShippingAgentRepresentativeId) são carregadas como propriedades simples
        return await this.Objs
            .Include(v => v.CrewInfo)
            .Include(v => v.ETA)
            .Include(v => v.ETD)
            .ToListAsync();
    }

    public async Task<VisitNotification?> GetByIdAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
            return null;

        if (!Guid.TryParse(id, out var guid))
            return null;

        var visitId = new VisitNotificationID(guid);

        return await this.Objs
            .Include(v => v.CrewInfo)
            .Include(v => v.ETA)
            .Include(v => v.ETD)
            .FirstOrDefaultAsync(x => visitId.Equals(x.Id));
    }

    public async Task<bool> ExistsByIdAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
            return false;

        if (!Guid.TryParse(id, out var guid))
            return false;

        var visitId = new VisitNotificationID(guid);

        return await this.Objs.AnyAsync(v => visitId.Equals(v.Id));
    }

    public async Task AddAsync(VisitNotification visitNotification)
    {
        await base.AddAsync(visitNotification);
    }

    public void Remove(VisitNotification visitNotification)
    {
        base.Remove(visitNotification);
    }

    public new async Task<VisitNotification> GetByIdAsync(VisitNotificationID id)
    {
        return await this.Objs
            .Include(v => v.CrewInfo)
            .Include(v => v.ETA)
            .Include(v => v.ETD)
            .FirstOrDefaultAsync(x => id.Equals(x.Id));
    }

    public new async Task<List<VisitNotification>> GetByIdsAsync(List<VisitNotificationID> ids)
    {
        return await this.Objs
            .Include(v => v.CrewInfo)
            .Include(v => v.ETA)
            .Include(v => v.ETD)
            .Where(x => ids.Contains(x.Id))
            .ToListAsync();
    }
}

