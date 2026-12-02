import type { PhotoStorage } from '@/server/ports'

/** Stores photos in memory. */
export class FakePhotoStorage implements PhotoStorage {
  readonly files = new Map<string, { body: Uint8Array; contentType: string }>()

  async upload({ key, body, contentType }: { key: string; body: Uint8Array; contentType: string }) {
    this.files.set(key, { body, contentType })
    return { key }
  }

  async remove(key: string) {
    this.files.delete(key)
  }

  publicUrl(key: string) {
    return `https://photos.test/${key}`
  }
}
