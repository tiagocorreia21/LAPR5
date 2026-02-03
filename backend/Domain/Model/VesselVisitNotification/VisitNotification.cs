using DDDSample1.Domain.Shared;
using Domain.Model.CargoManifest;
using Domain.Model.Dock;
using Domain.Model.Vessel;
using Domain.Model.ShippingAgentRepresentative;

namespace Domain.Model.VesselVisitNotification;

using System;
using System.Collections.Generic;

/// <summary>
/// Represents a vessel visit notification aggregate root.
/// Contains all information about a vessel's planned visit including crew, cargo, and schedule.
/// </summary>
public class VisitNotification : Entity<VisitNotificationID>, IAggregateRoot
{
    public VisitStatus Status { get; private set; }
    public Volume? Volume { get; private set; }
    public CrewInfo CrewInfo { get; private set; }
    public ETA ETA { get; private set; }
    public ETD? ETD { get; private set; }
    public RejectionReason? RejectionReason { get; private set; }
    public CargoManifestID? CargoManifestId { get; private set; }
    public DockID? AssignedDockId { get; private set; }
    
    // New foreign key references
    public VesselRecordID VesselRecordId { get; private set; }
    //public ShippingAgentRepresentativeID ShippingAgentRepresentativeId { get; private set; }
    
    private List<DecisionLog> _decisionLogs = new List<DecisionLog>();
    public IReadOnlyCollection<DecisionLog> DecisionLogs => _decisionLogs.AsReadOnly();

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// </summary>
    protected VisitNotification() 
    {
        _decisionLogs = new List<DecisionLog>();
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="VisitNotification"/> class with a generated ID.
    /// Status is automatically set to IN_PROGRESS (SAR is creating/editing the notification).
    /// </summary>
    /// <param name="crewInfo">Crew information (required, cannot be null).</param>
    /// <param name="eta">Estimated Time of Arrival (required, cannot be null).</param>
    /// <param name="vesselRecordId">Vessel Record ID (required, cannot be null).</param>
    /// <param name="shippingAgentRepresentativeId">Shipping Agent Representative ID (required, cannot be null).</param>
    /// <param name="volume">Volume of containers (optional, can be null).</param>
    /// <param name="etd">Estimated Time of Departure (optional, can be null).</param>
    /// <param name="cargoManifestId">Cargo Manifest ID (optional, can be null).</param>
    /// <exception cref="ArgumentNullException">Thrown when crewInfo, eta, vesselRecordId, or shippingAgentRepresentativeId is null.</exception>
    public VisitNotification(
        CrewInfo crewInfo,
        ETA eta,
        VesselRecordID vesselRecordId,
        ShippingAgentRepresentativeID shippingAgentRepresentativeId,
        Volume? volume = null,
        ETD? etd = null,
        CargoManifestID? cargoManifestId = null)
    {
        Id = new VisitNotificationID(Guid.NewGuid());
        CrewInfo = crewInfo ?? throw new ArgumentNullException(nameof(crewInfo), "CrewInfo cannot be null.");
        ETA = eta ?? throw new ArgumentNullException(nameof(eta), "ETA cannot be null.");
        VesselRecordId = vesselRecordId ?? throw new ArgumentNullException(nameof(vesselRecordId), "VesselRecordId cannot be null.");
        //ShippingAgentRepresentativeId = shippingAgentRepresentativeId ?? throw new ArgumentNullException(nameof(shippingAgentRepresentativeId), "ShippingAgentRepresentativeId cannot be null.");
        Volume = volume;
        ETD = etd;
        CargoManifestId = cargoManifestId;
        Status = VisitStatus.IN_PROGRESS; // Always starts as IN_PROGRESS for SAR to complete
        RejectionReason = null; // Always null when created
        _decisionLogs = new List<DecisionLog>();
    }

    /// <summary>
    /// Initializes a new instance of the <see cref="VisitNotification"/> class with a specified ID.
    /// Status is automatically set to IN_PROGRESS (SAR is creating/editing the notification).
    /// </summary>
    /// <param name="id">The visit notification ID.</param>
    /// <param name="crewInfo">Crew information (required, cannot be null).</param>
    /// <param name="eta">Estimated Time of Arrival (required, cannot be null).</param>
    /// <param name="vesselRecordId">Vessel Record ID (required, cannot be null).</param>
    /// <param name="shippingAgentRepresentativeId">Shipping Agent Representative ID (required, cannot be null).</param>
    /// <param name="volume">Volume of containers (optional, can be null).</param>
    /// <param name="etd">Estimated Time of Departure (optional, can be null).</param>
    /// <param name="cargoManifestId">Cargo Manifest ID (optional, can be null).</param>
    /// <exception cref="ArgumentNullException">Thrown when id, crewInfo, eta, vesselRecordId, or shippingAgentRepresentativeId is null.</exception>
    public VisitNotification(
        VisitNotificationID id,
        CrewInfo crewInfo,
        ETA eta,
        VesselRecordID vesselRecordId,
        Volume? volume = null,
        ETD? etd = null,
        CargoManifestID? cargoManifestId = null)
    {
        Id = id ?? throw new ArgumentNullException(nameof(id));
        CrewInfo = crewInfo ?? throw new ArgumentNullException(nameof(crewInfo), "CrewInfo cannot be null.");
        ETA = eta ?? throw new ArgumentNullException(nameof(eta), "ETA cannot be null.");
        VesselRecordId = vesselRecordId ?? throw new ArgumentNullException(nameof(vesselRecordId), "VesselRecordId cannot be null.");
        Volume = volume;
        ETD = etd;
        CargoManifestId = cargoManifestId;
        Status = VisitStatus.IN_PROGRESS; // Always starts as IN_PROGRESS for SAR to complete
        RejectionReason = null; // Always null when created
        _decisionLogs = new List<DecisionLog>();
    }

    // Update methods

    /// <summary>
    /// Associates a cargo manifest with this visit notification.
    /// Can only be set once - cannot be changed after being set.
    /// </summary>
    /// <param name="cargoManifestId">The cargo manifest ID to associate.</param>
    /// <exception cref="ArgumentNullException">Thrown when cargoManifestId is null.</exception>
    /// <exception cref="InvalidOperationException">Thrown when trying to change an already set manifest.</exception>
    public void AssociateCargoManifest(CargoManifestID cargoManifestId)
    {
        if (cargoManifestId == null)
            throw new ArgumentNullException(nameof(cargoManifestId), "Cargo manifest ID cannot be null.");

        if (CargoManifestId != null)
            throw new InvalidOperationException("Cargo manifest is already associated and cannot be changed.");

        CargoManifestId = cargoManifestId;
    }

    /// <summary>
    /// Updates the crew information.
    /// </summary>
    /// <param name="crewInfo">The new crew information.</param>
    /// <exception cref="ArgumentNullException">Thrown when crewInfo is null.</exception>
    public void UpdateCrewInfo(CrewInfo crewInfo) =>
        CrewInfo = crewInfo ?? throw new ArgumentNullException(nameof(crewInfo), "CrewInfo cannot be null.");

    /// <summary>
    /// Updates the estimated time of arrival.
    /// </summary>
    /// <param name="eta">The new ETA.</param>
    /// <exception cref="ArgumentNullException">Thrown when eta is null.</exception>
    public void UpdateETA(ETA eta) =>
        ETA = eta ?? throw new ArgumentNullException(nameof(eta), "ETA cannot be null.");

    /// <summary>
    /// Updates the volume (can be set to null).
    /// </summary>
    /// <param name="volume">The new volume or null.</param>
    public void UpdateVolume(Volume? volume) => Volume = volume;

    /// <summary>
    /// Updates the estimated time of departure (can be set to null).
    /// </summary>
    /// <param name="etd">The new ETD or null.</param>
    public void UpdateETD(ETD? etd) => ETD = etd;

    /// <summary>
    /// Approves the visit notification with dock assignment and audit logging.
    /// Clears any rejection reason and sets status to APPROVED.
    /// </summary>
    /// <param name="dockId">The dock ID to assign to this visit (required).</param>
    /// <param name="officerId">The ID of the officer approving the visit (required for audit).</param>
    /// <exception cref="ArgumentNullException">Thrown when dockId or officerId is null.</exception>
    /// <exception cref="ArgumentException">Thrown when officerId is empty or whitespace.</exception>
    public void Approve(DockID dockId, string officerId)
    {
        if (dockId == null)
            throw new ArgumentNullException(nameof(dockId), "Dock ID is required when approving a visit.");
        
        if (string.IsNullOrWhiteSpace(officerId))
            throw new ArgumentException("Officer ID is required for audit logging.", nameof(officerId));

        Status = VisitStatus.APROVED;
        AssignedDockId = dockId;
        RejectionReason = null; // Clear rejection reason when approved
        
        // Add audit log
        _decisionLogs.Add(new DecisionLog(officerId, DecisionOutcome.APPROVED, $"Assigned to dock {dockId.AsString()}"));
    }

    /// <summary>
    /// Rejects the visit notification with a reason and audit logging.
    /// </summary>
    /// <param name="reason">The reason for rejection (required).</param>
    /// <param name="officerId">The ID of the officer rejecting the visit (required for audit).</param>
    /// <exception cref="ArgumentNullException">Thrown when reason is null.</exception>
    /// <exception cref="ArgumentException">Thrown when officerId is empty or whitespace.</exception>
    public void Reject(RejectionReason reason, string officerId)
    {
        if (reason == null)
            throw new ArgumentNullException(nameof(reason), "Rejection reason is required when rejecting a visit.");
        
        if (string.IsNullOrWhiteSpace(officerId))
            throw new ArgumentException("Officer ID is required for audit logging.", nameof(officerId));
        
        Status = VisitStatus.REJECTED;
        RejectionReason = reason;
        
        // Add audit log
        _decisionLogs.Add(new DecisionLog(officerId, DecisionOutcome.REJECTED, reason.Value));
    }

    /// <summary>
    /// Schedules the visit notification.
    /// Clears any rejection reason.
    /// </summary>
    public void Schedule()
    {
        Status = VisitStatus.SCHEDULED;
        RejectionReason = null;
    }

    /// <summary>
    /// Marks the visit as in progress.
    /// </summary>
    public void StartProgress()
    {
        Status = VisitStatus.IN_PROGRESS;
    }

    /// <summary>
    /// Submits the visit notification for Port Authority approval.
    /// Changes status from IN_PROGRESS to SUBMITTED.
    /// </summary>
    /// <exception cref="InvalidOperationException">Thrown when notification is not in IN_PROGRESS status.</exception>
    public void SubmitForApproval()
    {
        if (Status != VisitStatus.IN_PROGRESS)
            throw new InvalidOperationException("Only notifications in IN_PROGRESS status can be submitted for approval.");
        
        // Validate that required information is complete
        if (CrewInfo == null)
            throw new InvalidOperationException("Cannot submit: crew information is required.");
        
        if (ETA == null)
            throw new InvalidOperationException("Cannot submit: estimated time of arrival is required.");
        
        Status = VisitStatus.SUBMITTED;
    }

    /// <summary>
    /// Marks the visit as completed.
    /// </summary>
    public void Complete()
    {
        Status = VisitStatus.COMPLETED;
    }

    /// <summary>
    /// Cancels the visit notification.
    /// </summary>
    public void Cancel()
    {
        Status = VisitStatus.CANCELLED;
    }

    /// <summary>
    /// Resets the visit notification back to PENDING status with audit logging.
    /// Clears rejection reason and dock assignment.
    /// Typically used when a rejected visit needs to be reconsidered.
    /// </summary>
    /// <param name="officerId">The ID of the officer resetting the visit (required for audit).</param>
    /// <exception cref="ArgumentException">Thrown when officerId is empty or whitespace.</exception>
    public void ResetToPending(string officerId)
    {
        if (string.IsNullOrWhiteSpace(officerId))
            throw new ArgumentException("Officer ID is required for audit logging.", nameof(officerId));
        
        Status = VisitStatus.PENDING;
        RejectionReason = null; // Clear rejection reason when resetting to pending
        AssignedDockId = null; // Clear dock assignment if any
        
        // Add audit log
        _decisionLogs.Add(new DecisionLog(officerId, DecisionOutcome.PENDING, "Visit reset to pending for reconsideration"));
    }

    /// <summary>
    /// Checks if the visit is in PENDING status.
    /// </summary>
    /// <returns>True if status is PENDING; otherwise, false.</returns>
    public bool IsPending() => Status == VisitStatus.PENDING;

    /// <summary>
    /// Checks if the visit is approved.
    /// </summary>
    /// <returns>True if status is APPROVED; otherwise, false.</returns>
    public bool IsApproved() => Status == VisitStatus.APROVED;

    /// <summary>
    /// Checks if the visit is rejected.
    /// </summary>
    /// <returns>True if status is REJECTED; otherwise, false.</returns>
    public bool IsRejected() => Status == VisitStatus.REJECTED;

    /// <summary>
    /// Validates the business rule: RejectionReason must be null unless status is REJECTED.
    /// </summary>
    private void ValidateRejectionReasonRule()
    {
        if (Status != VisitStatus.REJECTED && RejectionReason != null)
        {
            throw new InvalidOperationException("Rejection reason can only be set when status is REJECTED.");
        }
    }
}

