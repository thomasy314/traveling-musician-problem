import { Artist, Track } from './types'

function artistCollaboratorsRankedByTrackCount(
  tracks: Track[],
  targetArtistId: string
): { artist: Artist; trackCount: number }[] {
  const collaboratorTrackCount: Record<string, { artist: Artist; trackCount: number }> = {}

  tracks.forEach((track) => {
    track.artists.forEach((artist) => {
      if (artist.clientSpecificId !== targetArtistId) {
        if (!collaboratorTrackCount[artist.clientSpecificId]) {
          collaboratorTrackCount[artist.clientSpecificId] = { artist, trackCount: 0 }
        }
        collaboratorTrackCount[artist.clientSpecificId].trackCount += 1
      }
    })
  })

  return Object.values(collaboratorTrackCount).sort((a, b) => b.trackCount - a.trackCount)
}

export { artistCollaboratorsRankedByTrackCount }
