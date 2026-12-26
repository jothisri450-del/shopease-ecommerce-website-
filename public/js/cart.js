
document.addEventListener("DOMContentLoaded", function () {

    const cartItems = document.getElementById("cartItems");
    const subtotalElement = document.getElementById("subtotal");
    const totalElement = document.getElementById("total");
    const checkoutBtn = document.getElementById("checkoutBtn");

    let cart = JSON.parse(localStorage.getItem("cart") || "[]");

    function formatPrice(price) {
        return "₹" + Number(price).toLocaleString("en-IN");
    }

    function saveCart() {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    function renderCart() {

        cartItems.innerHTML = "";

        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-message">
                    <h3>Your cart is empty.</h3>
                    <p>Discover something beautiful from our collection.</p>
                    <a href="/products.html">Explore Products →</a>
                </div>
            `;

            subtotalElement.textContent = "₹0";
            totalElement.textContent = "₹0";
            return;
        }

        let subtotal = 0;

        cart.forEach((item, index) => {

            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;

            subtotal += price * quantity;

            const row = document.createElement("div");
            row.className = "cart-item";

            const img = document.createElement("img");
            img.src = item.image || "https://placehold.co/300x300/f0f1e9/203b30?text=ShopEase";
            img.alt = item.name;

            img.onerror = function () {
                this.onerror = null;
                this.src = "https://placehold.co/300x300/f0f1e9/203b30?text=ShopEase";
            };

            const info = document.createElement("div");
            info.className = "item-info";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const priceText = document.createElement("p");
            priceText.textContent = formatPrice(price);

            const actions = document.createElement("div");
            actions.className = "item-actions";

            const quantityBox = document.createElement("div");
            quantityBox.className = "quantity";

            const minus = document.createElement("button");
            minus.textContent = "−";
            minus.type = "button";

            const quantityText = document.createElement("span");
            quantityText.textContent = quantity;

            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.type = "button";

            const remove = document.createElement("button");
            remove.className = "remove-btn";
            remove.textContent = "Remove";
            remove.type = "button";

            minus.addEventListener("click", function () {
                if (Number(cart[index].quantity) > 1) {
                    cart[index].quantity--;
                    saveCart();
                    renderCart();
                }
            });

            plus.addEventListener("click", function () {
                cart[index].quantity++;
                saveCart();
                renderCart();
            });

            remove.addEventListener("click", function () {
                cart.splice(index, 1);
                saveCart();
                renderCart();
            });

            quantityBox.appendChild(minus);
            quantityBox.appendChild(quantityText);
            quantityBox.appendChild(plus);

            actions.appendChild(quantityBox);
            actions.appendChild(remove);

            info.appendChild(name);
            info.appendChild(priceText);
            info.appendChild(actions);

            row.appendChild(img);
            row.appendChild(info);

            cartItems.appendChild(row);
        });

        subtotalElement.textContent = formatPrice(subtotal);
        totalElement.textContent = formatPrice(subtotal);
    }

    checkoutBtn.addEventListener("click", function () {

        if (cart.length === 0) {
            alert("Your cart is empty. Please add products first.");
            return;
        }

        window.location.href = "/checkout.html";
    });

    renderCart();

});
