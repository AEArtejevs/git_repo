import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Product } from "../types/product.ts";
import { getProduct } from "../api/products.ts";
import { formatPrice } from "../utils/formatPrice.ts";
import "./ProductPage.css";
import { useCart } from "../context/CartContext.ts";

function ProductPage() {
    const { id } = useParams();
    // add() puts a product into the shared cart (see context/CartProvider.tsx)
    const { add } = useCart();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [quantity, setQuantity] = useState(1);

    // Runs when the page opens, and again if the id in the address changes
    useEffect(() => {
        getProduct(Number(id))
            .then((data) => setProduct(data))
            .catch(() =>
                setError(
                    "Could not load this product. Is the backend running?",
                ),
            )
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <main className="container page">
                <p>Loading product…</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container page">
                <p role="alert" className="error">
                    {error}
                </p>
            </main>
        );
    }

    if (!product) {
        return (
            <main className="container page not-found">
                <h1 className="page-title">This product does not exist</h1>
                <p>It may have been deleted, or the link is wrong.</p>
                <Link to="/">Back to all products</Link>
            </main>
        );
    }

    const soldOut = product.stock === 0;

    return (
        <main className="container page">
            <nav aria-label="Breadcrumb" className="breadcrumb">
                <Link to="/">All products</Link> /{" "}
                <span aria-current="page">{product.name}</span>
            </nav>

            <div className="product-page">
                <div className="product-page-picture" aria-hidden="true">
                    <svg
                        width="160"
                        height="160"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M3 7l9-4 9 4-9 4z" />
                        <path d="M3 7v10l9 4 9-4V7" />
                        <path d="M12 11v10" />
                    </svg>
                </div>

                <div className="product-page-info">
                    <h1 className="page-title">{product.name}</h1>
                    <p className="product-page-price">
                        {formatPrice(product.price)}
                    </p>
                    <p className="product-page-stock">
                        {soldOut ? "Sold out" : `${product.stock} in stock`}
                    </p>

                    {!soldOut && (
                        <div className="buy-row">
                            <label htmlFor="quantity">Quantity</label>
                            <input
                                id="quantity"
                                type="number"
                                min={1}
                                max={product.stock}
                                value={quantity}
                                onChange={(event) =>
                                    setQuantity(Number(event.target.value))
                                }
                            />
                            {/* Adds the chosen number of pieces to the shared cart */}
                            <button
                                type="button"
                                className="add-button"
                                onClick={() => add(product, quantity)}
                            >
                                Add to cart
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}

export default ProductPage;
