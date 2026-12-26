
document.addEventListener("DOMContentLoaded", function () {

    const productContainer = document.getElementById("productContainer");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const productCount = document.getElementById("productCount");
    const cartCount = document.getElementById("cartCount");

    let allProducts = [];

    // Product images
    const images = {
        "Smart Watch": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
        "Wireless Headphones": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
        "Men T-Shirt": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
        "Ladies Handbag": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700",
        "Running Shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
    };

    // Update cart count
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");

        const total = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 1), 0
        );

        if (cartCount) {
            cartCount.textContent = total;
        }
    }

    // Display products
    function displayProducts(products) {

        productContainer.innerHTML = "";

        if (products.length === 0) {
            productContainer.innerHTML =
                "<p class='loading-message'>No products found.</p>";

            productCount.textContent = "0 products";
            return;
        }

        productCount.textContent = products.length + " products";

        products.forEach(function (product) {

            const card = document.createElement("article");
            card.className = "product-card";

            const image = document.createElement("img");
            image.src = images[product.name] ||
                "https://placehold.co/600x500/f0f1e9/203b30?text=ShopEase";
            image.alt = product.name;
            image.loading = "lazy";

            image.onerror = function () {
                this.onerror = null;
                this.src = "https://placehold.co/600x500/f0f1e9/203b30?text=ShopEase";
            };

            const imageContainer = document.createElement("div");
            imageContainer.className = "product-image";
            imageContainer.appendChild(image);

            const info = document.createElement("div");
            info.className = "product-info";

            const category = document.createElement("p");
            category.className = "product-category";
            category.textContent = product.category || "Collection";

            const name = document.createElement("h3");
            name.textContent = product.name;

            const description = document.createElement("p");
            description.className = "product-description";
            description.textContent = product.description || "Discover this product at ShopEase.";

            const bottom = document.createElement("div");
            bottom.className = "product-bottom";

            const price = document.createElement("span");
            price.className = "product-price";
            price.textContent = "₹" + Number(product.price).toLocaleString("en-IN");

            const button = document.createElement("button");
            button.className = "add-cart-btn";
            button.textContent = "Add to Cart +";
            button.type = "button";

            button.addEventListener("click", function () {
                addToCart(product, button);
            });

            bottom.appendChild(price);
            bottom.appendChild(button);

            info.appendChild(category);
            info.appendChild(name);
            info.appendChild(description);
            info.appendChild(bottom);

            card.appendChild(imageContainer);
            card.appendChild(info);

            productContainer.appendChild(card);
        });
    }

    // Add to cart
    function addToCart(product, button) {

        let cart = JSON.parse(localStorage.getItem("cart") || "[]");

        const existing = cart.find(
            item => Number(item.id) === Number(product.id)
        );

        if (existing) {
            existing.quantity = Number(existing.quantity || 1) + 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image: images[product.name] || "",
                quantity: 1
            });
        }

        localStorage.setItem("cart", JSON.stringify(cart));

        updateCartCount();

        button.textContent = "Added ✓";

        setTimeout(function () {
            button.textContent = "Add to Cart +";
        }, 1200);
    }

    // Search and category filter
    function filterProducts() {

        const search = searchInput.value.toLowerCase().trim();
        const category = categoryFilter.value.toLowerCase();

        const filtered = allProducts.filter(function (product) {

            const name = String(product.name || "").toLowerCase();
            const description = String(product.description || "").toLowerCase();
            const productCategory = String(product.category || "").toLowerCase();

            return (
                (name.includes(search) || description.includes(search)) &&
                (!category || productCategory === category)
            );
        });

        displayProducts(filtered);
    }

    // Fetch products from API
    async function fetchProducts() {

        productContainer.innerHTML =
            "<p class='loading-message'>Loading our collection...</p>";

        try {

            const response = await fetch("/api/products", {
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("API returned status " + response.status);
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.products)) {
                throw new Error("Invalid product API response");
            }

            allProducts = data.products;

            displayProducts(allProducts);

        } catch (error) {

            console.error("PRODUCT LOADING ERROR:", error);

            productContainer.innerHTML =
                "<p class='loading-message'>Unable to load products. Please check the browser console.</p>";

            productCount.textContent = "Loading failed";
        }
    }

    // Event listeners
    searchInput.addEventListener("input", filterProducts);
    categoryFilter.addEventListener("change", filterProducts);

    updateCartCount();
    fetchProducts();

});
