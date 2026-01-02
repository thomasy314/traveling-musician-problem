import { type, Type } from 'arktype'

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const makeSearchResultsValidator = <Output, Def>(itemValidator: Type<Output, Def>) =>
  type({
    href: type.string,
    next: type.string.or(type.null),
    previous: type.string.or(type.null),
    limit: type.number,
    offset: type.number,
    total: type.number,
    items: itemValidator.array()
  })

const SpotifyClientCredentialsAuthValidator = type({
  access_token: type.string,
  token_type: type.string,
  expires_in: type.number
})
type SpotifyClientCredentialsAuth = typeof SpotifyClientCredentialsAuthValidator.infer

const SpotifyArtistValidator = type({
  id: type.string,
  name: type.string
})
type SpotifyArtist = typeof SpotifyArtistValidator.infer
const SpotifyArtistSearchResultsValidator = makeSearchResultsValidator(SpotifyArtistValidator)
type SpotifyArtistSearchResults = typeof SpotifyArtistSearchResultsValidator.infer

const SpotifyTrackValidator = type({
  id: type.string,
  name: type.string
})
type SpotifyTrack = typeof SpotifyTrackValidator.infer
const SpotifyTrackSearchResultsValidator = makeSearchResultsValidator(SpotifyTrackValidator)
type SpotifyTrackSearchResults = typeof SpotifyTrackSearchResultsValidator.infer

const SpotifyAlbumValidator = type({
  id: type.string,
  name: type.string,
  tracks: SpotifyTrackSearchResultsValidator
})
type SpotifyAlbum = typeof SpotifyAlbumValidator.infer
const SpotifyAlbumSearchResultsValidator = makeSearchResultsValidator(SpotifyAlbumValidator)
type SpotifyAlbumSearchResults = typeof SpotifyAlbumSearchResultsValidator.infer

// "album", "artist", "playlist", "track", "show", "episode", "audiobook"
type SpotifySearchTypes = 'artist' | 'album' | 'track'

const SpotifySearchResultsValidator = type({
  artists: SpotifyArtistSearchResultsValidator.optional(),
  albums: SpotifyAlbumSearchResultsValidator.optional(),
  tracks: SpotifyTrackSearchResultsValidator.optional()
})
type SpotifySearchResults = typeof SpotifySearchResultsValidator.infer

export {
  SpotifyAlbumSearchResultsValidator,
  SpotifyAlbumValidator,
  SpotifyArtistSearchResultsValidator,
  SpotifyArtistValidator,
  SpotifyClientCredentialsAuthValidator,
  SpotifySearchResultsValidator,
  SpotifyTrackSearchResultsValidator,
  SpotifyTrackValidator
}
export type {
  SpotifyAlbum,
  SpotifyAlbumSearchResults,
  SpotifyArtist,
  SpotifyArtistSearchResults,
  SpotifyClientCredentialsAuth,
  SpotifySearchResults,
  SpotifySearchTypes,
  SpotifyTrack,
  SpotifyTrackSearchResults
}
