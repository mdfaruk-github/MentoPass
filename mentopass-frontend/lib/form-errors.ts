import { type FieldValues, type Path, type UseFormSetError } from 'react-hook-form'
import axios from 'axios'

/**
 * Maps API 422 field-level errors into React Hook Form via setError().
 * Returns a top-level error message for non-422 responses (401, 429, 500),
 * or null when errors are shown inline (422 — fields already set).
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): string | null {
  if (!axios.isAxiosError(error)) return 'Something went wrong. Please try again.'

  const data = error.response?.data

  // Laravel ValidationException returns `errors` (plural) as { field: string[] }
  const fieldErrors = data?.errors ?? data?.error
  if (fieldErrors && typeof fieldErrors === 'object' && !Array.isArray(fieldErrors)) {
    Object.entries(fieldErrors as Record<string, string[]>).forEach(([field, messages]) => {
      setError(field as Path<T>, { message: Array.isArray(messages) ? messages[0] : messages })
    })
    return null
  }

  return data?.message ?? 'Something went wrong. Please try again.'
}
