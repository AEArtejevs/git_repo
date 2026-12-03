// Requests to the backend's users routes (backend: online-shop/src/users)
import type { User } from '../types/user.ts'
import { API_URL } from './config.ts'

// GET /users: all customers (used to choose who is ordering at checkout)
export async function getUsers(): Promise<User[]> {
    const response = await fetch(`${API_URL}/users`)
    if (!response.ok) {
        throw new Error(`Could not load users (${response.status})`)
    }
    return response.json()
}
