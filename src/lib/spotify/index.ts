import { MusicClient } from '@common/interfaces'
import { Artist, Track } from '@common/types'
import { MaxInt, SpotifyApi } from '@spotify/web-api-ts-sdk'

type PaginatedFunction<T> = (
  offset: number,
  limit: MaxInt<50>
) => Promise<{ items: T[]; next: string | null }>

class SpotifyClient implements MusicClient {
  private readonly sdk: SpotifyApi

  private async callApi<T>(fn: () => Promise<T>, retries = 5, baseDelayMs = 500): Promise<T> {
    try {
      return await fn()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.log('API call error:', err)

      const status = err?.status ?? err?.response?.status
      const retryAfter =
        Number(err?.headers?.['retry-after'] ?? err?.response?.headers?.['retry-after']) * 1000

      if (status === 429 && retries > 0) {
        const delay =
          !Number.isNaN(retryAfter) && retryAfter > 0
            ? retryAfter
            : baseDelayMs * Math.pow(2, 5 - retries)

        console.warn(`Rate limited by Spotify API. Retrying in ${delay}ms...`)
        await new Promise((r) => setTimeout(r, delay))
        return this.callApi(fn, retries - 1, baseDelayMs)
      }

      throw err
    }
  }

  constructor(clientId: string, clientSecret: string) {
    this.sdk = SpotifyApi.withClientCredentials(clientId, clientSecret)
  }

  async search(artistName: string): Promise<Artist[]> {
    const searchResults = await this.callApi(() => this.sdk.search(artistName, ['artist']))

    console.table(
      searchResults.artists.items.map((item) => ({
        name: item.name,
        followers: item.followers.total,
        popularity: item.popularity
      }))
    )

    const res = searchResults.artists.items.map((item) => ({
      clientSpecificId: item.id,
      name: item.name
    }))

    return res
  }

  async getArtistTracks(artistId: string): Promise<Track[]> {
    const albumResult = await this.fetchAll(async (offset, limit) => {
      return this.callApi(() => this.sdk.artists.albums(artistId, undefined, 'US', limit, offset))
    })

    console.log(`Fetched ${albumResult.length} albums for artist ID ${artistId}`)

    const tracks = (
      await Promise.all(
        albumResult.map(
          async (album) => (await this.callApi(() => this.sdk.albums.tracks(album.id))).items
        )
      )
    ).flat()

    const res: Track[] = tracks.map((track) => ({
      clientSpecificId: track.id,
      title: track.name,
      artists: track.artists.map((artist) => ({
        clientSpecificId: artist.id,
        name: artist.name
      }))
    }))

    return res
  }

  async getArtist(artistId: string): Promise<Artist> {
    const artist = await this.callApi(() => this.sdk.artists.get(artistId))

    return {
      clientSpecificId: artist.id,
      name: artist.name
    }
  }

  async fetchAll<T>(fn: PaginatedFunction<T>, limit: MaxInt<50> = 50): Promise<T[]> {
    const results: T[] = []
    let offset = 0

    while (true) {
      console.log(`Fetching items with offset ${offset} and limit ${limit}`)
      const { items, next } = await this.callApi(() => fn(offset, limit))
      results.push(...items)

      if (!next || items.length === 0) break
      offset += items.length
      // await new Promise((resolve) => setTimeout(resolve, 1000)) // rate limit
    }

    return results
  }
}

const spotifyClient = new SpotifyClient(
  'cec27d6a08d5408f89113f8167204501',
  'bb742b52e0ea4c6c9212627bbfb3126a'
)

export { SpotifyClient, spotifyClient }
