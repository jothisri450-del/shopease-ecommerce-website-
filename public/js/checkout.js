
document.addEventListener("DOMContentLoaded", function () {

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const itemsContainer = document.getElementById("checkoutItems");
    const subtotalElement = document.getElementById("checkoutSubtotal");
    const totalElement = document.getElementById("checkoutTotal");
    const form = document.getElementById("checkoutForm");
    const message = document.getElementById("checkoutMessage");
    const submitButton = form.querySelector("button[type='submit']");

    function formatPrice(price) {
        return "₹" + Number(price).toLocaleString("en-IN");
    }

    function displaySummary() {
        itemsContainer.innerHTML = "";

        if (cart.length === 0) {
            itemsContainer.textContent = "Your cart is empty.";
            subtotalElement.textContent = "₹0";
            totalElement.textContent = "₹0";
            submitButton.disabled = true;
            return;
        }

        let subtotal = 0;

        cart.forEach(item => {
            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;

            subtotal += price * quantity;

            const row = document.createElement("div");
            row.className = "order-item";

            const name = document.createElement("span");
            name.textContent = `${item.name} × ${quantity}`;

            const amount = document.createElement("span");
            amount.textContent = formatPrice(price * quantity);

            row.appendChild(name);
            row.appendChild(amount);
            itemsContainer.appendChild(row);
        });

        subtotalElement.textContent = formatPrice(subtotal);
        totalElement.textContent = formatPrice(subtotal);
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (cart.length === 0) {
            message.textContent = "Your cart is empty.";
            return;
        }

        const customer = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            pincode: document.getElementById("pincode").value.trim(),
            address: document.getElementById("address").value.trim(),
            city: document.getElementById("city").value.trim(),
            state: document.getElementById("state").value.trim(),
            payment: document.querySelector('input[name="payment"]:checked').value,

            items: cart.map(item => ({
                id: item.id,
                quantity: Number(item.quantity)
            }))
        };

        try {
            submitButton.disabled = true;
            submitButton.textContent = "Placing Order...";

            const response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify(customer)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Order could not be placed.");
            }

            localStorage.removeItem("cart");

            message.style.color = "#477b5b";
            message.textContent =
                `Order #${data.orderId} placed successfully!`;

            setTimeout(() => {
                window.location.href = "/orders.html";
            }, 1800);

        } catch (error) {
            message.style.color = "#a33";
            message.textContent = error.message;
            submitButton.disabled = false;
            submitButton.textContent = "Continue to Place Order →";
        }
    });

    displaySummary();
});
