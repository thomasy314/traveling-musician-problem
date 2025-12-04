import { Track } from './types'

interface MusicClient {
  getOAuthUrl(state?: unknown | undefined): Promise<string>
  handleOAuthRedirect(url: string): Promise<void>
  // getUser(): Promise<void>
  getUserTracks(): Promise<Track[]>
}

export type { MusicClient }
