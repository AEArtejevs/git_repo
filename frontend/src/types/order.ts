// Same fields as the Order and OrderItem tables in the backend (order.entity.ts)
import type { Product } from './product.ts'
import type { User } from './user.ts'

// An order can only have one of these 3 statuses (the OrderStatus enum in the backend)
export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED'

// One line of an order: which product, how many, and the price at the moment of ordering
export type OrderItem = {
    id: number
    orderId: number
    productId: number
    quantity: number
    price: number // in cents, price of ONE piece when the order was made
    product: Product // the backend sends the full product too (include in the service)
}

// An order as the backend sends it back (with its user and its lines)
export type Order = {
    id: number
    userId: number
    status: OrderStatus
    total: number // in cents
    createdAt: string // date and time as text, e.g. "2026-11-29T14:05:00.000Z"
    user: User
    items: OrderItem[]
}

// What the frontend sends to POST /orders to create a new order
export type NewOrder = {
    userId: number
    total: number // in cents
    items: { productId: number; quantity: number; price: number }[]
}
