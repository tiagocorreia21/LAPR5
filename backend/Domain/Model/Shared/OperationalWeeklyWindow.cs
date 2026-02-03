using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace TodoApi.Models.Shared
{
    public class OperationalWeeklyWindow : IValueObject
    {
        public List<TimeRange> Monday { get; private set; } = new List<TimeRange>();
        public List<TimeRange> Tuesday { get; private set; } = new List<TimeRange>();
        public List<TimeRange> Wednesday { get; private set; } = new List<TimeRange>();
        public List<TimeRange> Thursday { get; private set; } = new List<TimeRange>();
        public List<TimeRange> Friday { get; private set; } = new List<TimeRange>();
        public List<TimeRange> Saturday { get; private set; } = new List<TimeRange>();
        public List<TimeRange> Sunday { get; private set; } = new List<TimeRange>();

        protected OperationalWeeklyWindow() { }

        public OperationalWeeklyWindow(
            List<TimeRange>? monday = null,
            List<TimeRange>? tuesday = null,
            List<TimeRange>? wednesday = null,
            List<TimeRange>? thursday = null,
            List<TimeRange>? friday = null,
            List<TimeRange>? saturday = null,
            List<TimeRange>? sunday = null)
        {
            if (monday != null) Monday = monday;
            if (tuesday != null) Tuesday = tuesday;
            if (wednesday != null) Wednesday = wednesday;
            if (thursday != null) Thursday = thursday;
            if (friday != null) Friday = friday;
            if (saturday != null) Saturday = saturday;
            if (sunday != null) Sunday = sunday;
        }

        public void Add(TimeRange range, int dayOfWeek)
        {
            switch (dayOfWeek)
            {
                case 1: Monday.Add(range); break;
                case 2: Tuesday.Add(range); break;
                case 3: Wednesday.Add(range); break;
                case 4: Thursday.Add(range); break;
                case 5: Friday.Add(range); break;
                case 6: Saturday.Add(range); break;
                case 7: Sunday.Add(range); break;
                default: throw new System.ArgumentOutOfRangeException(nameof(dayOfWeek));
            }
        }
    }
}
