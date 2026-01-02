import { Artist } from '@common/types'
import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      onMainMessage: (callback: (value: string) => void) => void
      onArtistFeatureRelationship: (
        callback: (ArtistFeatureRelationships: ArtistRelationship[]) => void
      ) => void
      requestArtistFeatureRelationships: (artistId: string) => Promise<ArtistRelationship[]>

      // searchForArtists: (query: string) => ipcRenderer.invoke('search-for-artists', query)
      searchForArtists: (query: string) => Promise<Artist[]>
    }
  }
}
