/** The current instant. Inject this instead of calling `new Date()` so tests control time. */
export interface Clock {
  now(): Date
}
