/**
 * Create a date object with the given time zone, hours and minutes
 * @param timeZone
 * @param hours
 * @param minutes
 */
export function getTimeZoneTime(
  timeZone: string,
  hours: number,
  minutes: number,
) {
  const dateString = new Date(2000, 1, 1, 0, 0, 0, 0).toLocaleString("en-UK", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
    timeZoneName: "short",
  });
  const doubleDigitFormatter = Intl.NumberFormat("en-UK", {
    minimumIntegerDigits: 2,
  });
  const newHours = doubleDigitFormatter.format(hours);
  const newMinutes = doubleDigitFormatter.format(minutes);
  const modifiedDateString = dateString.replace(
    /\d+:\d+:\d+/,
    `${newHours}:${newMinutes}:00`,
  );
  return new Date(modifiedDateString);
}
