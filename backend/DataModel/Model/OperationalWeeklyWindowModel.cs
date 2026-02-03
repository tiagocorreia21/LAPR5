using System.Collections.Generic;
using System.Linq;

namespace DataModel.Model;

public class OperationalWeeklyWindowModel
{
    public List<TimeRangeModel> Monday { get; set; } = new List<TimeRangeModel>();
    public List<TimeRangeModel> Tuesday { get; set; } = new List<TimeRangeModel>();
    public List<TimeRangeModel> Wednesday { get; set; } = new List<TimeRangeModel>();
    public List<TimeRangeModel> Thursday { get; set; } = new List<TimeRangeModel>();
    public List<TimeRangeModel> Friday { get; set; } = new List<TimeRangeModel>();
    public List<TimeRangeModel> Saturday { get; set; } = new List<TimeRangeModel>();
    public List<TimeRangeModel> Sunday { get; set; } = new List<TimeRangeModel>();

    public OperationalWeeklyWindowModel() { }

    // Construtor que converte do OperationalWeeklyWindow do domínio
    public OperationalWeeklyWindowModel(object domainOperationalWeeklyWindow)
    {
        if (domainOperationalWeeklyWindow == null) return;

        var type = domainOperationalWeeklyWindow.GetType();

        Monday = MapDay(type.GetProperty("Monday")?.GetValue(domainOperationalWeeklyWindow));
        Tuesday = MapDay(type.GetProperty("Tuesday")?.GetValue(domainOperationalWeeklyWindow));
        Wednesday = MapDay(type.GetProperty("Wednesday")?.GetValue(domainOperationalWeeklyWindow));
        Thursday = MapDay(type.GetProperty("Thursday")?.GetValue(domainOperationalWeeklyWindow));
        Friday = MapDay(type.GetProperty("Friday")?.GetValue(domainOperationalWeeklyWindow));
        Saturday = MapDay(type.GetProperty("Saturday")?.GetValue(domainOperationalWeeklyWindow));
        Sunday = MapDay(type.GetProperty("Sunday")?.GetValue(domainOperationalWeeklyWindow));
    }

    private static List<TimeRangeModel> MapDay(object? domainList)
    {
        var result = new List<TimeRangeModel>();
        if (domainList == null) return result;

        if (domainList is System.Collections.IEnumerable enumerable)
        {
            foreach (var item in enumerable)
            {
                result.Add(new TimeRangeModel(item));
            }
        }

        return result;
    }
}