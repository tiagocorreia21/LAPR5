﻿using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.DTO;
using Application.IServices;
using Domain.DTO;
using TodoApi.Models.FisicalResources;
using DDDSample1.Domain.Shared;
using Domain.DTO.Resources;
using Domain.IRepository;
using TodoApi.Models.Qualification;
using TodoApi.Models.Shared;

namespace Application.Services
{
    public class ResourceService : IResourceService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IResourceRepository _repo;
        private readonly IQualificationRepository _qualificationRepo;

        public ResourceService(IUnitOfWork unitOfWork, IResourceRepository repo, IQualificationRepository qualificationRepo)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _qualificationRepo = qualificationRepo;
        }
            
    private async Task<List<ResourceDTO>> MapToDtoListAsync(List<Resource> resources)
    {
        var dtoList = new List<ResourceDTO>();
        foreach (var resource in resources)
        {
            dtoList.Add(await MapToDtoAsync(resource));
        }
        return dtoList;
    }

    private async Task<ResourceDTO> MapToDtoAsync(Resource r)
    {
        var qualificationCodes = new List<string>();
        foreach (var qualId in r.GetQualifications() ?? new List<QualificationId>())
        {
            var qual = await _qualificationRepo.GetByIdAsync(qualId.AsString());
            if (qual != null)
            {
                qualificationCodes.Add(qual.QualificationCode.Code);
            }
        }

        return new ResourceDTO(
            r.Id,
            r.Description ?? string.Empty,
            qualificationCodes, // Pass codes instead of IDs
            r.GetResourceType(),
            r.GetResourceStatus(),
            r.GetConfigTime(),
            r.GetOperationalCapacity()
        );
    }
            
                    public async Task<List<ResourceDTO>> GetAllResourceAsync()
                    {
                        var list = await _repo.GetAllAsync();
                        return await MapToDtoListAsync(list.ToList());
                    }
            
    public async Task<ResourceDTO?> GetResourceByIdAsync(ResourceID id)
    {
        var res = await _repo.GetByIdAsync(id.AsString());
        if (res == null) return null;
        return await MapToDtoAsync(res);
    }

    public async Task<ResourceDTO?> GetResourceByStatusAsync(ResourceStatus status)
    {
        var all = await _repo.GetAllAsync();
        var match = all.FirstOrDefault(r => r.GetResourceStatus() == status);
        return match == null ? null : await MapToDtoAsync(match);
    }

    public async Task<ResourceDTO?> GetResourceByAsync(ResourceType type, ResourceStatus status)
    {
        var all = await _repo.GetAllAsync();
        var match = all.FirstOrDefault(r =>
            r.GetResourceType() == type &&
            r.GetResourceStatus() == status);
        return match == null ? null : await MapToDtoAsync(match);
    }
            
            public async Task<ResourceDTO> CreateResourceAsync(ResourceDTO dto)
            {
                try
                {
                    // Convert qualification codes (strings) to QualificationId objects
                    var qualifications = new List<QualificationId>();
                    if (dto.Qualifications != null && dto.Qualifications.Count > 0)
                    {
                        foreach (var qualCode in dto.Qualifications)
                        {
                            if (!string.IsNullOrWhiteSpace(qualCode))
                            {
                                try
                                {
                                    // Get the qualification by its code
                                    var qualification = await _qualificationRepo.GetByCodeAsync(qualCode);
                                    if (qualification != null)
                                    {
                                        qualifications.Add(qualification.Id);
                                    }
                                }
                                catch
                                {
                                    // Skip invalid qualification codes
                                }
                            }
                        }
                    }

                    var configTime = new ConfigTime(dto.ConfigTime);
                    var operationalCapacity = new OperationalCapacity(dto.OperationalCapacity ?? string.Empty);
        
                    // Use the ID from DTO if provided, otherwise create new ResourceID
                    ResourceID resourceId;
                    if (!string.IsNullOrWhiteSpace(dto.Id))
                    {
                        resourceId = new ResourceID(dto.Id);
                        
                        // Check if resource already exists
                        var existingResource = await _repo.GetByIdAsync(resourceId.AsString());
                        if (existingResource != null)
                        {
                            throw new BusinessRuleValidationException("A resource with this identifier already exists.");
                        }
                    }
                    else
                    {
                        resourceId = new ResourceID(Guid.NewGuid());
                    }
                    
                    var resource = new Resource(
                        resourceId,
                        qualifications,
                        null,
                        dto.ResourceType,
                        dto.Status,
                        configTime,
                        operationalCapacity,
                        dto.Description ?? string.Empty
                    );
        
                    await _repo.AddAsync(resource);
                    await _unitOfWork.CommitAsync();
        
                    return await MapToDtoAsync(resource);
                }
                catch (Exception ex)
                {
                    var innerMessage = ex.InnerException?.Message ?? "No inner exception";
                    throw new BusinessRuleValidationException($"Error creating resource: {ex.Message}. Inner: {innerMessage}");
                }
            }
            
                    public async Task<ResourceDTO> UpdateResourceAsync(ResourceDTO existingResource, ResourceDTO dto)
                    {
                        if (existingResource == null) throw new BusinessRuleValidationException("Resource not found.");
            
                        var resDomain = await _repo.GetByIdAsync(existingResource.Id);
                        if (resDomain == null) throw new BusinessRuleValidationException("Resource not found.");
            
                        if (dto.Qualifications != null)
                        {
                            var current = resDomain.GetQualifications().ToList();
                            foreach (var q in current)
                                resDomain.RemoveQualification(q);
            
                            // dto.Qualifications contains string codes, convert to QualificationId objects
                            foreach (var qualCode in dto.Qualifications)
                            {
                                if (!string.IsNullOrWhiteSpace(qualCode))
                                {
                                    try
                                    {
                                        var qualification = await _qualificationRepo.GetByCodeAsync(qualCode);
                                        if (qualification != null)
                                        {
                                            resDomain.AddQualification(qualification.Id);
                                        }
                                    }
                                    catch { /* Skip invalid qualification codes */ }
                                }
                            }
                        }
                        
                        if (dto.Description != null && dto.Description != string.Empty)
                            resDomain.ChangeDescription(dto.Description);
            
                        if (dto.Status != ResourceStatus.AVAILABLE)
                            resDomain.UpdateStatus(dto.Status);
            
                        if (dto.ResourceType != ResourceType.STS_CRANE)
                            resDomain.ChangeType(dto.ResourceType);
            
                        if (dto.ConfigTime > 0)
                            resDomain.ChangeConfigTime(new ConfigTime(dto.ConfigTime));
            
                        if (dto.OperationalCapacity != null && dto.OperationalCapacity != string.Empty)
                            resDomain.SetOperationalCapacity(new OperationalCapacity(dto.OperationalCapacity));
            
                        await _unitOfWork.CommitAsync();
            
                        return await MapToDtoAsync(resDomain);
                    }

                    public async Task<ResourceDTO> UpdateResourcePartialAsync(ResourceID id, Domain.DTO.Resources.ResourcePartialUpdateDTO dto)
                    {
                        var resDomain = await _repo.GetByIdAsync(id.AsString());
                        if (resDomain == null) throw new BusinessRuleValidationException("Resource not found.");

                        if (dto.Description != null)
                            resDomain.ChangeDescription(dto.Description);

                        if (dto.ConfigTime.HasValue)
                            resDomain.ChangeConfigTime(new ConfigTime(dto.ConfigTime.Value));

                        if (dto.Status.HasValue)
                            resDomain.UpdateStatus(dto.Status.Value);

                        await _unitOfWork.CommitAsync();

                        return await MapToDtoAsync(resDomain);
                    }
            
                    public async Task DeleteResourceAsync(ResourceDTO resource)
                    {
                        if (resource == null) throw new BusinessRuleValidationException("Resource not found.");
            
                        var resDomain = await _repo.GetByIdAsync(resource.Id);
                        if (resDomain == null) throw new BusinessRuleValidationException("Resource not found.");
            
                        // soft-delete via inactivate (se disponível no domínio)
                        resDomain.Inactivate();
                        await _unitOfWork.CommitAsync();
                    }
            
                    public async Task<List<ResourceDTO>> SearchResourcesAsync(string? code, string? description, ResourceType? type, ResourceStatus? status)
                    {
                        var all = await _repo.GetAllAsync();
                        var filtered = all.AsEnumerable();
            
                        if (!string.IsNullOrWhiteSpace(code))
                            filtered = filtered.Where(r => r.ResourceId.AsString().Contains(code, StringComparison.OrdinalIgnoreCase));
                        
            
                        if (type.HasValue)
                            filtered = filtered.Where(r => r.GetResourceType() == type.Value);
            
                        if (status.HasValue)
                            filtered = filtered.Where(r => r.GetResourceStatus() == status.Value);
            
                        return await MapToDtoListAsync(filtered.ToList());
                    }

                    public async Task<bool> RemoveQualificationAsync(ResourceID resourceId, string qualificationCode)
                    {
                        if (resourceId == null)
                            throw new BusinessRuleValidationException("Resource ID cannot be null");

                        if (string.IsNullOrWhiteSpace(qualificationCode))
                            throw new BusinessRuleValidationException("Qualification code cannot be empty");

                        var resource = await _repo.GetByIdAsync(resourceId.AsString());
                        if (resource == null)
                            throw new BusinessRuleValidationException("Resource not found");

                        try
                        {
                            // Get the qualification by its code
                            var qualification = await _qualificationRepo.GetByCodeAsync(qualificationCode);
                            if (qualification == null)
                                throw new BusinessRuleValidationException($"Qualification '{qualificationCode}' not found");

                            var qualificationId = qualification.Id;
                            
                            if (!resource.GetQualifications().Contains(qualificationId))
                                throw new BusinessRuleValidationException("Resource does not have this qualification");

                            resource.RemoveQualification(qualificationId);
                            await _unitOfWork.CommitAsync();

                            return true;
                        }
                        catch (BusinessRuleValidationException)
                        {
                            throw;
                        }
                        catch (Exception ex)
                        {
                            throw new BusinessRuleValidationException($"Error removing qualification: {ex.Message}");
                        }
                    }
                }
            }