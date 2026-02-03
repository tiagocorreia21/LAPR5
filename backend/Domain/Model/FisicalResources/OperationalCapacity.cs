using DDDSample1.Domain.Shared;

namespace TodoApi.Models.FisicalResources;

public class OperationalCapacity : IValueObject
{
    public String operationalCapacity { get; set; }

    public OperationalCapacity()
    {
        operationalCapacity = string.Empty;
    }

    public OperationalCapacity(String operationalCapacity)
    {
        this.operationalCapacity = operationalCapacity;
    }

    public void ChangeOperationalCapacity(String operationalCapacity)
    {
        this.operationalCapacity = operationalCapacity;
    }

}
