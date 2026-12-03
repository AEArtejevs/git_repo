// Requests to the backend's orders routes (backend: online-shop/src/orders)
import type { NewOrder, Order } from '../types/order.ts'
import { API_URL } from './config.ts'

// POST /orders: create a new order and get it back (with its new id)
export async function createOrder(order: NewOrder): Promise<Order> {
    const response = await fetch(`${API_URL}/orders`, {
        method: 'POST', // fetch uses GET unless we say otherwise
        headers: { 'Content-Type': 'application/json' }, // tells the backend "the body is JSON"
        body: JSON.stringify(order), // the order, turned into JSON text
    })
    if (!response.ok) {
        throw new Error(`Could not place the order (${response.status})`)
    }
    return response.json()
}

// GET /orders/:id: one order, or null when it does not exist
export async function getOrder(id: number): Promise<Order | null> {
    const response = await fetch(`${API_URL}/orders/${id}`)
    if (response.status === 404) {
        return null
    }
    if (!response.ok) {
        throw new Error(`Could not load the order (${response.status})`)
    }
    // The backend sends an empty answer when the order does not exist
    const text = await response.text()
    return text ? JSON.parse(text) : null
}
