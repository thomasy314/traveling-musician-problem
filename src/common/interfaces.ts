import { Artist, Track } from './types'

interface UserMusicClient {
  getOAuthUrl(state?: unknown | undefined): Promise<string>
  handleOAuthRedirect(url: string): Promise<void>
  // getUser(): Promise<void>
  getUserTracks(): Promise<Track[]>
}

interface MusicClient {
  search(artistName: string): Promise<Artist[]>
  getArtistTracks(artistId: string): Promise<Track[]>
}

export type { MusicClient, UserMusicClient }
