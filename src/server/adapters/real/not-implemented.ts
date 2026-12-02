export class NotImplementedYetError extends Error {
  constructor(operation: string, ticket: string) {
    super(`${operation} is not implemented yet (see ${ticket}).`)
    this.name = 'NotImplementedYetError'
  }
}
