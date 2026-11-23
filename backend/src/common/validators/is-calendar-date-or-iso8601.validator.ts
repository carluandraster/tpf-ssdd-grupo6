import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

const CALENDAR_DATE_OR_ISO_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|([+-])(\d{2}):(\d{2})))?$/;

export function isValidCalendarDateOrIso8601(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const match = CALENDAR_DATE_OR_ISO_REGEX.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return false;
  }

  if (match[4] !== undefined) {
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6]);
    if (hour > 23 || minute > 59 || second > 59) {
      return false;
    }

    if (match[7] !== undefined) {
      const tzHour = Number(match[8]);
      const tzMinute = Number(match[9]);
      if (tzHour > 23 || tzMinute > 59) {
        return false;
      }
    }

    if (Number.isNaN(Date.parse(value))) {
      return false;
    }
  }

  return true;
}

@ValidatorConstraint({ name: 'isCalendarDateOrIso8601', async: false })
export class IsCalendarDateOrIso8601Constraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return isValidCalendarDateOrIso8601(value);
  }

  defaultMessage(): string {
    return 'birthDate debe ser una fecha real válida en formato YYYY-MM-DD o ISO 8601';
  }
}

export function IsCalendarDateOrIso8601(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsCalendarDateOrIso8601Constraint,
    });
  };
}
