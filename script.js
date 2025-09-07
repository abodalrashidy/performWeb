// script.js — إدارة المتجر + Supabase

// 1. إعداد الاتصال مع Supabase
const SUPABASE_URL = "https://hizswutmgjjjjapzujex.supabase.co"; // ← غيرها برابط مشروعك
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhpenN3dXRtZ2pqamphcHp1amV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwMjEzMTMsImV4cCI6MjA3MjU5NzMxM30.nH_1-yGfnW8Cje_4qwhLibEo5N67whHeZRgiTgc0CL8"; // ← غيرها بالـ anon key
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 2. المتغيرات العامة
let cart = [];

document.addEventListener("DOMContentLoaded", () => {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const searchInput = document.getElementById("search");
  const cartToggle = document.getElementById("cart-toggle");
  const closeCartBtn = document.getElementById("close-cart");
  const floatingCart = document.getElementById("floating-cart");
  const cartItemsList = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");

  // 3. تحميل المنتجات من Supabase
  async function loadProducts() {
    const { data, error } = await supabase
      .from("products") // ← غيّر اسم الجدول حسب الموجود عندك
      .select("*");

    if (error) {
      console.error("خطأ بجلب البيانات:", error);
      return;
    }

    const container = document.querySelector(".products-grid");
    container.innerHTML = "";

    data.forEach(prod => {
      const div = document.createElement("div");
      div.className = "product";
      div.dataset.id = prod.id;
      div.dataset.name = prod.name;
      div.dataset.price = prod.price;
      div.dataset.category = prod.category;

      div.innerHTML = `
        <img src="${prod.image_url}" alt="${prod.name}">
        <h3>${prod.name}</h3>
        <p class="product-desc">${prod.description || ""}</p>
        <p class="product-price">$${prod.price.toFixed(2)}</p>
        <button class="add-to-cart" data-id="${prod.id}">إضافة للسلة</button>
      `;
      container.appendChild(div);
    });

    // بعد ما نعرض المنتجات، نعيد ربط أزرار السلة
    initCartButtons();
  }

  // 4. فلترة المنتجات
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const category = btn.dataset.filter;

      document.querySelectorAll(".product").forEach(prod => {
        if (category === "all" || prod.dataset.category === category) {
          prod.style.display = "block";
        } else {
          prod.style.display = "none";
        }
      });
    });
  });

  // 5. البحث عن المنتجات
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();
    document.querySelectorAll(".product").forEach(prod => {
      const name = prod.dataset.name.toLowerCase();
      const desc = prod.querySelector(".product-desc").textContent.toLowerCase();
      if (name.includes(query) || desc.includes(query)) {
        prod.style.display = "block";
      } else {
        prod.style.display = "none";
      }
    });
  });

  // 6. دالة ربط أزرار "إضافة للسلة"
  function initCartButtons() {
    const addToCartBtns = document.querySelectorAll(".add-to-cart");
    addToCartBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const product = btn.closest(".product");
        const id = btn.dataset.id;
        const name = product.dataset.name;
        const price = parseFloat(product.dataset.price);
        const img = product.querySelector("img").src;

        const existing = cart.find(item => item.id === id);
        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({ id, name, price, img, qty: 1 });
        }
        updateCart();
      });
    });
  }

  // 7. تحديث السلة
  function updateCart() {
    cartItemsList.innerHTML = "";
    let total = 0;
    let count = 0;

    cart.forEach(item => {
      total += item.price * item.qty;
      count += item.qty;

      const li = document.createElement("li");
      li.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${item.img}" alt="${item.name}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;">
          <div style="flex:1;">
            <strong>${item.name}</strong><br>
            <small>$${item.price.toFixed(2)} × ${item.qty}</small>
          </div>
          <button class="remove-item" data-id="${item.id}">✖</button>
        </div>
      `;
      cartItemsList.appendChild(li);
    });

    cartTotal.textContent = `$${total.toFixed(2)}`;
    cartCount.textContent = count;

    // حذف عنصر من السلة
    document.querySelectorAll(".remove-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        cart = cart.filter(item => item.id !== id);
        updateCart();
      });
    });
  }

  // 8. فتح/غلق السلة
  cartToggle.addEventListener("click", () => {
    floatingCart.classList.add("active");
    floatingCart.setAttribute("aria-hidden", "false");
  });

  closeCartBtn.addEventListener("click", () => {
    floatingCart.classList.remove("active");
    floatingCart.setAttribute("aria-hidden", "true");
  });

  // 9. أول تشغيل → جلب المنتجات
  loadProducts();
});
