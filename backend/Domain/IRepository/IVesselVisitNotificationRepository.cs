namespace Domain.IRepository;

using Domain.Model.VesselVisitNotification;

public interface IVesselVisitNotificationRepository
{
    Task<List<VisitNotification>> GetAllAsync();
    Task<VisitNotification?> GetByIdAsync(string id);
    Task<bool> ExistsByIdAsync(string id);
    Task AddAsync(VisitNotification visitNotification);
    void Remove(VisitNotification visitNotification);
}

