// ==============================
// DOM ELEMENTS
// ==============================
const searchInput = document.getElementById("searchInput");
const suggestions = document.getElementById("suggestions");
const header = document.querySelector("header");
const logo = document.querySelector(".logo img");
const cartCount = document.getElementById("cart-count");

const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartBox = document.getElementById("cartBox");

const filterButtons = document.querySelectorAll(".filter-btn");
const foodCards = document.querySelectorAll(".food-card");

// ==============================
// DATA
// ==============================
const foods = [
  { name: "Pizza", category: "Fast Food" },
  { name: "Burger", category: "Fast Food" },
  { name: "Biryani", category: "Indian" },
  { name: "Momos", category: "Snacks" },
  { name: "Dosa", category: "South Indian" },
  { name: "Pasta", category: "Italian" },
  { name: "Sandwich", category: "Fast Food" },
  { name: "Paneer Tikka", category: "Indian" },
  { name: "Chicken Curry", category: "Indian" },
  { name: "Roll", category: "Snacks" },
  { name: "Fried Rice", category: "Chinese" },
  { name: "Noodles", category: "Chinese" },
  { name: "Shawarma", category: "Fast Food" },
  { name: "Tandoori Chicken", category: "Indian" }
];

let cart = getLocalData("cart");
let orders = getLocalData("orders");
let activeCategory = "All";

// ==============================
// INIT
// ==============================
updateCart();
applyFilters();
setupSearchEvents();
setupFilterButtons();
setupHeaderEffect();
setupLogoEffect();

// ==============================
// HELPERS
// ==============================
function getLocalData(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return [];
  }
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function saveOrders() {
  localStorage.setItem("orders", JSON.stringify(orders));
}

function showCard(card) {
  card.style.display = "block";
}

function hideCard(card) {
  card.style.display = "none";
}

function clearSuggestions() {
  if (suggestions) suggestions.innerHTML = "";
}

function getSearchValue() {
  return searchInput ? searchInput.value.trim().toLowerCase() : "";
}

function showMessage(message) {
  alert(message);
}

function generateOrderId() {
  return "ORD" + Date.now();
}

function getCartTotalAmount() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function resetCart() {
  cart = [];
  saveCart();
  updateCart();
  closeCart();
}

function saveOrder(paymentMethod, totalAmount) {
  const order = {
    id: generateOrderId(),
    items: cart.map(item => ({ ...item })),
    paymentMethod,
    totalAmount,
    date: new Date().toLocaleString(),
    status: "Confirmed"
  };

  orders.push(order);
  saveOrders();
}

// ==============================
// SEARCH SETUP
// ==============================
function setupSearchEvents() {
  if (!searchInput) return;

  searchInput.addEventListener("focus", () => {
    searchInput.style.boxShadow = "0 0 20px rgba(226,55,68,0.8)";
  });

  searchInput.addEventListener("blur", () => {
    setTimeout(() => {
      searchInput.style.boxShadow = "none";
      clearSuggestions();
    }, 150);
  });

  searchInput.addEventListener("input", handleSearchInput);

  searchInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      const value = searchInput.value.trim();

      if (!value) {
        showMessage("Please enter food or category name");
        return;
      }

      applyFilters(true);
    }
  });
}

function handleSearchInput() {
  const input = getSearchValue();
  clearSuggestions();

  if (!input) {
    applyFilters();
    return;
  }

  const filtered = foods.filter(food =>
    food.name.toLowerCase().includes(input) ||
    food.category.toLowerCase().includes(input)
  );

  if (filtered.length === 0) {
    if (suggestions) {
      const li = document.createElement("li");
      li.textContent = "No matching food found";
      li.style.padding = "10px";
      li.style.color = "#999";
      suggestions.appendChild(li);
    }
    applyFilters();
    return;
  }

  if (suggestions) {
    filtered.forEach(food => {
      const li = document.createElement("li");
      li.textContent = `${food.name} (${food.category})`;
      li.style.cursor = "pointer";
      li.style.padding = "10px";

      li.addEventListener("click", () => {
        searchInput.value = food.name;
        clearSuggestions();
        applyFilters();
      });

      suggestions.appendChild(li);
    });
  }

  applyFilters();
}

// ==============================
// FILTERING
// ==============================
function applyFilters(showAlertIfNotFound = false) {
  const searchValue = getSearchValue();
  let found = false;

  foodCards.forEach(card => {
    const foodName = (card.dataset.name || "").toLowerCase();
    const foodCategory = (card.dataset.category || "").toLowerCase();

    const matchesSearch =
      !searchValue ||
      foodName.includes(searchValue) ||
      foodCategory.includes(searchValue);

    const matchesCategory =
      activeCategory === "All" ||
      (card.dataset.category || "") === activeCategory;

    if (matchesSearch && matchesCategory) {
      showCard(card);
      found = true;
    } else {
      hideCard(card);
    }
  });

  if (!found && showAlertIfNotFound) {
    showMessage("No matching food item found!");
  }
}

function showAllFoods() {
  activeCategory = "All";

  filterButtons.forEach(btn => btn.classList.remove("active"));
  const allBtn = [...filterButtons].find(btn => btn.dataset.category === "All");
  if (allBtn) allBtn.classList.add("active");

  if (searchInput) searchInput.value = "";
  clearSuggestions();
  applyFilters();
}

function setupFilterButtons() {
  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      activeCategory = button.dataset.category || "All";
      applyFilters();
    });
  });
}

// ==============================
// HEADER EFFECT
// ==============================
function setupHeaderEffect() {
  if (!header) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.style.background = "rgba(226,55,68,0.95)";
      header.style.backdropFilter = "blur(10px)";
    } else {
      header.style.background = "transparent";
      header.style.backdropFilter = "none";
    }
  });
}

// ==============================
// LOGO EFFECT
// ==============================
function setupLogoEffect() {
  if (!logo) return;

  logo.addEventListener("mouseenter", () => {
    logo.style.transform = "scale(1.1)";
    logo.style.transition = "0.3s";
  });

  logo.addEventListener("mouseleave", () => {
    logo.style.transform = "scale(1)";
  });
}

// ==============================
// CART FUNCTIONS
// ==============================
function addToCart(name, price, image) {
  const existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      name,
      price: Number(price) || 0,
      image: image || "",
      quantity: 1
    });
  }

  saveCart();
  updateCart();
  showMessage(`${name} added to cart!`);
}

function removeItem(index) {
  if (index < 0 || index >= cart.length) return;

  cart.splice(index, 1);
  saveCart();
  updateCart();
}

function changeQty(index, type) {
  if (!cart[index]) return;

  if (type === "plus") {
    cart[index].quantity += 1;
  } else if (type === "minus") {
    if (cart[index].quantity > 1) {
      cart[index].quantity -= 1;
    } else {
      cart.splice(index, 1);
    }
  }

  saveCart();
  updateCart();
}

function updateCart() {
  if (!cartItems || !cartTotal || !cartCount) return;

  cartItems.innerHTML = "";

  const total = getCartTotalAmount();
  const count = getCartCount();

  if (cart.length === 0) {
    cartItems.innerHTML =
      `<li style="text-align:center;color:#777;">Your cart is empty</li>`;
  } else {
    cart.forEach((item, index) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
          <img src="${item.image}" alt="${item.name}" style="width:55px;height:55px;border-radius:8px;object-fit:cover;">

          <div style="flex:1;">
            <b>${item.name}</b><br>

            <div style="display:flex;align-items:center;gap:5px;margin-top:5px;">
              <button onclick="changeQty(${index}, 'minus')" style="padding:3px 8px;cursor:pointer;">-</button>
              <span>${item.quantity}</span>
              <button onclick="changeQty(${index}, 'plus')" style="padding:3px 8px;cursor:pointer;">+</button>
            </div>

            ₹${item.price}
          </div>

          <button
            onclick="removeItem(${index})"
            style="background:red;color:white;border:none;padding:5px 8px;border-radius:5px;cursor:pointer;">
            X
          </button>
        </div>
      `;

      cartItems.appendChild(li);
    });
  }

  cartTotal.innerText = total.toFixed(2);
  cartCount.innerText = count;
}

// ==============================
// CART OPEN / CLOSE
// ==============================
function openCart() {
  if (cartBox) cartBox.style.right = "0";
}

function closeCart() {
  if (cartBox) cartBox.style.right = "-400px";
}

// ==============================
// PAYMENT MODAL
// ==============================
function createUPIModal(totalAmount) {
  if (document.getElementById("upi-payment-modal")) return;

  const modal = document.createElement("div");
  modal.id = "upi-payment-modal";

  modal.style.position = "fixed";
  modal.style.top = "0";
  modal.style.left = "0";
  modal.style.width = "100%";
  modal.style.height = "100%";
  modal.style.background = "rgba(0,0,0,0.7)";
  modal.style.display = "flex";
  modal.style.alignItems = "center";
  modal.style.justifyContent = "center";
  modal.style.zIndex = "10000";

  modal.innerHTML = `
    <div style="background:white;padding:30px;border-radius:12px;text-align:center;max-width:320px;position:relative;">
      <h2>Scan QR to Pay</h2>
      <img src="qr.jpg" alt="QR Code" style="width:200px;height:200px;margin:15px 0;">
      <p><b>UPI ID:</b> yourupi@bank</p>
      <p><b>Total:</b> ₹${totalAmount.toFixed(2)}</p>

      <button id="donePayment"
        style="padding:10px 15px;border:none;background:#e23744;color:white;border-radius:6px;cursor:pointer;margin-top:10px;">
        Payment Done
      </button>

      <br><br>

      <button id="closePaymentModal"
        style="padding:8px 12px;border:none;background:#555;color:white;border-radius:6px;cursor:pointer;">
        Cancel
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  const doneBtn = document.getElementById("donePayment");
  const closeBtn = document.getElementById("closePaymentModal");

  if (doneBtn) {
    doneBtn.onclick = () => {
      const total = getCartTotalAmount();

      saveOrder("UPI", total);
      modal.remove();

      showMessage("🎉 Payment Successful! Order Confirmed.");
      resetCart();
    };
  }

  if (closeBtn) {
    closeBtn.onclick = () => {
      modal.remove();
    };
  }
}

// ==============================
// PLACE ORDER
// ==============================
function placeOrder() {
  if (cart.length === 0) {
    showMessage("Cart is empty!");
    return;
  }

  const paymentRadios = document.getElementsByName("payment");
  let selectedPayment = "";

  for (const radio of paymentRadios) {
    if (radio.checked) {
      selectedPayment = radio.value;
      break;
    }
  }

  if (!selectedPayment) {
    showMessage("Please select a payment method!");
    return;
  }

  const totalAmount = getCartTotalAmount();

  if (selectedPayment === "cod") {
    saveOrder("Cash on Delivery", totalAmount);

    showMessage(`🎉 Order placed successfully!
Payment method: Cash on Delivery
Total: ₹${totalAmount.toFixed(2)}`);

    resetCart();
  } else if (selectedPayment === "upi") {
    createUPIModal(totalAmount);
  } else {
    showMessage("Invalid payment method selected!");
  }
}