/** Parses a JSON response body, falling back to an `error` built from the HTTP status. */
export async function readJson<T extends { error?: string }>(
  response: Response,
): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {
      error: `Server returned ${response.status} ${response.statusText}`.trim(),
    } as T;
  }
}
