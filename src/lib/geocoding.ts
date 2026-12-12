import type { Coordinates } from './geo';

export type Destination = Coordinates & {
  /** What the user typed when choosing this place. */
  query: string;
  /** Human-readable name shown on the compass screen. */
  label: string;
};
