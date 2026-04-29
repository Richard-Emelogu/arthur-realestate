export type PropertyType = 'sale' | 'rent' | 'land'

export interface Property {
  id?: string
  name: string
  price: string
  location: string
  type: PropertyType
  beds?: number
  baths?: number
  size: string
  description: string
  features: string[]        // e.g. ["Swimming Pool","Fitted Kitchen"]
  images: string[]          // Firebase Storage download URLs
  videoUrl?: string         // Firebase Storage download URL (optional)
  heroFeature: boolean      // show in hero slideshow?
  featured: boolean         // show in featured listings?
  status: 'available' | 'sold' | 'let'
  createdAt: number         // Date.now()
}
