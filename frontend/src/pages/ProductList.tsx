import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { Product } from "../types/product.ts";
import { getProducts } from "../api/products.ts";
import ProductCard from "../components/ProductCard.tsx";
import "./ProductList.css";

function ProductList() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchParams] = useSearchParams();
    const search = searchParams.get("search") ?? ""; // the text typed in the header search box

    // Show only products whose name contains the search text (big/small letters do not matter)
    const shown = products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase()),
    );

    // Runs once, when the page is shown: ask the backend for the products
    useEffect(() => {
        getProducts()
            .then((data) => setProducts(data))
            .catch(() =>
                setError("Could not load products. Is the backend running?"),
            )
            .finally(() => setLoading(false));
    }, []);

    return (
        <main className="container page">
            <h1 className="page-title">All products</h1>

            {loading && <p>Loading products…</p>}
            {error && (
                <p role="alert" className="error">
                    {error}
                </p>
            )}

            {!loading && !error && (
                <>
                    <p className="page-subtitle">{shown.length} products</p>
                    {shown.length === 0 && <p>No products match “{search}”.</p>}
                    <div className="product-grid">
                        {shown.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}

export default ProductList;
