// Same fields as the Product table in the backend
export type Product = {
    id: number
    name: string
    price: number // in cents: 1999 = 19.99 €
    stock: number
}