// =========================
// Data
// =========================
const products = [
  {
    id: 1,
    title: "Waffle",
    description:
      "Light, fluffy, and golden waffles, perfect for breakfast or brunch with syrup, fruits, or chocolate.",
    price: 4.99,
    rating: 4.7,
    category: "dessert",
    image: "assets/images/waffles.png",
  },
  {
    id: 2,
    title: "Brownie",
    description:
      "Rich and gooey chocolate brownies with chewy edges — a treat for every chocolate lover.",
    price: 3.49,
    rating: 4.8,
    category: "dessert",
    image: "assets/images/brownies.png",
  },
  {
    id: 3,
    title: "Cake",
    description:
      "Soft and moist vanilla cake topped with creamy frosting, ideal for celebrations and family gatherings.",
    price: 6.99,
    rating: 3.6,
    category: "cake",
    image: "assets/images/cake.png",
  },
  {
    id: 4,
    title: "Baklava",
    description:
      "A rich Middle Eastern dessert made with layers of flaky pastry, chopped nuts, and sweet honey syrup.",
    price: 5.49,
    rating: 4.9,
    category: "pastry",
    image: "assets/images/baklava.png",
  },
];

// =========================
// Elements
// =========================
const productsGrid = document.querySelector(".products-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("cartModal");
const cartCount = document.querySelector(".cart-count");
const cartItems = document.querySelector(".cart-items");
const modalItems = document.querySelector(".cart-items");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search");
const cartTotal = document.querySelector(".cart-total");

// =========================
// State
// =========================
let cart = JSON.parse(localStorage.getItem("cartItems")) || [];
let activeCategory = "all"; // track current filter
displayProducts(products);

function saveCart() {
  localStorage.setItem("cartItems", JSON.stringify(cart));
}

// =========================
// Helpers
// =========================
function generateStars(rating) {
  let stars = "";
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  for (let i = 0; i < fullStars; i++) {
    stars += `<ion-icon name="star"></ion-icon>`;
  }
  if (hasHalf) stars += `<ion-icon name="star-half"></ion-icon>`;

  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
  for (let i = 0; i < emptyStars; i++) {
    stars += `<ion-icon name="star-outline"></ion-icon>`;
  }

  return `${stars} (${rating})`;
}

// =========================
// Rendering
// =========================
function displayProducts(list, message = "No products found") {
  const oldCards = document.querySelectorAll(".product-card");
  oldCards.forEach((card) => {
    card.classList.add("hide");
    card.addEventListener("transitionend", () => card.remove(), { once: true });
  });

  setTimeout(() => {
    if (list.length === 0) {
      renderEmptyState(message);
      return;
    }
    productsGrid.innerHTML = "";
    list.forEach((product, index) => {
      const card = document.createElement("div");

      card.className = "product-card";
      card.innerHTML = `
          <div class="product-image">
            <img src="${product.image}" alt="${
        product.title
      }" onerror="handleImageError(this)">
          </div>  
          <div class="product-info">
            <h3 class="product-title">${product.title}</h3>
            <p class="product-description">${product.description}</p>
            <span class="product-price">$${product.price}</span>
            <div class="product-rating">
              ${generateStars(product.rating)}
            </div>
            <button class="add-to-cart" data-id="${
              product.id
            }">Add to cart</button>
          </div>
      `;
      productsGrid.appendChild(card);
      setTimeout(() => card.classList.add("show"), index * 100);
    });
  }, 400);
}

function handleImageError(image) {
  image.src = "assets/images/placeholder.png";
  image.onerror = null;
}

function renderEmptyState(message) {
  productsGrid.innerHTML = `
   <div class="empty-state">
      <img src="assets/images/illustration-empty-cart.svg" class="empty-state__image" alt="No products found">
      <p class="empty-state__message">${message}</p>
    </div>
  `;
}

// =========================
// Combined Filter + Search
// =========================
function applyFilters() {
  const query = searchInput.value.toLowerCase().trim();

  let filtered = products;

  // Filter by category
  if (activeCategory !== "all") {
    filtered = filtered.filter((p) => p.category === activeCategory);
  }

  // Apply search
  if (query) {
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }

  // Choose proper empty state message
  if (filtered.length === 0) {
    if (query && activeCategory !== "all") {
      displayProducts(
        filtered,
        "No products match your search in this category"
      );
    } else if (query) {
      displayProducts(filtered, "No products match your search");
    } else {
      displayProducts(filtered, "No products found in this category");
    }
  } else {
    displayProducts(filtered);
  }
}

// =========================
// Filter Buttons
// =========================
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.filter;
    applyFilters();
  });
});

// =========================
// Search Input
// =========================
// Show / hide clear button depending on input
searchInput.addEventListener("input", () => {
  clearSearchBtn.style.display = searchInput.value ? "block" : "none";
  applyFilters();
});

// Clear search when button is clicked
clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearSearchBtn.style.display = "none";
  applyFilters();
  searchInput.focus();
});

function updateCart() {
  showCartItems();
  updateCartCount();
  saveCart();
}

function showCartItems() {
  if (cart.length === 0) {
    cartItems.innerHTML = `
    <div class="empty-state">
      <img src="assets/images/illustration-empty-cart.svg" class="empty-state__image" alt="No products found">
      <p class="empty-state__message">Your cart is empty</p>
    </div>
  `;
    cartTotal.textContent = "$0.00";
    return;
  }
  let total = 0;
  let cartHtml = cart
    .map((item) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      return `
          <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.image}" onerror="this.src='assets/images/placeholder.png'">
            <div class="cart-info">
              <h3>${item.title}</h3>
              <span>$${item.price}</span>
            </div>
            <div class="quantity-controls">
              <button class="decrease-quantity">
                <ion-icon name="remove"></ion-icon>
              </button>
              <span class="quantity-count">${item.quantity}</span>
              <button class="increase-quantity">
                <ion-icon name="add"></ion-icon>
              </button>
            </div>
            <button class="remove-btn">
              <ion-icon name="trash"></ion-icon>
            </button>
          </div>
    `;
    })
    .join("");
  cartItems.innerHTML = cartHtml;
  cartTotal.textContent = `$${total.toFixed(2)}`;
}

function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalItems;
}

function addToCart(e) {
  const productId = parseInt(e.target.dataset.id);
  const product = products.find((p) => p.id === productId);
  if (!product) return;
  const existingItem = cart.find((item) => item.id === productId);
  existingItem
    ? existingItem.quantity++
    : cart.push({ ...product, quantity: 1 });
}

document.addEventListener("click", (e) => {
  if (e.target.closest(".cart-icon")) {
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  if (e.target.closest(".close-modal") || e.target === modal) {
    modal.classList.remove("show");
    document.body.style.overflow = "auto";
  }

  if (e.target.classList.contains("add-to-cart")) {
    addToCart(e);
    updateCart();
  }

  if (modal.classList.contains("show")) {
    if (e.target.classList.contains("checkout-btn")) {
      if (cart.length === 0) {
        alert("Your cart is empty");
        return;
      }
      localStorage.setItem("cartItems", JSON.stringify(cart));
      window.location.href = "checkout.html";
      updateCart();
    }

    const cartItem = e.target.closest(".cart-item");
    if (!cartItem) return;
    const productId = parseInt(cartItem.dataset.id);
    const cartIndex = cart.findIndex((p) => p.id === productId);
    if (e.target.closest(".decrease-quantity")) {
      if (cart[cartIndex].quantity > 1) {
        cart[cartIndex].quantity--;
      } else {
        cart.splice(cartIndex, 1);
      }
      updateCart();
    }

    if (e.target.closest(".increase-quantity")) {
      if (cart[cartIndex].quantity < 10) {
        cart[cartIndex].quantity++;
      }
      updateCart();
    }

    if (e.target.closest(".remove-btn")) {
      cart.splice(cartIndex, 1);
      updateCart();
    }
  }
});

updateCart();
