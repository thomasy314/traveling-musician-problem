import { UserMusicClient } from '@common/interfaces'
import { Track } from '@common/types'
import {
  OauthRedirectBackValidator,
  User,
  UserTracks,
  UserTracksValidator,
  UserValidator
} from '@lib/tidal/types'
import { type } from 'arktype'
import { createHash, randomBytes } from 'crypto'

class TidalClient implements UserMusicClient {
  private readonly codeVerifier: string
  private readonly codeChallenge: string
  private readonly clientId: string

  private accessToken: string | undefined = undefined
  private userId: string | undefined = undefined

  constructor(clientId: string) {
    this.clientId = clientId
    const codeVerifierBytes = randomBytes(32)
    this.codeVerifier = codeVerifierBytes
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
    this.codeChallenge = createHash('sha256')
      .update(this.codeVerifier)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  }

  async getOAuthUrl(returnState?: unknown | undefined): Promise<string> {
    // TODO: Less magic strings
    const params = new URLSearchParams({
      client_id: this.clientId,
      code_challenge: this.codeChallenge,
      code_challenge_method: 'S256',
      redirect_uri: 'myapp://callback',
      response_type: 'code',
      scope:
        'collection.read collection.write entitlements.read playback playlists.read playlists.write recommendations.read search.read search.write user.read',
      geo: 'US'
    })
    if (returnState) {
      params.append('state', JSON.stringify(returnState))
    }

    return `https://login.tidal.com/authorize?${params.toString().replaceAll('+', '%20')}`
  }

  async handleOAuthRedirect(url: string): Promise<void> {
    const urlParams = new URLSearchParams(new URL(url).search)
    const oauthRedirectData = OauthRedirectBackValidator(Object.fromEntries(urlParams))
    if (oauthRedirectData instanceof type.errors) {
      throw new Error(`Invalid OAuth redirect data: ${oauthRedirectData.summary}`)
    }

    if (oauthRedirectData.code) {
      this.accessToken = await this._exchangeAuthorizationCodeForToken(
        oauthRedirectData.code,
        this.codeVerifier
      )
      const userData: User = await this._getUser()
      this.userId = userData.data.id
      await this.getUserTracks()
    } else {
      console.error('No authorization code found in the redirect URL.')
    }
  }

  private async _exchangeAuthorizationCodeForToken(
    code: string,
    codeVerifier: string
  ): Promise<string> {
    return await fetch('https://auth.tidal.com/v1/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        code: code,
        redirect_uri: 'myapp://callback',
        code_verifier: codeVerifier
      })
    })
      .then((res) => res.json())
      .then((data) => {
        return data['access_token']
      })
      .catch((err) => {
        throw new Error(`Error exchanging authorization code for token: ${err}`)
      })
  }

  private async _getUser(): Promise<User> {
    return this._makeRequest({
      path: '/v2/users/me',
      method: 'GET',
      objectValidator: UserValidator,
      headers: {
        Authorization: `Bearer ${this.accessToken}`
      }
    })
  }

  public async getUserTracks(): Promise<Track[]> {
    const test = await this._getUserTracks()
    const trackIds = test.data.map((item) => item.id)
    console.log('User track IDs:', trackIds)
    const trackData = await this.getTracks(trackIds)
    console.log('User tracks with data:', trackData)

    return []
  }

  private async getArtist(artistId: string): Promise<unknown> {
    return await this._makeRequest({
      path: `/v2/artists/${artistId}`,
      method: 'GET',
      objectValidator: type.unknown,
      headers: {
        Authorization: `Bearer ${this.accessToken}`
      }
    })
  }

  private async getTracks(trackIds: string[]): Promise<unknown> {
    return await this._makeRequest({
      path: '/v2/tracks',
      method: 'GET',
      objectValidator: type.unknown,
      params: {
        include: 'artists',
        'filter[id]': trackIds.join(','),
        countryCode: 'US'
      },
      headers: {
        Authorization: `Bearer ${this.accessToken}`
      }
    })
  }

  private async _getUserTracks(includeTrackData: boolean = false): Promise<UserTracks> {
    if (!this.accessToken) {
      throw new Error('User is not authenticated.')
    }

    const params = {}
    if (includeTrackData) {
      params['include'] = 'tracks'
    }

    return await this._makeRequest({
      path: `/v2/userCollections/${this.userId}/relationships/tracks`,
      method: 'GET',
      objectValidator: UserTracksValidator,
      params,
      headers: {
        accept: 'application/vnd.api+json',
        Authorization: `Bearer ${this.accessToken}`
      }
    })
  }

  private async _makeRequest<T extends type>({
    path,
    baseUrl = 'https://openapi.tidal.com',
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

    console.log('Making request to Tidal API:', url.toString())

    const res = await fetch(url.toString(), {
      method: method,
      headers: {
        accept: 'application/vnd.api+json',
        ...headers
      },
      body: body ? JSON.stringify(body) : undefined
    }).catch((err) => {
      throw new Error(
        `Error making request to Tidal API (${url}) (status: ${err.status}): ${err.message}`
      )
    })
    const json = await res.json()
    console.log('Response JSON:', json)
    const out = objectValidator(json)
    if (out instanceof type.errors) {
      throw new Error(`Invalid response data: ${out.summary}`)
    }

    return out
  }
}

const clientId = 'kW8ok27UgVYE1WR7'
const tidalClient = new TidalClient(clientId)

export { tidalClient }
