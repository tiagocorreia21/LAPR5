using DDDSample1.Domain.Shared;

namespace TodoApi.Models.FisicalResources;

public class ConfigTime : IValueObject
{
    public Double configTime { get; set; }

    public ConfigTime()
    {
        configTime = 0.0;
    }

    public ConfigTime(Double configTime)
    {
        this.configTime = configTime;
    }

    public void ChangeConfigTime(Double configTime)
    {
        this.configTime = configTime;
    }

}