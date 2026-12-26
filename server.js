
const express = require("express");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const app = express();
const db = require("./config/database");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
app.use("/api/products", productRoutes);
app.get("/products.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "products.html"));
});
// Checkout page
app.get("/checkout.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "checkout.html"));
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || "ecommerce-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
// Static files
app.use(express.static(path.join(__dirname, "public")));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "index.html"));
});

// Server
const PORT = process.env.PORT || 3000;
// Cart page
app.get("/cart.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "cart.html"));
});
app.get("/login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "login.html"));
});
app.get("/register.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "register.html"));
});
app.get("/orders.html", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "orders.html"));
});
app.listen(PORT, () => {
    console.log(`E-Commerce server running at http://localhost:${PORT}`);
});
