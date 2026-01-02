import { ArtistRelationship } from '@common/types'
import { electronAPI } from '@electron-toolkit/preload'
import { contextBridge, ipcRenderer } from 'electron'

// Custom APIs for renderer
const api = {
  onArtistFeatureRelationship: (
    callback: (ArtistFeatureRelationships: ArtistRelationship[]) => void
  ) => ipcRenderer.on('artist-feature-relationship', (_event, value) => callback(value)),
  onMainMessage: (callback) => ipcRenderer.on('main-message', (_event, value) => callback(value)),
  requestArtistFeatureRelationships: (artistId: string) =>
    ipcRenderer.invoke('request-artist-feature-relationships', artistId),
  searchForArtists: (query: string) => ipcRenderer.invoke('search-for-artists', query)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
