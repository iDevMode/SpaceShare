import type { Clock } from '@/server/ports'

/** A clock that only moves when the test moves it. */
export class FakeClock implements Clock {
  private current: Date

  constructor(start: Date | string = '2026-01-05T09:00:00Z') {
    this.current = new Date(start)
  }

  now(): Date {
    return new Date(this.current)
  }

  set(instant: Date | string) {
    this.current = new Date(instant)
  }

  advance(ms: number) {
    this.current = new Date(this.current.getTime() + ms)
  }
}
