
const db = require("../config/database");

// Get all products with search and category filters
exports.getProducts = async (req, res) => {
    try {
        const { search, category } = req.query;

        let sql = "SELECT * FROM products WHERE 1=1";
        let values = [];

        if (search) {
            sql += " AND (name LIKE ? OR description LIKE ?)";
            values.push(`%${search}%`, `%${search}%`);
        }

        if (category) {
            sql += " AND category = ?";
            values.push(category);
        }

        sql += " ORDER BY created_at DESC";

        const [products] = await db.promise().query(sql, values);

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch products"
        });
    }
};

// Get a single product
exports.getProductById = async (req, res) => {
    try {
        const [products] = await db.promise().query(
            "SELECT * FROM products WHERE id = ?",
            [req.params.id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            product: products[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch product"
        });
    }
};
