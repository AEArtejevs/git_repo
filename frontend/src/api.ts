import type { Product } from './types.ts'

// Where the backend runs. Can be changed in .env with VITE_API_URL.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export async function getProducts(): Promise<Product[]> {
    const response = await fetch(`${API_URL}/products`)
    if (!response.ok) {
        throw new Error(`Could not load products (${response.status})`)
    }
    return response.json()
}

export async function getProduct(id: number): Promise<Product | null> {
    const response = await fetch(`${API_URL}/products/${id}`)
    if (response.status === 404) {
        return null
    }
    if (!response.ok) {
        throw new Error(`Could not load product (${response.status})`)
    }
    // The backend sends an empty answer when the product does not exist
    const text = await response.text()
    return text ? JSON.parse(text) : null
}