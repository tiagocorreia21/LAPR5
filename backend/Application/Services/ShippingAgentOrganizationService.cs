using Application.IServices;
using DataModel.Mapper;
using Domain.DTO.ShippingAgent;
using Domain.Factory;
using Domain.IRepository;
using Domain.Mapper;
using Domain.Model.ShippingAgentOrganization;

namespace Application.Services;

public class ShippingAgentOrganizationService : IShippingAgentOrganizationService
{
    private readonly IShippingAgentOrganizationRepository _repo;
    
    public ShippingAgentOrganizationService(IShippingAgentOrganizationRepository shippingAgentOrganizationRepository)
    {
        _repo = shippingAgentOrganizationRepository;
    }
    
    public ShippingAgentOrganizationDTO RegisterShippingAgentOrganization(ShippingAgentOrganizationDTO dto)
    {
        var newSao = ShippingAgentOrganizationFactory.BuildShippingAgentOrganization(dto);
        
        var savedSao = _repo.AddAsync(newSao);

        return ShippingAgentOrganizationMapper.ToDto(savedSao);
    }
    
    public IEnumerable<ShippingAgentOrganizationDTO> GetAllShippingAgentOrganizations()
    {
        Task<IEnumerable<ShippingAgentOrganization>> organizations = _repo.GetAllWithRepresentativesAsync();

        IEnumerable<ShippingAgentOrganizationDTO> result = ShippingAgentOrganizationMapper.ToDto(organizations);
        
        return result;
    }
}
