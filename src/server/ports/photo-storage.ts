/** Photo storage port for Venue photos (Supabase storage in production). */
export interface PhotoStorage {
  upload(input: { key: string; body: Uint8Array; contentType: string }): Promise<{ key: string }>
  remove(key: string): Promise<void>
  publicUrl(key: string): string
}
