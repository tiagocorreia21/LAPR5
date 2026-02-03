﻿using Application.DTO;
using Domain.DTO;
using Domain.DTO;
using TodoApi.Models.FisicalResources;
using Domain.DTO.Resources;

namespace Application.IServices;

public interface IResourceService
{
    Task<List<ResourceDTO>> GetAllResourceAsync();
    Task<ResourceDTO?> GetResourceByIdAsync(ResourceID id);
    Task<ResourceDTO?> GetResourceByStatusAsync(ResourceStatus status);
    Task<ResourceDTO?> GetResourceByAsync(ResourceType type, ResourceStatus status);

    Task<ResourceDTO> CreateResourceAsync(ResourceDTO dto);
    Task<ResourceDTO> UpdateResourceAsync(ResourceDTO existingResource, ResourceDTO dto);
    Task<ResourceDTO> UpdateResourcePartialAsync(ResourceID id, Domain.DTO.Resources.ResourcePartialUpdateDTO dto);
    Task DeleteResourceAsync(ResourceDTO resource);

    Task<List<ResourceDTO>> SearchResourcesAsync(string? code, string? description, ResourceType? type, ResourceStatus? status);
    Task<bool> RemoveQualificationAsync(ResourceID resourceId, string qualificationCode);
}