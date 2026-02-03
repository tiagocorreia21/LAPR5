using Application.IServices;
using Domain.DTO.ShippingAgent;
using Domain.Factory;
using Domain.IRepository;
using Domain.Mapper;
using Domain.Model.Shared;
using Domain.Model.ShippingAgentRepresentative;

namespace Application.Services;

public class ShippingAgentRepresentativeService : IShippingAgentRepresentativeService
{
    private readonly IShippingAgentRepresentativeRepository _repo;
    
    public ShippingAgentRepresentativeService(IShippingAgentRepresentativeRepository repo)
    {
        _repo = repo;
    }
    
    public ShippingAgentRepresentativeDTO RegisterSar(ShippingAgentRepresentativeDTO dto)
    {
        var newSar = ShippingAgentRepresentativeFactory.BuildShippingAgentRepresentative(dto);

        var savedSar = _repo.AddAsync(newSar);
        
        var result = savedSar.Result;

        return ShippingAgentRepresentativeMapper.ToDto(result);
    }
    
    public IEnumerable<ShippingAgentRepresentativeDTO> GetAllSar()
    {
        IEnumerable<ShippingAgentRepresentative> sars = _repo.GetAllAsync().Result;
        
        List<ShippingAgentRepresentativeDTO> sarDtos = new List<ShippingAgentRepresentativeDTO>();
        
        foreach (var sar in sars)
        {
            sarDtos.Add(ShippingAgentRepresentativeMapper.ToDto(sar));
        }
        
        return sarDtos;
    }

    public void DeactivateSar(long id)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.Deactivate();
        
        _repo.UpdateById(sar);
    }
    
    public void ActivateSar(long id)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.Activate();
        
        _repo.UpdateById(sar);
    }

    public ShippingAgentRepresentativeDTO UpdateName(long id, string newName)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.UpdateName(new Name(newName));
        
        _repo.UpdateById(sar);

        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
    
    public ShippingAgentRepresentativeDTO UpdateEmail(long id, string newEmail)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.UpdateEmail(new Email(newEmail));
        
        _repo.UpdateById(sar);

        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
    
    public ShippingAgentRepresentativeDTO UpdatePhoneNumber(long id, string newPhoneNumber)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.UpdatePhoneNumber(new PhoneNumber(newPhoneNumber));
        
        _repo.UpdateById(sar);

        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
    
    public ShippingAgentRepresentativeDTO UpdateCitizenId(long id, string newCitizenId)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.UpdateCitizenId(new CitizenId(newCitizenId));
        
        _repo.UpdateById(sar);

        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
    
    public ShippingAgentRepresentativeDTO GetSarById(long id)
    {
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
    
    public IEnumerable<ShippingAgentRepresentativeDTO> GetSarByOrganizationId(long organizationId)
    {
        IEnumerable<ShippingAgentRepresentative> sars = _repo.GetAllAsync().Result
            .Where(sar => sar.ShippingAgentOrganizationId == organizationId);
        
        List<ShippingAgentRepresentativeDTO> sarDtos = new List<ShippingAgentRepresentativeDTO>();
        
        foreach (var sar in sars)
        {
            sarDtos.Add(ShippingAgentRepresentativeMapper.ToDto(sar));
        }
        
        return sarDtos;
    }

    public ShippingAgentRepresentativeDTO UpdateShippingAgentRepresentative(long id, ShippingAgentRepresentativeDTO dto)
    {
        
        if (!_repo.ExistsById(id))
        {
            throw new ArgumentException("Shipping Agent Representative with given ID does not exist.");
        }
        
        var sar = _repo.GetByIdAsync(id).Result;
        
        sar.UpdateName(new Name(dto.Name));
        sar.UpdateEmail(new Email(dto.Email));
        sar.UpdatePhoneNumber(new PhoneNumber(dto.PhoneNumber));
        sar.UpdateCitizenId(new CitizenId(dto.CitizenId));
        
        _repo.UpdateById(sar);

        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
    
    public ShippingAgentRepresentativeDTO GetSarByEmail(string email)
    {
        var sar = _repo.GetRepresentativeByEmail(email);
        
        if (sar == null)
        {
            throw new ArgumentException("Shipping Agent Representative with given email does not exist.");
        }
        
        return ShippingAgentRepresentativeMapper.ToDto(sar);
    }
}
