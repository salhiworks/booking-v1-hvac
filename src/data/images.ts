import { asset } from '@/lib/asset'

/**
 * Every photo on the site, in one place. Replace a file in public/images to change it everywhere.
 * All photos: Unsplash License (free for commercial use). Credits: README.md → "Photography".
 */
export interface SiteImage {
  src: string
  srcSet?: string
  alt: string
}

export const images = {
  room: {
    src: asset('/images/room.webp'),
    srcSet: `${asset('/images/room-900.webp')} 900w, ${asset('/images/room.webp')} 1920w`,
    alt: 'A quiet living room with a gray sofa, morning light falling across the wall from a window.',
  },
  outdoorUnit: {
    src: asset('/images/outdoor-unit.webp'),
    srcSet: `${asset('/images/outdoor-unit-780.webp')} 780w, ${asset('/images/outdoor-unit.webp')} 1100w`,
    alt: 'The round fan of an outdoor air conditioning unit behind its white grille, beside a house wall.',
  },
} satisfies Record<string, SiteImage>
