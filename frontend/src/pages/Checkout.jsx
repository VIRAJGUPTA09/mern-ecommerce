import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function Checkout() {
    const userId = localStorage.getItem("userId");
    const [address, setAddress] = useState([]);
    const [selectAddress, setSelectAddress] = useState(null);
    const [cart, setCart] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!userId) {
            navigate("/");
            return;
        }

        // Fetch cart
        api.get(`/cart/${userId}`).then((res) => {
            console.log("Cart Data:", res.data); // DEBUG
            setCart(res.data);
        });

        // Fetch addresses
        api.get(`/address/${userId}`).then((res) => {
            setAddress(res.data);
            setSelectAddress(res.data[0] || null);
        });
    }, [userId, navigate]);

    // Loading state
    if (!cart) {
        return <div>Loading...</div>;
    }

    // ✅ Safe total calculation
    const total = (cart?.items || []).reduce((sum, i) => {
        return sum + ((i?.quantity || 0) * (i?.product?.price || 0));
    }, 0);

    // ✅ Place order function
    const placeOrder = async () => {
        if (!selectAddress) {
            alert("Please select an address");
            return;
        }

        try {
            await api.post("/order/place", {
                userId, // ✅ fixed
                address: selectAddress,
            });

            alert("Order placed successfully!");
            navigate("/orders"); // optional redirect
        } catch (err) {
            console.error(err);
            alert("Failed to place order");
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-4">Checkout</h1>

            {/* Address Section */}
            <h2 className="font-semibold mb-2">Select Address</h2>
            {address.length === 0 && <p>No address found</p>}

            {address.map((addr) => (
                <label
                    key={addr._id}
                    className="block border p-3 rounded cursor-pointer mb-3"
                >
                    <input
                        type="radio"
                        name="address"
                        checked={selectAddress?._id === addr._id}
                        onChange={() => setSelectAddress(addr)}
                        className="mr-2"
                    />

                    <strong>{addr.fullName}</strong>
                    <p className="text-sm">
                        {addr.addressLine}, {addr.city}, {addr.state} -{" "}
                        {addr.pincode}
                    </p>
                    <p className="text-sm">{addr.phone}</p>
                </label>
            ))}

            {/* Order Summary */}
            <h2 className="font-semibold mb-2 mt-6">Order Summary</h2>
            <p className="text-lg font-bold">Total Amount: ₹{total}</p>

            {/* Place Order Button */}
            <button
                onClick={placeOrder}
                className="mt-4 w-full bg-green-500 text-white p-2 rounded hover:bg-green-600"
            >
                Place Order (COD)
            </button>
        </div>
    );
}