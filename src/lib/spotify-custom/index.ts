import { MusicClient } from '@common/interfaces'
import { Album, AlbumValidator, Artist, ArtistValidator, Track } from '@common/types'
import { ArkErrors, Type } from 'arktype'
import {
    SpotifyAlbumSearchResultsValidator,
  SpotifyClientCredentialsAuthValidator,
  SpotifySearchResultsValidator,
  SpotifySearchTypes
} from './types'

class SpotifyClient implements MusicClient {
  private readonly clientId: string
  private readonly clientSecret: string

  private authToken: string | null = null

  constructor(clientId: string, clientSecret: string) {
    this.clientId = clientId
    this.clientSecret = clientSecret
  }
  getArtistTracks(artistId: string): Promise<Track[]> {
    throw new Error('Method not implemented.')
  }

  async getAndSaveAuth(): Promise<string> {
    const auth = await this._makeRequest({
      baseUrl: 'https://accounts.spotify.com',
      path: '/api/token',
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'client_credentials'
      }),
      headers: {
        Authorization: `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`
      },
      objectValidator: SpotifyClientCredentialsAuthValidator
    })

    if (auth instanceof ArkErrors) {
      throw new Error(`Invalid auth data: ${auth.summary}`)
    }

    this.authToken = auth.access_token
    return this.authToken
  }

  async search(
    artistName: string,
    type: SpotifySearchTypes[] = ['artist', 'album', 'track']
  ): Promise<Artist[]> {
    const searchResults = await this._makeRequest({
      path: `/v1/search`,
      method: 'GET',
      params: {
        q: artistName,
        type: type.join(','),
        market: 'US'
      },
      headers: {
        Authorization: `Bearer ${this.authToken}`
      },
      objectValidator: SpotifySearchResultsValidator
    })

    const res: Artist[] = []

    searchResults.artists?.items.forEach((item) => {
      const artist = ArtistValidator({
        clientSpecificId: item.id,
        name: item.name
      })

      if (artist instanceof ArkErrors) {
        throw new Error(`Invalid artist data: ${artist.summary}`)
      }

      res.push(artist)
    })

    return res
  }

  async getAlbumTracks(albumId: string): Promise<Track[]> {
    const trackResults = await this._makeRequest({
  }

  async getArtistAlbums(artistId: string): Promise<Album[]> {
    const albumResults = await this._makeRequest({
      path: `/v1/artists/${artistId}/albums`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${this.authToken}`
      },
      objectValidator: SpotifyAlbumSearchResultsValidator
    })

    const res = []

    albumResults.items.forEach((item) => {


        const album = AlbumValidator({
            clientSpecificId: item.id,
            title: item.name,
            tracks: []
        })
    })

    return res
  }

  async getArtistTracks(artistId: string): Promise<Track[]> {
    const albumResults

    return []
  }

  private async _makeRequest<T extends Type>({
    path,
    baseUrl = 'https://api.spotify.com',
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
    body?: Record<string, unknown> | URLSearchParams
    headers?: Record<string, string>
    objectValidator: T
  }): Promise<T['infer']> {
    const url = new URL(`${baseUrl}${path}`)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value)
      })
    }

    console.log('Making request to Spotify API:', url.toString())

    const res = await fetch(url.toString(), {
      method: method,
      headers: {
        ...headers
      },
      body: body && !(body instanceof URLSearchParams) ? JSON.stringify(body) : body
    }).catch((err) => {
      throw new Error(
        `Error making request to Spotify API (${url}) (status: ${err.status}): ${err.message}`
      )
    })
    const json = await res.json()
    console.log('Response JSON:', json)
    const out = objectValidator(json)
    if (out instanceof ArkErrors) {
      throw new Error(`Invalid response data: ${out.summary}`)
    }

    return out
  }
}

export { SpotifyClient }
