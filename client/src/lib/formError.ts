/**
 * Field validators may produce string errors, StandardSchemaV1 issue objects,
 * or arbitrary error objects. Normalize to a single string for display.
 */
export function fieldErrorMessage(err: unknown): string | undefined {
  if (err == null) return undefined
  if (typeof err === 'string') return err
  if (typeof err === 'object' && 'message' in err) {
    const msg = (err as { message: unknown }).message
    if (typeof msg === 'string') return msg
  }
  return undefined
}

/**
 * Convenience: take field().state.meta.errors and return the first message.
 */
export function firstFieldError(errors: readonly unknown[]): string | undefined {
  return fieldErrorMessage(errors[0])
}
