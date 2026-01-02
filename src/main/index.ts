import { artistCollaboratorsRankedByTrackCount } from '@common/helpers'
import { Artist, ArtistFeatureRelationship } from '@common/types'
import { electronApp, is, optimizer } from '@electron-toolkit/utils'
// import { musicBrainz } from '@lib/music-brainz'
import { spotifyClient } from '@lib/spotify'
import { tidalClient } from '@lib/tidal'
import { app, BrowserWindow, ipcMain, protocol, shell } from 'electron'
import { join } from 'path'
import icon from '../../resources/icon.png?asset'

function createWindow(): BrowserWindow {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
protocol.registerSchemesAsPrivileged([
  { scheme: 'myapp', privileges: { standard: true, secure: true, bypassCSP: true } }
])

app
  .whenReady()
  .then(() => {
    // Set app user model id for windows
    electronApp.setAppUserModelId('com.electron')

    app.setAsDefaultProtocolClient('myapp')

    // protocol.registerSchemesAsPrivileged([
    //   { scheme: 'myapp', privileges: { standard: true, secure: true, bypassCSP: true } }
    // ])
    // app.setAsDefaultProtocolClient('myapp')

    // Default open or close DevTools by F12 in development
    // and ignore CommandOrControl + R in production.
    // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    // IPC test
    ipcMain.on('ping', () => console.log('pong'))

    app.on('open-url', (event, url) => {
      event.preventDefault()
      tidalClient.handleOAuthRedirect(url)
    })

    app.on('activate', function () {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })

    // initializeTidal()
    // tidalClient.getOAuthUrl().then(console.log)

    ipcMain.handle('search-for-artists', async (_event, query: string): Promise<Artist[]> => {
      console.log('Searching for artists with query:', query)

      return await spotifyClient.search(query)
    })

    ipcMain.handle(
      'request-artist-feature-relationships',
      async (_event, artistId: string): Promise<ArtistFeatureRelationship[]> => {
        console.log('Received request for artist feature relationships for artist ID:', artistId)

        const tracks = await spotifyClient.getArtistTracks(artistId)
        const collaborators = artistCollaboratorsRankedByTrackCount(tracks, artistId)
        console.log('Top collaborators for artist ID', artistId)
        console.table(
          collaborators.slice(0, 10).map(({ artist, trackCount }) => ({
            name: artist.name,
            trackCount
          }))
        )

        const artist1 = await spotifyClient.getArtist(artistId)

        const res = await Promise.all(
          collaborators.map(async ({ artist, trackCount }) => {
            return {
              type: 'feature' as const,
              artist1: artist1,
              artist2: artist,
              metadata: {
                collaborationCount: trackCount,
                // TODO: get metadata
                songs: []
              }
            }
          })
        )

        console.log(res)

        return res
      }
    )
  })
  .catch((e) => console.error('Failed to create window:', e))

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
