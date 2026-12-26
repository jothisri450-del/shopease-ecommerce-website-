
document.addEventListener("DOMContentLoaded", () => {

    const ordersList = document.getElementById("ordersList");
    const message = document.getElementById("ordersMessage");

    async function loadOrders() {
        try {
            const response = await fetch("/api/orders/my-orders", {
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load orders.");
            }

            message.textContent = "";

            if (data.orders.length === 0) {
                ordersList.innerHTML = `
                    <div class="empty-orders">
                        <h3>No Orders Yet!</h3>
                        <p>Your shopping history will appear here.</p>
                        <a href="/products.html" class="shop-btn">
                            Start Shopping
                        </a>
                    </div>
                `;
                return;
            }

            data.orders.forEach(order => {
                const card = document.createElement("div");
                card.className = "order-card";

                const top = document.createElement("div");
                top.className = "order-top";

                const details = document.createElement("div");
                const heading = document.createElement("h3");
                heading.textContent = `Order #${order.id}`;

                const date = document.createElement("p");
                date.textContent = "Placed: " +
                    new Date(order.created_at).toLocaleDateString("en-IN");

                details.append(heading, date);

                const status = document.createElement("span");
                status.className = "order-status";
                status.textContent = order.status;

                top.append(details, status);

                const products = document.createElement("div");
                products.className = "order-products";

                (order.items || []).forEach(item => {
                    const line = document.createElement("p");
                    line.textContent =
                        `${item.name} × ${item.quantity} — ₹${Number(item.price * item.quantity).toLocaleString("en-IN")}`;
                    products.appendChild(line);
                });

                const bottom = document.createElement("div");
                bottom.className = "order-bottom";

                const payment = document.createElement("span");
                payment.className = "order-payment";
                payment.textContent = "Payment: " + order.payment_method;

                const total = document.createElement("span");
                total.className = "order-total";
                total.textContent =
                    "Total: ₹" + Number(order.total_amount).toLocaleString("en-IN");

                bottom.append(payment, total);
                card.append(top, products, bottom);
                ordersList.appendChild(card);
            });

        } catch (error) {
            message.textContent = error.message;
        }
    }

    document.getElementById("logoutBtn").addEventListener("click", async () => {
        await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        window.location.href = "/login.html";
    });

    loadOrders();
});
