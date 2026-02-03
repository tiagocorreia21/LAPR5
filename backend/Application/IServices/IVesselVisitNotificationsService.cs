using Domain.DTO.VesselVisitNotification;
using Domain.Model.VesselVisitNotification;
using Domain.Model.Dock;

namespace Application.IServices;

public interface IVesselVisitNotificationsService
{
    Task<List<VisitNotificationDto>> GetAllVisitNotificationsAsync();
    Task<VisitNotificationDto?> GetVisitNotificationByIdAsync(VisitNotificationID id);
    Task<VisitNotificationDto> CreateVisitNotificationAsync(VisitNotificationDto dto);
    Task<VisitNotificationDto> UpdateVisitNotificationAsync(VisitNotificationDto existingVisit, VisitNotificationEditDto dto);
    Task DeleteVisitNotificationAsync(VisitNotificationDto visitDto);
    Task<VisitNotificationDto> ApproveVisitNotificationAsync(VisitNotificationID id, DockID dockId, string officerId);
    Task<VisitNotificationDto> RejectVisitNotificationAsync(VisitNotificationID id, string rejectionReason, string officerId);
    Task<VisitNotificationDto> SubmitForApprovalAsync(VisitNotificationID id);
    Task<VisitNotificationDto> ResetToPendingAsync(VisitNotificationID id, string officerId);
    Task<VisitNotificationDto> ScheduleVisitNotificationAsync(VisitNotificationID id);
    Task<List<VisitNotificationDto>> SearchVisitNotificationsAsync(VisitStatus? status, DateTime? startDate, DateTime? endDate);
    Task<List<VisitNotificationDto>> GetMyVisitNotificationsStatusAsync();
}

