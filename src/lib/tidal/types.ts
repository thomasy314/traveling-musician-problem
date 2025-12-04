import { type } from 'arktype'

const OauthRedirectBackValidator = type({
  code: type.string
})
type OauthRedirectBack = typeof OauthRedirectBackValidator.infer

const UserValidator = type({
  data: {
    id: type.string,
    attributes: {
      username: type.string,
      country: type.string,
      email: type.keywords.string.email,
      emailVerified: type.boolean,
      firstName: type.string,
      lastName: type.string
    }
  }
})
type User = typeof UserValidator.infer

const RelationshipValidator = type({
  albums: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  artists: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  genres: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  lyrics: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  owners: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  providers: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  radio: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  shares: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  similarTracks: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  sourceFile: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  },
  trackStatistics: {
    links: {
      next: type.string.optional(),
      self: type.string
    }
  }
})
type Relationship = typeof RelationshipValidator.infer

const TrackValidator = type({
  id: type.string,
  type: type.string,
  attributes: {
    accessType: type.string,
    availability: type.string.array(),
    bpm: type.number.optional(),
    copyright: {
      text: type.string
    },
    createdAt: type.string.optional(),
    duration: type.string,
    explicit: type.boolean,
    externalLinks: type({
      href: type.string,
      meta: {
        type: type.string
      }
    }).array(),
    isrc: type.string,
    key: type.string.optional(),
    keyScale: type.string.optional(),
    mediaTags: type.string.array(),
    popularity: type.number,
    spotlighted: type.boolean,
    title: type.string,
    toneTags: type.string.array().optional()
  },
  relationships: RelationshipValidator.optional()
})
type Track = typeof TrackValidator.infer

const UserTracksValidator = type({
  data: type({
    id: type.string
  }).array(),
  included: TrackValidator.array().optional()
})
type UserTracks = typeof UserTracksValidator.infer

export { OauthRedirectBackValidator, TrackValidator, UserTracksValidator, UserValidator }
export type { OauthRedirectBack, Track, User, UserTracks }
