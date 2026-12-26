
const db = require("../config/database");

// CREATE ORDER
exports.createOrder = async (req, res) => {
    let connection;

    try {
        const userId = req.session.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login before placing an order."
            });
        }

        const {
            items,
            name,
            email,
            phone,
            address,
            city,
            state,
            pincode
        } = req.body;

        const paymentMethod = req.body.paymentMethod || req.body.payment_method;

        if (
            !items || !Array.isArray(items) || items.length === 0 ||
            !name || !email || !phone || !address ||
            !city || !state || !pincode ||
            !["COD", "Online"].includes(paymentMethod)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required order details."
            });
        }

        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const productId = Number(item.id || item.product_id);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(productId) || productId <= 0 ||
                !Number.isInteger(quantity) || quantity <= 0
            ) {
                throw new Error("Invalid product or quantity.");
            }

            const [products] = await connection.query(
                "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
                [productId]
            );

            if (products.length === 0) {
                throw new Error("Product not found.");
            }

            const product = products[0];

            if (product.stock < quantity) {
                throw new Error(product.name + " has insufficient stock.");
            }

            const price = Number(product.price);
            totalAmount += price * quantity;

            orderItems.push({
                productId,
                quantity,
                price
            });
        }

        const [orderResult] = await connection.query(
            `INSERT INTO orders
            (user_id, customer_name, email, phone, address, city, state,
             pincode, total_amount, payment_method)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                name,
                email,
                phone,
                address,
                city,
                state,
                pincode,
                totalAmount,
                paymentMethod
            ]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.productId,
                    item.quantity,
                    item.price
                ]
            );

            await connection.query(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                [item.quantity, item.productId]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            orderId,
            totalAmount
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Create order error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Unable to place order."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// GET MY ORDERS
exports.getMyOrders = async (req, res) => {
    try {
        const userId = req.session.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Please login to view your orders."
            });
        }

        const [orders] = await db.promise().query(
            `SELECT
                o.id,
                o.total_amount,
                o.status,
                o.created_at,
                o.payment_method,
                oi.product_id,
                oi.quantity,
                oi.price,
                p.name AS product_name
             FROM orders o
             LEFT JOIN order_items oi ON o.id = oi.order_id
             LEFT JOIN products p ON oi.product_id = p.id
             WHERE o.user_id = ?
             ORDER BY o.created_at DESC`,
            [userId]
        );

        const orderMap = {};

        orders.forEach(row => {
            if (!orderMap[row.id]) {
                orderMap[row.id] = {
                    id: row.id,
                    total_amount: row.total_amount,
                    status: row.status,
                    created_at: row.created_at,
                    payment_method: row.payment_method,
                    items: []
                };
            }

            if (row.product_id) {
                orderMap[row.id].items.push({
                    name: row.product_name,
                    quantity: row.quantity,
                    price: Number(row.price)
                });
            }
        });

        res.json({
            success: true,
            orders: Object.values(orderMap)
        });

    } catch (error) {
        console.error("Fetch orders error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch orders."
        });
    }
};
