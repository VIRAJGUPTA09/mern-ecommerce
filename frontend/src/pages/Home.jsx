import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router";

export default function Home() {
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [category, setCategory] = useState("");

    const loadProducts = async () => {
        const res = await api.get(`/products?search=${searchTerm}&category=${category}`);
        setProducts(res.data);
    };

    useEffect(() => {
        loadProducts();
    }, [searchTerm, category]);

    const addToCart = async (productId) => {
        const userId = localStorage.getItem("userId");
        if (!userId) {
            alert("Please log in to add items to your cart.");
            return;
        }

        const res = await api.post(`/cart/add`, { userId, productId });

        const total = res.data.cart.items.reduce(
            (sum, item) => sum + item.productId.price * item.quantity,
            0
        );

        localStorage.setItem("cartTotal", total);
        window.dispatchEvent(new Event("cartUpdated"));
    };

    return (
        <div className="p-6">
            {/* Search + Filter */}
            <div className="mb-4 flex gap-3">
                <input
                    placeholder="Search Products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border px-3 py-2 rounded w-1/2"
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="border px-3 py-2 rounded"
                >
                    <option value="">All Categories</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Mobiles">Mobiles</option>
                    <option value="Tablets">Tablets</option>
                </select>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {products.map((product) => (
                    <div
                        key={product._id}
                        className="border p-4 rounded shadow hover:shadow-lg transition flex flex-col justify-between bg-white"
                    >
                        <Link to={`/product/${product._id}`}>
                            {/* Image */}
                            <div className="h-40 flex items-center justify-center">
                                <img
                                    src={
                                        product.image?.startsWith("data:")
                                            ? product.image
                                            : product.image?.startsWith("http")
                                            ? product.image
                                            : `/images/${product.image}`
                                    }
                                    alt={product.title}
                                    className="max-h-full object-contain"
                                />
                            </div>

                            {/* Title */}
                            <h2 className="mt-2 font-semibold text-lg text-center">
                                {product.title}
                            </h2>

                            {/* Price */}
                            <p className="text-gray-600 text-center">
                                ₹{product.price}
                            </p>
                        </Link>

                        {/* Button */}
                        <button
                            onClick={() => addToCart(product._id)}
                            className="mt-4 bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600"
                        >
                            Add to Cart
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}