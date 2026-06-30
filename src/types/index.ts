export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  avatar: string | null
  avatar_url: string | null
  is_admin: boolean
  created_at: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  is_active: boolean
}

export interface ProductImage {
  id: number
  product_id: number
  image: string
  is_primary: boolean
}

export interface Product {
  id: number
  category_id: number
  name: string
  slug: string
  description: string | null
  price: string
  stock: number
  is_active: boolean
  category?: Category
  images?: ProductImage[]
  primary_image?: ProductImage
  reviews_avg_rating?: number
  reviews_count?: number
}

export interface WishlistItem {
  id: number
  user_id: number
  product_id: number
  product: Product
}

export interface CartItem {
  id: number
  cart_id: number
  product_id: number
  quantity: number
  product: Product
}

export interface Cart {
  id: number
  user_id: number
  items: CartItem[]
}

export interface Order {
  id: number
  user_id: number
  order_number: string
  status: 'pending' | 'completed' | 'cancelled'
  total: string
  discount_amount: string
  promotion_id: number | null
  created_at: string
  items?: OrderItem[]
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  quantity: number
  price: string
  product: Product
}

export interface Review {
  id: number
  user_id: number
  product_id: number
  rating: number
  comment: string | null
  created_at: string
  user: User
}
