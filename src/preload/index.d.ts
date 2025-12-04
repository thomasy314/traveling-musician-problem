import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      onMainMessage: (callback: (value: string) => void) => void
      onArtistFeatureRelationship: (
        callback: (ArtistFeatureRelationships: ArtistFeatureRelationship[]) => void
      ) => void
      requestArtistFeatureRelationships: (artistId: string) => Promise<ArtistFeatureRelationship[]>
    }
  }
}
