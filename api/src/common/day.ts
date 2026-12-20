// business dates are calendar days (YYYY-MM-DD), stored in Mongo as midnight UTC
export const toDay = (date: Date): string => date.toISOString().slice(0, 10);

// in UTC, a claim made in France just after midnight would look like it's from tomorrow
export const todayInFrance = (): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
