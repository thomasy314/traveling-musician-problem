// import { type } from 'arktype'

// const ArtistValidator = type({
//   id: type.string,
//   name: type.string
// }).onUndeclaredKey('delete')
// type Artist = typeof ArtistValidator.infer

// const ArtistFeatureRelationshipValidator = type({
//   artist: ArtistValidator,
//   featuredArtist: ArtistValidator,
//   metadata: {
//     collaborationCount: type.number,
//     songs: type.string.array()
//   }
// })
// type ArtistFeatureRelationship = typeof ArtistFeatureRelationshipValidator.infer

// type ArtistRelationshipType = 'collaboration' | 'blog'

// const ArtistRelationshipCollaborationValidator = type({
//   type: "'collaboration'",
//   artist1: ArtistValidator,
//   artist2: ArtistValidator,
//   metadata: {
//     collaborationCount: type.number,
//     songs: type.string.array()
//   }
// })
// type ArtistRelationshipCollaboration = typeof ArtistRelationshipCollaborationValidator.infer

// const ArtistRelationshipBlogValidator = type({
//   type: "'blog'",
//   artist1: ArtistValidator,
//   artist2: ArtistValidator,
//   metadata: {
//     blogUrl: type.string
//   }
// })
// type ArtistRelationshipBlog = typeof ArtistRelationshipBlogValidator.infer

// const ArtistRelationshipValidator = ArtistRelationshipCollaborationValidator.or(
//   ArtistRelationshipBlogValidator
// )
// type ArtistRelationship = ArtistRelationshipCollaboration | ArtistRelationshipBlog

// export {
//   ArtistFeatureRelationshipValidator,
//   ArtistRelationshipCollaborationValidator,
//   ArtistRelationshipValidator,
//   ArtistValidator
// }
// export type {
//   Artist,
//   ArtistFeatureRelationship,
//   ArtistRelationship,
//   ArtistRelationshipBlog,
//   ArtistRelationshipCollaboration,
//   ArtistRelationshipType
// }
