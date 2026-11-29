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