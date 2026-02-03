namespace Domain.Model.Vessel
{
    public sealed class ImoNumberValidationException : Exception
    {
        public ImoNumberValidationException() { }

        public ImoNumberValidationException(string message) : base(message) { }

        public ImoNumberValidationException(string message, Exception innerException) : base(message, innerException) { }
    }
}