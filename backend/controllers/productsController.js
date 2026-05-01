import Product from "../models/product.js";

// Create product
export const createProduct = async (req, res) => {
    try {
        const newProduct = await Product.create(req.body);
        res.json({
            message: "Product created successfully",
            newProduct
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// Get all products
// export const getProduct = async (req, res) => {
//     try {
//         const products = await Product.find();
//         res.json(products);
//     } catch (error) {
//         res.status(500).json({ message: "Server Error", error });
//     }
// };

export const getProduct = async (req, res) => {
    try {
        const { search, category } = req.query;

        let query = {};

        // 🔍 Search filter
        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

        // 📂 Category filter
        if (category) {
            query.category = { $regex: `^${category}$`, $options: "i" };
        }

        const products = await Product.find(query);

        res.json(products);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// Update product
export const updateProduct = async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json({
            message: "Product updated successfully",
            updated
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// Delete product
export const deleteProduct = async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};