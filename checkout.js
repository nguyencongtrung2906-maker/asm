let cart = JSON.parse(localStorage.getItem("cart")) || [];
const SHIPPING_FEE = 30000;

const formatVND = n => n.toLocaleString("vi-VN") + " ₫";

function renderCheckout() {
  const summary = document.getElementById("order-summary");
  const grandTotalEl = document.getElementById("grand-total");
  if (!summary || !grandTotalEl) return;

  if (cart.length === 0) {
    summary.innerHTML = "<p>Giỏ hàng trống, vui lòng mua sản phẩm trước</p>";
    grandTotalEl.textContent = formatVND(0);
    return;
  }

  summary.innerHTML = cart.map(i =>
    `<p>${i.name} x${i.quantity} - ${formatVND(i.price * i.quantity)}</p>`
  ).join("");

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0) + SHIPPING_FEE;
  grandTotalEl.textContent = formatVND(total);
}

async function placeOrder() {
  if (cart.length === 0) {
    alert("Giỏ hàng trống!");
    return;
  }

  const fullname = document.getElementById("fullname").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const city = document.getElementById("city").value;
  const payment = document.getElementById("payment-method").value;

  if (!fullname || !phone || !address) {
    alert("Vui lòng điền đầy đủ thông tin giao hàng");
    return;
  }

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0) + SHIPPING_FEE;

  const order = {
    customer: { name: fullname, phone, address, city },
    items: cart.map(i => ({
      id: i.id,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      image: i.image // thêm trường image để admin hiển thị
    })),
    total,
    payment,
    shippingFee: SHIPPING_FEE,
    date: new Date().toISOString(),
    status: "Đang xử lý"
  };

  try {
    const res = await fetch("http://localhost:3000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });

    if (!res.ok) throw new Error("Không thể lưu đơn hàng");

    alert("🎉 Đặt hàng thành công! Cảm ơn bạn đã mua hàng.");
    localStorage.removeItem("cart");
    window.location.href = "ASM1.html";

  } catch (err) {
    console.error(err);
    alert("❌ Có lỗi khi đặt hàng, vui lòng thử lại!");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderCheckout();
  const btn = document.getElementById("continue-btn");
  if (btn) {
    btn.type = "button";
    btn.addEventListener("click", placeOrder);
  }
});
