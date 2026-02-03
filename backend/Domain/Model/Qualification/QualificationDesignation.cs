using TodoApi.Models.Shared;

namespace TodoApi.Models.Qualification
{
    public class QualificationDesignation
    {
        public string Designation { get; }

        private QualificationDesignation() { Designation = string.Empty; }

        public QualificationDesignation(string designation)
        {
            if (string.IsNullOrWhiteSpace(designation))
                throw new ArgumentException("Qualification designation cannot be empty or null.");
            Designation = designation;
        }

        public override bool Equals(object? obj)
        {
            if (obj == null || GetType() != obj.GetType())
                return false;

            var other = (QualificationDesignation)obj;
            return Designation.Equals(other.Designation);
        }

        public override int GetHashCode()
        {
            return Designation.GetHashCode();
        }

        public override string ToString()
        {
            return Designation;
        }
    }
}