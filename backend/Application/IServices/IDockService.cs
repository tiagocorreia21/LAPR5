using Domain.DTO.Dock;
using Domain.Model.Dock;

namespace Application.IServices;

public interface IDockService
{
    Task<List<DockDto>> GetAllDocksAsync();
    Task<DockDto?> GetDockByIdAsync(DockID id);
    Task<DockDto> CreateDockAsync(DockDto dto);
    Task<DockDto> UpdateDockAsync(DockDto existingDock, DockEditDto dto);
    Task DeleteDockAsync(DockDto dock);
    Task<List<DockDto>> SearchDocksAsync(string? name, string? vesselType, string? location);
}