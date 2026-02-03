using TodoApi.Models.Shared;

namespace TodoApi.Models.Qualification
{
    public class QualificationDescription
    {
        public string Description { get; } = default!;

        private QualificationDescription() { }

        public QualificationDescription(string description)
        {
            Description = description;
        }

        public override bool Equals(object? obj)
        {
            if (obj == null || GetType() != obj.GetType())
                return false;

            var other = (QualificationDescription)obj;
            return Description.Equals(other.Description);
        }

        public override int GetHashCode()
        {
            return Description.GetHashCode();
        }

        public override string ToString()
        {
            return Description;
        }
    }
}