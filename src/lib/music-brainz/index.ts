import { Artist, ArtistRelationshipCollaboration, ArtistValidator } from '@common/types'
import { type } from 'arktype'
import { net } from 'electron'

class MusicBrainz {
  async getArtistById(id: string): Promise<Artist> {
    const res = await this._makeRequest({
      path: `/artist/${id}`,
      method: 'GET',
      objectValidator: ArtistValidator,
      headers: {
        accept: 'application/json',
        'User-Agent': 'traveling-musician-problem/1.0 (thomasy314@gmail.com)'
      }
    })
    return res
  }

  async getArtistFeaturedArtists(artist: Artist): Promise<unknown[]> {
    const limit = 100
    let offset = 0

    const params = new URLSearchParams({
      artist: artist.id,
      inc: 'artist-credits',
      limit: limit.toString(),
      offset: offset.toString()
    })

    const featuredArtists: ArtistRelationshipCollaboration[] = []

    while (true) {
      const res = await this._makeRequest({
        path: `/recording`,
        method: 'GET',
        objectValidator: type.unknown,
        params: {
          artist: artist.id,
          inc: 'artist-credits',
          limit: limit.toString(),
          offset: offset.toString()
        },
        headers: {
          accept: 'application/json',
          'User-Agent': 'traveling-musician-problem/1.0'
        }
      })

      if (!res || !res['recordings']) {
        console.error('Invalid response from MusicBrainz:', res)
        break
      }

      const artistsMap: Map<string, ArtistRelationshipCollaboration> = new Map()

      console.log('Results counted:', res['recordings'].length)

      for (const recording of res['recordings']) {
        for (const artistCredit of recording['artist-credit']) {
          const musicBrainzArtist = artistCredit['artist']
          const artistId = musicBrainzArtist['id']
          if (artistId === artist.id) {
            continue
          }

          const artistName = musicBrainzArtist['name']
          const artistFeature = ArtistValidator({ id: artistId, name: artistName })

          if (artistFeature instanceof type.errors) {
            console.warn('Invalid artist data from MusicBrainz:', artistFeature)
            continue
          }

          if (artistsMap.has(artistId)) {
            const existing = artistsMap.get(artistId)!
            existing.metadata.collaborationCount += 1
            existing.metadata.songs.push(recording['title'])
          } else {
            artistsMap.set(artistId, {
              type: 'collaboration',
              artist1: artist,
              artist2: artistFeature,
              metadata: {
                collaborationCount: 1,
                songs: [recording['title']]
              }
            })
          }
        }
      }

      featuredArtists.push(...artistsMap.values())

      const totalCount = res['recording-count']
      if (offset < totalCount) {
        offset += limit
        params.set('offset', offset.toString())
      } else {
        break
      }
    }
    return featuredArtists.sort(
      (a, b) => b.metadata.collaborationCount - a.metadata.collaborationCount
    )
  }

  private async _makeRequest<T extends type>({
    path,
    baseUrl = 'https://musicbrainz.org/ws/2',
    method,
    params,
    body,
    headers,
    objectValidator
  }: {
    path: string
    method: 'GET' | 'POST'
    baseUrl?: string
    params?: Record<string, string>
    body?: Record<string, unknown>
    headers?: Record<string, string>
    objectValidator: T
  }): Promise<T['infer']> {
    const url = new URL(`${baseUrl}${path}`)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value)
      })
    }

    let res: Response
    let retryAfter: number | null = null

    do {
      if (retryAfter != null) {
        console.log(`Rate limited by MusicBrainz API. Retrying after ${retryAfter} seconds...`)
        await new Promise((resolve) => setTimeout(resolve, retryAfter! * 1000))
        retryAfter = null
      }

      res = await net
        .fetch(url.toString(), {
          method,
          headers: {
            accept: 'application/vnd.api+json',
            ...headers
          },
          body: body ? JSON.stringify(body) : undefined
        })
        .catch((err) => {
          console.error('Network error calling MusicBrainz:', err)
          throw err
        })

      if (res.status === 503) {
        const retryAfterHeader = res.headers.get('Retry-After')
        if (retryAfterHeader) {
          retryAfter = parseInt(retryAfterHeader, 10)
        } else {
          retryAfter = 5
        }
      }
    } while (res.status === 503)

    if (!res.ok) {
      throw new Error(`MusicBrainz API request failed: ${res.status} ${res.statusText}`)
    }

    const json = await res.json()
    const out = objectValidator(json)
    if (out instanceof type.errors) {
      throw new Error(`Invalid response data: ${out.summary}`)
    }

    return out
  }
}

const musicBrainz = new MusicBrainz()

export { musicBrainz }
