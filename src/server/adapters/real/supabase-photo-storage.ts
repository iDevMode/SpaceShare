import type { PhotoStorage } from '@/server/ports'
import { NotImplementedYetError } from './not-implemented'

/** Supabase storage adapter. Filled in by the Venue photos ticket. */
export class SupabasePhotoStorage implements PhotoStorage {
  async upload(): Promise<never> {
    throw new NotImplementedYetError('PhotoStorage.upload', 'the Venue photos ticket')
  }
  async remove(): Promise<never> {
    throw new NotImplementedYetError('PhotoStorage.remove', 'the Venue photos ticket')
  }
  publicUrl(): never {
    throw new NotImplementedYetError('PhotoStorage.publicUrl', 'the Venue photos ticket')
  }
}
