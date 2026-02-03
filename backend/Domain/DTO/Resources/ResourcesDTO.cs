﻿using System.Text.Json.Serialization;
using TodoApi.Models.FisicalResources;
using TodoApi.Models.Qualification;

namespace Domain.DTO.Resources
{
    public class ResourceDTO
    {
        public string? Id { get; set; }
        public string Description { get; set; }
        public List<string> Qualifications { get; set; }

        public ResourceType ResourceType { get; set; }
        
        public ResourceStatus Status { get; set; }

        public double ConfigTime { get; set; }

        public string OperationalCapacity { get; set; }

        [JsonConstructor]
        public ResourceDTO()
        {
            Qualifications = new List<string>();
            Description = string.Empty;
            ConfigTime = 0.0;
            OperationalCapacity = string.Empty;
            Status = ResourceStatus.AVAILABLE;
        }

        // Constructor for creating from domain model (used by Service layer)
        public ResourceDTO(
            ResourceID id, 
            string description, 
            List<QualificationId> qualifications, 
            ResourceType resourceType,
            ResourceStatus status,
            ConfigTime configTime, 
            OperationalCapacity operationalCapacity)
        {
            Id = id?.AsString();
            Description = description;
            Qualifications = qualifications?.Select(q => q.AsString()).ToList() ?? new List<string>();
            ResourceType = resourceType;
            Status = status;
            ConfigTime = configTime.configTime;
            OperationalCapacity = operationalCapacity.operationalCapacity;
        }

        // Constructor for creating with qualification codes
        public ResourceDTO(
            ResourceID id, 
            string description, 
            List<string> qualificationCodes, 
            ResourceType resourceType,
            ResourceStatus status,
            ConfigTime configTime, 
            OperationalCapacity operationalCapacity)
        {
            Id = id?.AsString();
            Description = description;
            Qualifications = qualificationCodes ?? new List<string>();
            ResourceType = resourceType;
            Status = status;
            ConfigTime = configTime.configTime;
            OperationalCapacity = operationalCapacity.operationalCapacity;
        }
    }
}
