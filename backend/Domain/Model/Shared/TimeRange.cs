using System;
using DDDSample1.Domain.Shared;

namespace TodoApi.Models.Shared
{
    public class TimeRange : IValueObject
    {
        public DateTime Start { get; private set; }
        public DateTime End { get; private set; }

        protected TimeRange() { }

        public TimeRange(DateTime start, DateTime end)
        {
            if (end <= start) throw new ArgumentException("End must be after Start");
            Start = start;
            End = end;
        }
    }
}
