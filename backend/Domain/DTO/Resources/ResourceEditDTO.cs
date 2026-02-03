using TodoApi.Models.Qualification;
using TodoApi.Models.FisicalResources;

namespace Domain.DTO
{
    public class ResourceEditDTO
    {
        public string? Description { get; set; }
        public List<string>? Qualifications { get; set; }
        public ResourceStatus? ResourceStatus { get; set; }
        public ResourceType? ResourceType { get; set; }
        public ConfigTime? ConfigTime { get; set; }
        public OperationalCapacity? OperationalCapacity { get; set; }

        public ResourceEditDTO() { }

        public ResourceEditDTO(
            string? description,
            List<string>? qualifications,
            ResourceStatus? resourceStatus,
            ResourceType? resourceType,
            ConfigTime? configTime,
            OperationalCapacity? operationalCapacity)
        {
            Description = description;
            Qualifications = qualifications;
            ResourceStatus = resourceStatus;
            ResourceType = resourceType;
            ConfigTime = configTime;
            OperationalCapacity = operationalCapacity;
        }
    }
}

