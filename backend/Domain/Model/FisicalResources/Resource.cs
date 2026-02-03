﻿using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using DDDSample1.Domain.Shared;
using TodoApi.Models.Qualification;
using TodoApi.Models.Shared;

namespace TodoApi.Models.FisicalResources;

public class Resource : Entity<ResourceID>, IAggregateRoot
{
    
    public ResourceID ResourceId { get; set;}
    private List<QualificationId> _qualifications;

    public List<QualificationId> Qualifications
    {
        get{return _qualifications;} 
        private set{_qualifications = value;}
    }
    
    public OperationalWeeklyWindow OperationalWindow { get; private set; } 
    
    public ResourceStatus Status { get; private set; }  = ResourceStatus.AVAILABLE;
    public ResourceType Type { get; private set; }

    public ConfigTime ConfigTime { get; private set; } 
    
  
    


    public OperationalCapacity OperationalCapacity { get; private set; }

    public string Description { get; private set; } = string.Empty;

    // Domain value objects (decoupled from API DTOs)

    protected Resource() { }

    public Resource(
        ResourceID resourceId,
        List<QualificationId>? qualifications,
        OperationalWeeklyWindow? operationalWindow,
        ResourceType type,
        ResourceStatus status,
        ConfigTime configTime,
        OperationalCapacity operationalCapacity,
        string description = "")
    {
        Id = resourceId;
        _qualifications = qualifications ?? new List<QualificationId>();
        OperationalWindow = operationalWindow ?? new OperationalWeeklyWindow();
        Status = status;
        Type = type;
        ConfigTime = configTime;
        OperationalCapacity = operationalCapacity;
        Description = description ?? string.Empty;
    }  
    
    public Resource(
        List<QualificationId>? qualifications,
        OperationalWeeklyWindow? operationalWindow,
        ResourceType type,
        ResourceStatus status,
        ConfigTime configTime,
        OperationalCapacity operationalCapacity,
        string description = "")
    {
        Id = new ResourceID(Guid.NewGuid());
        _qualifications = qualifications ?? new List<QualificationId>();
        OperationalWindow = operationalWindow ?? new OperationalWeeklyWindow();
        Status = status;
        Type = type;
        ConfigTime = configTime;
        OperationalCapacity = operationalCapacity;
        Description = description ?? string.Empty;
    }
    
    // Manegement of qualifications
    public void AddQualification(QualificationId qualificationId)
    {
        if (qualificationId == null) throw new ArgumentNullException(nameof(qualificationId));
        _qualifications.Add(qualificationId);
    }

    public void RemoveQualification(QualificationId qualificationId)
    {
        if (qualificationId == null) throw new ArgumentNullException(nameof(qualificationId));
        _qualifications.Remove(qualificationId);
    }
    
public List<QualificationId> GetQualifications()
{
    return _qualifications;
}
    
    // Update status
    public void UpdateStatus(ResourceStatus status)
    {
        Status = status;
    }

    public void Inactivate()
    {
        Status = ResourceStatus.UNAVAILABLE;
    }

    public ResourceStatus GetResourceStatus()
    {
        return Status;
    }
    // Change Type and ConfigTime
    public void ChangeType(ResourceType type)
    {
        Type = type;
    }

    public ResourceType GetResourceType()
    {
        return Type;
    }

    public void ChangeConfigTime(ConfigTime configTime)
    {
        ConfigTime = configTime;
    }

    public ConfigTime GetConfigTime()
    {
        return ConfigTime;
    }
    
    // Change Operational Capacity
    public void SetOperationalCapacity(OperationalCapacity operationalCapacity)
    {
        OperationalCapacity = operationalCapacity;
    }
    public OperationalCapacity GetOperationalCapacity()
    {
        return OperationalCapacity;
    }

    // Change Description
    public void ChangeDescription(string description)
    {
        Description = description ?? string.Empty;
    }

    public string GetDescription()
    {
        return Description;
    }
}

