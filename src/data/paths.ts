const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Turns "/kit/" into the right link wherever the site is hosted. */
export const path = (to: string) => `${base}${to}`;
