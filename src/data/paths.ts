const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Turns "/privacy/" into the right link wherever the site is hosted. */
export const path = (to: string) => `${base}${to}`;
