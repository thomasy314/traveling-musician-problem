import { Type, type } from 'arktype'

const ArtistValidator = type({
  clientSpecificId: type.string,
  name: type.string
})
type Artist = typeof ArtistValidator.infer

const TrackValidator = type({
  clientSpecificId: type.string,
  title: type.string,
  artists: ArtistValidator.array()
})

type Track = typeof TrackValidator.infer

const AlbumValidator = type({
  clientSpecificId: type.string,
  title: type.string,
  tracks: TrackValidator.array()
})
type Album = typeof AlbumValidator.infer

// Relationship types
type ArtistRelationshipType = 'feature' | 'blog'

const makeArtistRelationship = <Output, Def>(
  relType: ArtistRelationshipType,
  metadataValidator: Type<Output, Def>
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
) =>
  type({
    type: `'${relType}'` as const,
    artist1: ArtistValidator,
    artist2: ArtistValidator,
    metadata: metadataValidator
  })

// Feature relationship
const ArtistFeatureMetadataValidator = type({
  collaborationCount: type.number,
  songs: type.string.array()
})
type ArtistFeatureMetadata = typeof ArtistFeatureMetadataValidator.infer

const ArtistFeatureRelationshipValidator = makeArtistRelationship(
  'feature',
  ArtistFeatureMetadataValidator
)
type ArtistFeatureRelationship = typeof ArtistFeatureRelationshipValidator.infer

// Blog relationship
const ArtistRelationshipBlogMetadataValidator = type({
  blogUrl: type.string
})

type ArtistRelationshipBlogMetadata = typeof ArtistRelationshipBlogMetadataValidator.infer

const ArtistRelationshipBlogValidator = makeArtistRelationship(
  'blog',
  ArtistRelationshipBlogMetadataValidator
)
type ArtistRelationshipBlog = typeof ArtistRelationshipBlogValidator.infer

// Union of relationships
const ArtistRelationshipValidator = ArtistFeatureRelationshipValidator.or(
  ArtistRelationshipBlogValidator
)
type ArtistRelationship = ArtistFeatureRelationship | ArtistRelationshipBlog

export {
  AlbumValidator,
  ArtistFeatureRelationshipValidator,
  ArtistRelationshipBlogValidator,
  ArtistRelationshipValidator,
  ArtistValidator,
  TrackValidator
}
export type {
  Album,
  Artist,
  ArtistFeatureMetadata,
  ArtistFeatureRelationship,
  ArtistRelationship,
  ArtistRelationshipBlog,
  ArtistRelationshipBlogMetadata,
  Track
}
