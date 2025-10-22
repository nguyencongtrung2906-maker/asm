let products = [];
let categories = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const API_PRODUCTS = "http://localhost:3000/products";
const API_CATEGORIES = "http://localhost:3000/categories";

const formatVND = n => n.toLocaleString("vi-VN") + " ₫";

const loadData = async () => {
  try {
    const [resProducts, resCategories] = await Promise.all([
      fetch(API_PRODUCTS),
      fetch(API_CATEGORIES)
    ]);
    products = await resProducts.json();
    categories = await resCategories.json();
    renderProductDetail();
    initSearchPage();
    initTabs();
  } catch (err) {
    console.error(err);
  }
};

const updateCartCount = () => {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const el = document.querySelector("#cart-count");
  if (el) el.textContent = count;
};

const saveCart = () => {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
};

const addToCart = id => {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const index = cart.findIndex(item => item.id === id);
  if (index > -1) cart[index].quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  saveCart();
};

const renderProductList = (arr, containerId) => {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (arr.length === 0) {
    container.innerHTML = "<p>Không tìm thấy sản phẩm</p>";
    return;
  }
  container.innerHTML = arr.map(p => {
    const detailUrl = `ASMdetail.html?id=${encodeURIComponent(p.id)}`;
    const categoryName = categories.find(c => c.id === p.category)?.name || p.category;
    return `
      <div class="product">
        <div class="image-box">
          <a href="${detailUrl}">
            <img src="${p.image}" alt="${p.name}">
          </a>
          <div class="action-icons">
            <a href="${detailUrl}" title="Xem chi tiết"><i class="fa-solid fa-eye"></i></a>
            <span class="add-to-cart" data-id="${p.id}" title="Thêm vào giỏ">
              <i class="fa-solid fa-cart-plus"></i>
            </span>
          </div>
        </div>
        <h3><a href="${detailUrl}">${p.name}</a></h3>
        <p>${formatVND(p.price)}</p>
        <small>${categoryName}</small>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.id);
      alert("Đã thêm vào giỏ hàng!");
    });
  });
};

const renderProductDetail = () => {
  const id = new URLSearchParams(window.location.search).get("id");
  const product = products.find(p => p.id === id);
  const container = document.getElementById("product-detail");
  if (!container || !product) return;
  const categoryName = categories.find(c => c.id === product.category)?.name || product.category;
  container.innerHTML = `
    <div class="detail-left">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="detail-right">
      <h2>${product.name}</h2>
      <p class="price">${formatVND(product.price)}</p>
      <p class="category">Danh mục: ${categoryName}</p>
      <div class="options">
        <label for="size">Size:</label>
        <select id="size">
          <option value="S">S</option>
          <option value="M" selected>M</option>
          <option value="L">L</option>
          <option value="XL">XL</option>
        </select>
      </div>
      <div class="actions">
        <button class="add-cart">Thêm vào giỏ</button>
        <button class="buy-now">Mua ngay</button>
      </div>
    </div>
  `;

  container.querySelector(".add-cart").addEventListener("click", () => {
    addToCart(product.id);
    alert("Đã thêm vào giỏ hàng!");
  });
  container.querySelector(".buy-now").addEventListener("click", () => {
    addToCart(product.id);
    window.location.href = "ASMcart.html";
  });
};

const initSearchPage = () => {
  const searchName = document.getElementById("search-name");
  const searchCategory = document.getElementById("search-category");
  const searchPrice = document.getElementById("search-price");
  if (!searchName || !searchCategory || !searchPrice) return;

  searchCategory.innerHTML = `<option value="">Tất cả</option>`;
  categories.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name;
    searchCategory.appendChild(opt);
  });

  const applySearch = () => {
    const keyword = searchName.value.trim().toLowerCase();
    const category = searchCategory.value;
    const price = searchPrice.value;

    const filtered = products.filter(p => {
      const matchName = p.name.toLowerCase().includes(keyword);
      const matchCategory = !category || p.category === category;
      let matchPrice = true;
      if (price === "1") matchPrice = p.price < 200000;
      else if (price === "2") matchPrice = p.price >= 200000 && p.price <= 500000;
      else if (price === "3") matchPrice = p.price > 500000 && p.price <= 1000000;
      else if (price === "4") matchPrice = p.price > 1000000;
      return matchName && matchCategory && matchPrice;
    });
    renderProductList(filtered, "product-list");
  };

  searchName.addEventListener("input", applySearch);
  searchCategory.addEventListener("change", applySearch);
  searchPrice.addEventListener("change", applySearch);
  renderProductList(products, "product-list");
};

const initTabs = () => {
  const tabBtns = document.querySelectorAll(".tab button");
  if (!tabBtns.length) return;
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      let filtered = [];
      if (target === "new") filtered = [...products].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,4);
      else if (target === "hot") filtered = [...products].sort((a,b)=>b.sold-b.sold).slice(0,4);
      else if (target === "fall") filtered = products.filter(p=>p.price>=500000).slice(0,4);

      document.querySelectorAll(".product-tab").forEach(t=>t.classList.remove("active"));
      document.getElementById(target).classList.add("active");
      renderProductList(filtered, target);
    });
  });
  renderProductList(products.slice(0,4),"new");
};

const renderCartPage = () => {
  const container = document.getElementById("cart-body");
  const totalEl = document.getElementById("cart-total");
  if (!container) return;

  if (!cart.length) {
    container.innerHTML = "<tr><td colspan='6'>Giỏ hàng trống</td></tr>";
    if (totalEl) totalEl.textContent = "0 ₫";
    return;
  }

  container.innerHTML = cart.map((item,i)=>`
    <tr>
      <td>${item.name}</td>
      <td><img src="${item.image}" alt="${item.name}" width="80"></td>
      <td>${formatVND(item.price)}</td>
      <td>
        <button class="dec" data-index="${i}">-</button>
        ${item.quantity}
        <button class="inc" data-index="${i}">+</button>
      </td>
      <td>${formatVND(item.price*item.quantity)}</td>
      <td><button class="remove" data-index="${i}"><i class="fa fa-trash"></i></button></td>
    </tr>
  `).join("");

  const total = cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  if (totalEl) totalEl.textContent = formatVND(total);

  container.querySelectorAll(".inc").forEach(btn=>btn.addEventListener("click",()=>{
    cart[btn.dataset.index].quantity++;
    saveCart();
    renderCartPage();
  }));
  container.querySelectorAll(".dec").forEach(btn=>btn.addEventListener("click",()=>{
    if(cart[btn.dataset.index].quantity>1) cart[btn.dataset.index].quantity--;
    else cart.splice(btn.dataset.index,1);
    saveCart();
    renderCartPage();
  }));
  container.querySelectorAll(".remove").forEach(btn=>btn.addEventListener("click",()=>{
    cart.splice(btn.dataset.index,1);
    saveCart();
    renderCartPage();
  }));
};

document.addEventListener("DOMContentLoaded",()=>{
  updateCartCount();
  renderCartPage();
  loadData();
});
