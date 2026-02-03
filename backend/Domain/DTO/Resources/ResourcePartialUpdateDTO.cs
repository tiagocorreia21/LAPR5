using TodoApi.Models.FisicalResources;

namespace Domain.DTO.Resources
{
    public class ResourcePartialUpdateDTO
    {
        public string? Description { get; set; }
        public double? ConfigTime { get; set; }
        public ResourceStatus? Status { get; set; }

        public ResourcePartialUpdateDTO() { }

        public ResourcePartialUpdateDTO(string? description, double? configTime, ResourceStatus? status)
        {
            Description = description;
            ConfigTime = configTime;
            Status = status;
        }
    }
}

