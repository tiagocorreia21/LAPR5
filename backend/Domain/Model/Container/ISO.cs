using DDDSample1.Domain.Shared;
using System;
using System.Collections.Generic;
using System.Linq;

namespace Domain.Model.Container;

public class ISO : IValueObject
{
    public string OwnerCode { get; private set; }
    public char CategoryIdentifier { get; private set; }
    public string SerialNumber { get; private set; }
    public int CheckDigit { get; private set; }

    protected ISO() { }

    private ISO(string ownerCode, char categoryIdentifier, string serialNumber, int checkDigit)
    {
        OwnerCode = ownerCode;
        CategoryIdentifier = categoryIdentifier;
        SerialNumber = serialNumber;
        CheckDigit = checkDigit;
    }

    public override string ToString() => $"{OwnerCode}{CategoryIdentifier}{SerialNumber}{CheckDigit}";

    public bool IsValid() => ComputeCheckDigit(OwnerCode, CategoryIdentifier, SerialNumber) == CheckDigit;

    public static ISO Parse(string code)
    {
        if (!TryParse(code, out var iso))
            throw new ArgumentException("Código ISO inválido ou formato incorreto.", nameof(code));
        return iso;
    }

    public static bool TryParse(string code, out ISO iso)
    {
        iso = null;
        if (string.IsNullOrWhiteSpace(code)) return false;

        var cleaned = new string(code.ToUpperInvariant().Where(char.IsLetterOrDigit).ToArray());
        if (cleaned.Length != 10 && cleaned.Length != 11) return false;

        var owner = cleaned.Substring(0, 3);
        var category = cleaned[3];
        var serial = cleaned.Substring(4, 6);

        if (!IsAllLetters(owner)) return false;
        if (!IsValidCategory(category)) return false;
        if (!IsAllDigits(serial)) return false;

        int checkDigit;
        if (cleaned.Length == 11)
        {
            var ch = cleaned[10];
            if (!char.IsDigit(ch)) return false;
            checkDigit = ch - '0';
        }
        else
        {
            checkDigit = ComputeCheckDigit(owner, category, serial);
        }

        iso = new ISO(owner, category, serial, checkDigit);
        return true;
    }

    private static bool IsAllLetters(string s) => s.All(c => c >= 'A' && c <= 'Z');
    private static bool IsAllDigits(string s) => s.All(char.IsDigit);
    private static bool IsValidCategory(char c)
    {
        return c == 'U' || c == 'J' || c == 'Z';
    }

    public static int ComputeCheckDigit(string owner, char category, string serial)
    {
        if (owner == null) throw new ArgumentNullException(nameof(owner));
        if (serial == null) throw new ArgumentNullException(nameof(serial));

        var sequence = (owner + category + serial).ToUpperInvariant();
        if (sequence.Length != 10) throw new ArgumentException("Sequência para cálculo deve ter 10 caracteres.");

        long sum = 0;
        for (int i = 0; i < 10; i++)
        {
            char ch = sequence[i];
            int val;
            if (char.IsDigit(ch)) val = ch - '0';
            else
            {
                if (!LetterValueMap.TryGetValue(ch, out val))
                    throw new ArgumentException($"Carácter inválido para cálculo: {ch}");
            }
            sum += val * (1L << i);
        }

        int remainder = (int)(sum % 11);
        return remainder == 10 ? 0 : remainder;
    }

    private static readonly Dictionary<char, int> LetterValueMap = BuildLetterMap();
    private static Dictionary<char, int> BuildLetterMap()
    {
        var dict = new Dictionary<char, int>(26);
        int val = 10;
        for (char c = 'A'; c <= 'Z'; c++)
        {
            if (val % 11 == 0) val++;
            dict[c] = val;
            val++;
        }
        return dict;
    }

    public override bool Equals(object obj)
    {
        if (ReferenceEquals(this, obj)) return true;
        if (obj is null || obj.GetType() != GetType()) return false;
        var other = (ISO)obj;
        return OwnerCode == other.OwnerCode
            && CategoryIdentifier == other.CategoryIdentifier
            && SerialNumber == other.SerialNumber
            && CheckDigit == other.CheckDigit;
    }

    public override int GetHashCode() => HashCode.Combine(OwnerCode, CategoryIdentifier, SerialNumber, CheckDigit);
}