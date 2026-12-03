import type { Product } from "../types/product.ts";
import { formatPrice } from "../utils/formatPrice.ts";
import "./ProductCard.css";
import { Link } from 'react-router'
import { useCart } from "../context/CartContext.ts";

type Props = {
    product: Product;
};

function stockText(stock: number): string {
    if (stock === 0) return "Sold out";
    if (stock <= 10) return `Only ${stock} left`;
    return `${stock} in stock`;
}

function ProductCard({ product }: Props) {
    // add() puts a product into the shared cart (see context/CartProvider.tsx)
    const { add } = useCart();
    const soldOut = product.stock === 0;

    return (
        <article className="product-card">
            <div className="product-picture" aria-hidden="true">
                <svg
                    width="64"
                    height="64"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M3 7l9-4 9 4-9 4z" />
                    <path d="M3 7v10l9 4 9-4V7" />
                    <path d="M12 11v10" />
                </svg>
            </div>

            <div className="product-body">
                <h2 className="product-name">
                    <Link to={`/product/${product.id}`}>
                        {product.name}
                    </Link>
                </h2>
                <p
                    className={
                        soldOut
                            ? "product-stock product-stock-none"
                            : "product-stock"
                    }
                >
                    {stockText(product.stock)}
                </p>

                <div className="product-bottom">
                    <span className="product-price">
                        {formatPrice(product.price)}
                    </span>
                    <button
                        type="button"
                        className="add-button"
                        disabled={soldOut}
                        // onClick runs when the button is clicked: add 1 piece of this product
                        onClick={() => add(product, 1)}
                    >
                        {soldOut ? "Sold out" : "Add to cart"}
                    </button>
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
