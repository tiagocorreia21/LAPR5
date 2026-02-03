using System;
using System.Collections.Generic;
using System.Linq;
using DDDSample1.Domain.Shared;

namespace Domain.Model.Shared;

/// <summary>
/// Represents a Tax Number (VAT Number) as a Value Object.
/// </summary>
public class TaxNumber : IValueObject
{
    /// <summary>
    /// Dictionary mapping VAT country codes to their respective country names.
    /// </summary>
    private static readonly IReadOnlyDictionary<string, string> _vatCountryCodes =
        new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { "AL", "Albania" },
            { "AD", "Andorra" },
            { "AM", "Armenia" },
            { "AT", "Austria" },
            { "AZ", "Azerbaijan" },
            { "BY", "Belarus" },
            { "BE", "Belgium" },
            { "BA", "Bosnia and Herzegovina" },
            { "BG", "Bulgaria" },
            { "HR", "Croatia" },
            { "CY", "Cyprus" },
            { "CZ", "Czech Republic" },
            { "DK", "Denmark" },
            { "EE", "Estonia" },
            { "FI", "Finland" },
            { "FR", "France" },
            { "GE", "Georgia" },
            { "DE", "Germany" },
            { "GR", "Greece" },
            { "HU", "Hungary" },
            { "IS", "Iceland" },
            { "IE", "Ireland" },
            { "IT", "Italy" },
            { "XK", "Kosovo" },
            { "LV", "Latvia" },
            { "LI", "Liechtenstein" },
            { "LT", "Lithuania" },
            { "LU", "Luxembourg" },
            { "MT", "Malta" },
            { "MD", "Moldova" },
            { "MC", "Monaco" },
            { "ME", "Montenegro" },
            { "NL", "Netherlands" },
            { "MK", "North Macedonia" },
            { "NO", "Norway" },
            { "PL", "Poland" },
            { "PT", "Portugal" },
            { "RO", "Romania" },
            { "RU", "Russia" },
            { "SM", "San Marino" },
            { "RS", "Serbia" },
            { "SK", "Slovakia" },
            { "SI", "Slovenia" },
            { "ES", "Spain" },
            { "SE", "Sweden" },
            { "CH", "Switzerland" },
            { "TR", "Turkey" },
            { "UA", "Ukraine" },
            { "GB", "United Kingdom" },
            { "VA", "Vatican City" }
        };

    /// <summary>
    /// Gets the country code of the VAT number.
    /// </summary>
    public string CountryCode { get; private set; }

    /// <summary>
    /// Gets the country name associated with the VAT number.
    /// </summary>
    public string CountryName { get; private set; }

    /// <summary>
    /// Gets the numeric part of the VAT number.
    /// </summary>
    public string NumberPart { get; private set; }

    /// <summary>
    /// Gets the full VAT number, which is a combination of the country code and the numeric part.
    /// </summary>
    public string FullVatNumber => CountryCode + NumberPart;

    /// <summary>
    /// Protected constructor for ORM frameworks.
    /// </summary>
    protected TaxNumber()
    {
    }

    /// <summary>
    /// Private constructor to initialize a TaxNumber instance.
    /// </summary>
    /// <param name="countryCode">The country code of the VAT number.</param>
    /// <param name="countryName">The country name associated with the VAT number.</param>
    /// <param name="numberPart">The numeric part of the VAT number.</param>
    private TaxNumber(string countryCode, string countryName, string numberPart)
    {
        CountryCode = countryCode;
        CountryName = countryName;
        NumberPart = numberPart;
    }

    /// <summary>
    /// Factory method to create a TaxNumber instance from a full VAT number string.
    /// </summary>
    /// <param name="fullVat">The full VAT number string.</param>
    /// <returns>A new TaxNumber instance.</returns>
    /// <exception cref="ArgumentException">Thrown if the VAT number is invalid.</exception>
    public static TaxNumber Create(string fullVat)
    {
        if (string.IsNullOrWhiteSpace(fullVat))
            throw new ArgumentException("VAT number cannot be null or empty", nameof(fullVat));

        var trimmed = fullVat.Trim().ToUpperInvariant();

        foreach (var c in trimmed)
        {
            if (!char.IsLetterOrDigit(c))
                throw new ArgumentException(
                    "VAT number can only contain letters and digits, and no spaces or special characters",
                    nameof(fullVat));
        }

        if (trimmed.Length < 5)
            throw new ArgumentException("VAT number is too short", nameof(fullVat));

        var prefix = trimmed.Substring(0, 2);
        if (!_vatCountryCodes.ContainsKey(prefix))
            throw new ArgumentException($"Invalid VAT country prefix: {prefix}", nameof(fullVat));

        if (!System.Text.RegularExpressions.Regex.IsMatch(prefix, "^[A-Z]{2}$"))
            throw new ArgumentException("VAT country prefix must be two uppercase letters", nameof(fullVat));

        var numberPart = trimmed.Substring(2);
        if (!System.Text.RegularExpressions.Regex.IsMatch(numberPart, "^[0-9]+$"))
            throw new ArgumentException("VAT number must contain only digits after country code", nameof(fullVat));

        if (numberPart.Length > 13)
            throw new ArgumentException("VAT number is too long", nameof(fullVat));

        var countryName = _vatCountryCodes[prefix];

        return new TaxNumber(prefix, countryName, numberPart);
    }

    /// <summary>
    /// Compares this TaxNumber instance with another.
    /// </summary>
    /// <param name="other">The other TaxNumber instance to compare to.</param>
    /// <returns>An integer indicating the relative order of the objects.</returns>
    public int CompareTo(TaxNumber other)
    {
        if (other is null) return 1;
        return string.Compare(FullVatNumber, other.FullVatNumber, StringComparison.Ordinal);
    }

    /// <summary>
    /// Determines whether the specified object is equal to the current TaxNumber instance.
    /// </summary>
    /// <param name="obj">The object to compare with the current instance.</param>
    /// <returns>True if the objects are equal; otherwise, false.</returns>
    public override bool Equals(object obj)
    {
        if (obj is TaxNumber other)
        {
            return string.Equals(CountryCode, other.CountryCode, StringComparison.OrdinalIgnoreCase)
                   && string.Equals(NumberPart, other.NumberPart, StringComparison.Ordinal);
        }

        return false;
    }

    /// <summary>
    /// Gets the hash code for the current TaxNumber instance.
    /// </summary>
    /// <returns>The hash code for the current instance.</returns>
    public override int GetHashCode()
    {
        return HashCode.Combine(CountryCode.ToUpperInvariant(), NumberPart);
    }

    /// <summary>
    /// Returns the full VAT number as a string.
    /// </summary>
    /// <returns>The full VAT number.</returns>
    public override string ToString() => FullVatNumber;

    /// <summary>
    /// Gets the dictionary of VAT country codes and their respective country names.
    /// </summary>
    /// <returns>A read-only dictionary of VAT country codes and names.</returns>
    public static IReadOnlyDictionary<string, string> GetVatCountryCodes() => _vatCountryCodes;

    /// <summary>
    /// Gets the country code for a given country name.
    /// </summary>
    /// <param name="countryName">The name of the country.</param>
    /// <returns>The country code, or null if not found.</returns>
    public static string? GetCountryCodeByName(string countryName)
    {
        if (string.IsNullOrWhiteSpace(countryName)) return null;
        var match = _vatCountryCodes
            .FirstOrDefault(kv => kv.Value.Equals(countryName, StringComparison.OrdinalIgnoreCase));
        if (match.Key == null) return null;
        return match.Key;
    }
}