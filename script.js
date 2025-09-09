// script.js — Store logic + Supabase (EN + no filter buttons, search filters category too)

// 1. Supabase client
const SUPABASE_URL = "https://hizswutmgjjjjapzujex.supabase.co"; // ← replace with your project URL
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhpenN3dXRtZ2pqamphcHp1amV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwMjEzMTMsImV4cCI6MjA3MjU5NzMxM30.nH_1-yGfnW8Cje_4qwhLibEo5N67whHeZRgiTgc0CL8"; // ← replace with your anon key
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 2. State
let cart = [];

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search");
  const cartToggle = document.getElementById("cart-toggle");
  const closeCartBtn = document.getElementById("close-cart");
  const floatingCart = document.getElementById("floating-cart");
  const cartItemsList = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");

  // 3. Load products from Supabase
  async function loadProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*");

    if (error) {
      console.error("Failed to fetch products:", error);
      return;
    }

    const container = document.querySelector(".products-grid");
    container.innerHTML = "";

    data.forEach(prod => {
      const price = Number(prod.price);
      const div = document.createElement("div");
      div.className = "product";
      div.dataset.id = prod.id;
      div.dataset.name = prod.name || "";
      div.dataset.price = isNaN(price) ? 0 : price;
      div.dataset.category = (prod.category || "").toLowerCase();

      div.innerHTML = `
        <img src="${prod.image_url}" alt="${prod.name || "Perfume"}">
        <h3>${prod.name || "Unnamed Perfume"}</h3>
        <p class="product-desc">${prod.description ? prod.description : ""}</p>
        <p class="product-price">$${(isNaN(price) ? 0 : price).toFixed(2)}</p>
        <button class="add-to-cart" data-id="${prod.id}">Add to Cart</button>
      `;
      container.appendChild(div);
    });

    // Bind cart buttons
    initCartButtons();
  }

  // 4. Search (filters by name, description, and category)
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();
    document.querySelectorAll(".product").forEach(prod => {
      const name = (prod.dataset.name || "").toLowerCase();
      const category = (prod.dataset.category || "").toLowerCase();
      const desc = prod.querySelector(".product-desc").textContent.toLowerCase();
      const match = name.includes(query) || desc.includes(query) || category.includes(query);
      prod.style.display = match ? "block" : "none";
    });
  });

  // 5. Add to cart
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

  // 6. Update cart UI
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
          <img src="${item.img}" alt="${item.name}" style="width:50px; height:50px; object-fit:cover; border-radius:10px;">
          <div style="flex:1;">
            <strong>${item.name}</strong><br>
            <small>$${item.price.toFixed(2)} × ${item.qty}</small>
          </div>
          <button class="remove-item" data-id="${item.id}" aria-label="Remove">✖</button>
        </div>
      `;
      cartItemsList.appendChild(li);
    });

    cartTotal.textContent = `$${total.toFixed(2)}`;
    cartCount.textContent = count;

    // Remove item
    document.querySelectorAll(".remove-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        cart = cart.filter(item => item.id !== id);
        updateCart();
      });
    });
  }

  // 7. Open/close bottom sheet cart
  cartToggle.addEventListener("click", () => {
    floatingCart.classList.add("active");
    floatingCart.setAttribute("aria-hidden", "false");
  });

  closeCartBtn.addEventListener("click", () => {
    floatingCart.classList.remove("active");
    floatingCart.setAttribute("aria-hidden", "true");
  });

  // 8. Initial load
  loadProducts();
});
