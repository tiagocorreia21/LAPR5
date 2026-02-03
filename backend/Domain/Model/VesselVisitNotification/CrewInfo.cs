using DDDSample1.Domain.Shared;

namespace Domain.Model.VesselVisitNotification;

using System;
using System.Collections.Generic;
using System.Linq;

/// <summary>
/// Represents crew information for a vessel visit.
/// Contains captain name, crew count, safety officers, and optionally detailed crew member information.
/// </summary>
public class CrewInfo : IValueObject
{
    private string _captainName;
    private int _crewCount;
    private List<string> _safetyOfficers;
    private List<CrewMember>? _detailedCrewList;

    /// <summary>
    /// Gets the captain's name.
    /// </summary>
    public string CaptainName
    {
        get 
        { 
            if (string.IsNullOrWhiteSpace(_captainName))
                throw new InvalidOperationException("Captain name cannot be empty.");
            return _captainName; 
        }
        private set { _captainName = value; }
    }

    /// <summary>
    /// Gets the number of crew members.
    /// </summary>
    public int CrewCount
    {
        get 
        { 
            if (_crewCount <= 0)
                throw new InvalidOperationException("Crew count must be greater than 0.");
            return _crewCount; 
        }
        private set { _crewCount = value; }
    }

    /// <summary>
    /// Gets the list of safety officers names.
    /// </summary>
    public IReadOnlyList<string> SafetyOfficers => _safetyOfficers?.AsReadOnly() ?? new List<string>().AsReadOnly();

    /// <summary>
    /// Gets the detailed crew list when required for security compliance.
    /// Returns null if detailed information was not provided.
    /// </summary>
    public IReadOnlyList<CrewMember>? DetailedCrewList => _detailedCrewList?.AsReadOnly();

    /// <summary>
    /// Initializes a new instance of the <see cref="CrewInfo"/> class.
    /// </summary>
    /// <param name="captainName">The name of the vessel captain. Cannot be null, empty, or whitespace.</param>
    /// <param name="crewCount">The number of crew members. Must be greater than 0.</param>
    /// <param name="safetyOfficers">The list of safety officers names. Can be empty but cannot be null.</param>
    /// <param name="detailedCrewList">Optional detailed crew list for security compliance. Can be null.</param>
    /// <exception cref="ArgumentException">Thrown when captain name is invalid or crew count is not positive.</exception>
    /// <exception cref="ArgumentNullException">Thrown when safetyOfficers list is null.</exception>
    public CrewInfo(string captainName, int crewCount, List<string> safetyOfficers, List<CrewMember>? detailedCrewList = null)
    {
        ValidateOrThrow(captainName, crewCount, safetyOfficers);
        
        _captainName = captainName.Trim();
        _crewCount = crewCount;
        _safetyOfficers = safetyOfficers.Select(s => s.Trim()).ToList();
        _detailedCrewList = detailedCrewList;
    }

    /// <summary>
    /// Parameterless constructor for Entity Framework.
    /// This constructor is protected to prevent direct instantiation without validation.
    /// Fields will be set by EF and validated on access.
    /// </summary>
    protected CrewInfo()
    {
        _captainName = string.Empty;
        _safetyOfficers = new List<string>();
    }

    /// <summary>
    /// Updates the crew information.
    /// </summary>
    /// <param name="captainName">The new captain name.</param>
    /// <param name="crewCount">The new crew count.</param>
    /// <param name="safetyOfficers">The new list of safety officers.</param>
    /// <returns>True if the information was updated successfully; otherwise, false.</returns>
    public bool Update(string captainName, int crewCount, List<string> safetyOfficers)
    {
        ValidateOrThrow(captainName, crewCount, safetyOfficers);
        
        _captainName = captainName.Trim();
        _crewCount = crewCount;
        _safetyOfficers = safetyOfficers.Select(s => s.Trim()).ToList();
        
        return true;
    }

    /// <summary>
    /// Validates the crew information parameters.
    /// </summary>
    /// <param name="captainName">The captain name to validate.</param>
    /// <param name="crewCount">The crew count to validate.</param>
    /// <param name="safetyOfficers">The safety officers list to validate.</param>
    /// <exception cref="ArgumentException">Thrown when parameters are invalid.</exception>
    /// <exception cref="ArgumentNullException">Thrown when safetyOfficers is null.</exception>
    private void ValidateOrThrow(string captainName, int crewCount, List<string> safetyOfficers)
    {
        if (string.IsNullOrWhiteSpace(captainName))
        {
            throw new ArgumentException("Captain name cannot be empty.", nameof(captainName));
        }

        if (crewCount <= 0)
        {
            throw new ArgumentException("Crew count must be greater than 0.", nameof(crewCount));
        }

        if (safetyOfficers == null)
        {
            throw new ArgumentNullException(nameof(safetyOfficers), "Safety officers list cannot be null.");
        }

        // Validate that safety officers names are not empty
        if (safetyOfficers.Any(officer => string.IsNullOrWhiteSpace(officer)))
        {
            throw new ArgumentException("Safety officer names cannot be empty.", nameof(safetyOfficers));
        }
    }

    /// <summary>
    /// Returns a string representation of the crew information.
    /// </summary>
    /// <returns>A string that represents the crew information.</returns>
    public override string ToString()
    {
        var officers = _safetyOfficers.Count > 0 
            ? string.Join(", ", _safetyOfficers) 
            : "No safety officers";
        
        return $"Captain: {_captainName}, Crew: {_crewCount}, Safety Officers: {officers}";
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current crew info.
    /// </summary>
    /// <param name="obj">The object to compare with the current crew info.</param>
    /// <returns>True if the specified object is equal to the current crew info; otherwise, false.</returns>
    public override bool Equals(object? obj)
    {
        if (obj == null || GetType() != obj.GetType())
        {
            return false;
        }

        CrewInfo other = (CrewInfo)obj;
        return _captainName == other._captainName 
               && _crewCount == other._crewCount
               && _safetyOfficers.SequenceEqual(other._safetyOfficers);
    }

    /// <summary>
    /// Serves as the default hash function.
    /// </summary>
    /// <returns>A hash code for the current crew info.</returns>
    public override int GetHashCode()
    {
        return HashCode.Combine(_captainName, _crewCount, _safetyOfficers);
    }
}