namespace Domain.Model.Dock;

/// <summary>
/// Represents the status of a dock in the system.
/// </summary>
public enum DockStatus
{
    /// <summary>
    /// The dock is available for use.
    /// </summary>
    AVAILABLE,

    /// <summary>
    /// The dock is under maintenance and cannot be used.
    /// </summary>
    MAINTENANCE,

    /// <summary>
    /// The dock is currently occupied and not available.
    /// </summary>
    OCCUPIED
}