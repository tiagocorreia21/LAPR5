import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface TimeRangeProps {
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
}

export class TimeRange extends ValueObject<TimeRangeProps> {

  get startDate(): Date {
    return this.props.startDate;
  }

  get endDate(): Date {
    return this.props.endDate;
  }

  get startTime(): string {
    return this.props.startTime;
  }

  get endTime(): string {
    return this.props.endTime;
  }

  private constructor(props: TimeRangeProps) {
    super(props);
  }

  public static create(startDate: Date, endDate: Date, startTime: string, endTime: string): Result<TimeRange> {

    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: startDate, argumentName: 'startDate' },
      { argument: endDate, argumentName: 'endDate' },
      { argument: startTime, argumentName: 'startTime' },
      { argument: endTime, argumentName: 'endTime' }
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<TimeRange>(guardResult.message);
    }

    // Validate that endDate is not before startDate
    if (endDate < startDate) {
      return Result.fail<TimeRange>('End date cannot be before start date');
    }

    // Validate time format (HH:mm)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(startTime)) {
      return Result.fail<TimeRange>('Start time must be in HH:mm format');
    }
    if (!timeRegex.test(endTime)) {
      return Result.fail<TimeRange>('End time must be in HH:mm format');
    }

    // If dates are the same, validate that endTime is after startTime
    if (startDate.getTime() === endDate.getTime()) {
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const [endHour, endMinute] = endTime.split(':').map(Number);
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;

      if (endMinutes <= startMinutes) {
        return Result.fail<TimeRange>('End time must be after start time when dates are the same');
      }
    }

    return Result.ok<TimeRange>(new TimeRange({
      startDate: startDate,
      endDate: endDate,
      startTime: startTime,
      endTime: endTime
    }));
  }
}

