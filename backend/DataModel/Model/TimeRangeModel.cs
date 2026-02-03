using System;

namespace DataModel.Model;

public class TimeRangeModel
{
    public TimeSpan Start { get; set; }
    public TimeSpan End { get; set; }

    public TimeRangeModel() { }

    // Construtor que converte do TimeRange do domínio (assume propriedades Start/End do mesmo tipo)
    public TimeRangeModel(object domainTimeRange)
    {
        if (domainTimeRange == null) return;

        // usa reflexão mínima para evitar dependência rígida caso o tipo real esteja em outro assembly/namespace
        var type = domainTimeRange.GetType();
        var startProp = type.GetProperty("Start");
        var endProp = type.GetProperty("End");

        if (startProp != null && endProp != null)
        {
            var startVal = startProp.GetValue(domainTimeRange);
            var endVal = endProp.GetValue(domainTimeRange);

            if (startVal is TimeSpan tsStart) Start = tsStart;
            else if (startVal is DateTime dtStart) Start = dtStart.TimeOfDay;

            if (endVal is TimeSpan tsEnd) End = tsEnd;
            else if (endVal is DateTime dtEnd) End = dtEnd.TimeOfDay;
        }
    }
}