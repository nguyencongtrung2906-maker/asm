const API_URL = "http://localhost:3000/products";
let editingId = null;


async function fetchProducts() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    renderProducts(data);
  } catch (error) {
    console.error(error);
    alert("Không thể tải danh sách sản phẩm!");
  }
}


function renderProducts(products) {
  const tbody = document.getElementById("productTableBody");
  if (!tbody) return;

  tbody.innerHTML = products
    .map(
      p => `
      <tr data-id="${p.id}">
        <td><img src="${p.image}" alt="${p.name}" /></td>
        <td>${p.name}</td>
        <td>${formatVND(p.price)}</td>
        <td>${p.quantity}</td>
        <td>
          <button class="btn-edit">Sửa</button>
          <button class="btn-delete">Xóa</button>
        </td>
      </tr>
    `
    )
    .join("");

  
  tbody.querySelectorAll(".btn-edit").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = Number(e.target.closest("tr").dataset.id);
      openEditForm(id);
    });
  });

  
  tbody.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = Number(e.target.closest("tr").dataset.id);
      deleteProduct(id);
    });
  });
}


async function deleteProduct(id) {
  if (!confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Không thể xóa sản phẩm! (Mã lỗi ${res.status})`);
    alert("Đã xóa sản phẩm thành công!");
    fetchProducts();
  } catch (error) {
    console.error(error);
    alert("Xóa sản phẩm thất bại!");
  }
}


function openAddForm() {
  editingId = null;
  const formContainer = document.getElementById("formContainer");
  formContainer.innerHTML = `
    <div class="card edit-form">
      <h3>Thêm sản phẩm mới</h3>
      <form id="addForm">
        <label>Tên sản phẩm:</label>
        <input type="text" id="addProductName" required />
        <label>Giá:</label>
        <input type="number" id="addProductPrice" required />
        <label>Tồn kho:</label>
        <input type="number" id="addProductStock" required />
        <label>Hình ảnh (URL):</label>
        <input type="text" id="addProductImage" required />
        <div class="form-buttons">
          <button type="submit" class="btn-save">Lưu</button>
          <button type="button" onclick="closeForm()" class="btn-cancel">Hủy</button>
        </div>
      </form>
    </div>
  `;
  document.getElementById("addForm").addEventListener("submit", handleAddSubmit);
  window.scrollTo({ top: formContainer.offsetTop, behavior: "smooth" });
}

async function handleAddSubmit(e) {
  e.preventDefault();
  try {
    const res = await fetch(API_URL);
    const products = await res.json();
    const maxId = products.length > 0 ? Math.max(...products.map(p => p.id)) : 0;
    const newId = maxId + 1;

    const newProduct = {
      id: newId,
      name: document.getElementById("addProductName").value.trim(),
      price: Number(document.getElementById("addProductPrice").value),
      quantity: Number(document.getElementById("addProductStock").value),
      image: document.getElementById("addProductImage").value.trim(),
      sold: 0,
      date: new Date().toISOString().split("T")[0],
      category: "uncategorized"
    };

    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct)
    });

    alert("Thêm sản phẩm thành công!");
    closeForm();
    fetchProducts();
  } catch (error) {
    console.error(error);
    alert("Thêm sản phẩm thất bại!");
  }
}


async function openEditForm(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    const product = await res.json();
    editingId = id;

    const formContainer = document.getElementById("formContainer");
    formContainer.innerHTML = `
      <div class="card edit-form">
        <h3>Chỉnh sửa sản phẩm</h3>
        <form id="editForm">
          <label>Tên sản phẩm:</label>
          <input type="text" id="editProductName" value="${product.name}" required />
          <label>Giá:</label>
          <input type="number" id="editProductPrice" value="${product.price}" required />
          <label>Tồn kho:</label>
          <input type="number" id="editProductStock" value="${product.quantity}" required />
          <label>Hình ảnh (URL):</label>
          <input type="text" id="editProductImage" value="${product.image}" required />
          <div class="form-buttons">
            <button type="submit" class="btn-save">Lưu</button>
            <button type="button" onclick="closeForm()" class="btn-cancel">Hủy</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("editForm").addEventListener("submit", handleEditSubmit);
    window.scrollTo({ top: formContainer.offsetTop, behavior: "smooth" });
  } catch (error) {
    console.error(error);
    alert("Không tải được dữ liệu sản phẩm!");
  }
}

async function handleEditSubmit(e) {
  e.preventDefault();
  if (!editingId) return;

  try {
    const res = await fetch(`${API_URL}/${editingId}`);
    const product = await res.json();

    const updatedProduct = {
      ...product,
      name: document.getElementById("editProductName").value.trim(),
      price: Number(document.getElementById("editProductPrice").value),
      quantity: Number(document.getElementById("editProductStock").value),
      image: document.getElementById("editProductImage").value.trim()
    };

    await fetch(`${API_URL}/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedProduct)
    });

    alert("Cập nhật sản phẩm thành công!");
    closeForm();
    fetchProducts();
  } catch (error) {
    console.error(error);
    alert("Cập nhật thất bại!");
  }
}


function closeForm() {
  document.getElementById("formContainer").innerHTML = "";
  editingId = null;
}


function formatVND(n) {
  return n.toLocaleString("vi-VN", { style: "currency", currency: "VND" });
}


document.addEventListener("DOMContentLoaded", () => {
  fetchProducts();
  document.querySelector(".btn-add").addEventListener("click", openAddForm);
});
