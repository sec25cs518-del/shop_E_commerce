
// ==================================
// NOVACART - SMART ECOMMERCE WEBSITE
// ==================================

// PRODUCT DATABASE

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Electronics",
        price: 1499,
        oldPrice: 1999,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "Electronics",
        price: 2299,
        oldPrice: 2999,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"
    },
    {
        id: 3,
        name: "Classic Sneakers",
        category: "Fashion",
        price: 1799,
        oldPrice: 2499,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
    },
    {
        id: 4,
        name: "Premium Backpack",
        category: "Accessories",
        price: 999,
        oldPrice: 1499,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"
    },
    {
        id: 5,
        name: "Modern Sunglasses",
        category: "Accessories",
        price: 799,
        oldPrice: 1199,
        rating: 4.4,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500"
    },
    {
        id: 6,
        name: "Minimalist Lamp",
        category: "Home",
        price: 1199,
        oldPrice: 1599,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500"
    },
    {
        id: 7,
        name: "Premium Camera",
        category: "Electronics",
        price: 4999,
        oldPrice: 5999,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500"
    },
    {
        id: 8,
        name: "Casual T-Shirt",
        category: "Fashion",
        price: 599,
        oldPrice: 899,
        rating: 4.3,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
    }
];

// APP DATA

let cart = JSON.parse(localStorage.getItem("novaCart")) || [];
let wishlist = JSON.parse(localStorage.getItem("novaWishlist")) || [];
let users = JSON.parse(localStorage.getItem("novaUsers")) || [];
let currentUser = JSON.parse(localStorage.getItem("novaCurrentUser")) || null;
let recent = JSON.parse(localStorage.getItem("novaRecent")) || [];

let activeCategory = "All";
let isSignup = false;
let couponApplied = false;
let searchText = "";

// HELPERS

const money = amount =>
    "₹" + amount.toLocaleString("en-IN");

function saveData() {
    localStorage.setItem("novaCart", JSON.stringify(cart));
    localStorage.setItem("novaWishlist", JSON.stringify(wishlist));
    localStorage.setItem("novaUsers", JSON.stringify(users));
    localStorage.setItem("novaRecent", JSON.stringify(recent));
}

function showModal(id) {
    document.getElementById(id).classList.add("show");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

// PRODUCT DISPLAY

function displayProducts(list = products, target = "productGrid") {
    const grid = document.getElementById(target);

    if (!grid) return;

    if (list.length === 0) {
        grid.innerHTML = "<p>No products found!</p>";
        return;
    }

    grid.innerHTML = list.map(product => `
        <div class="product-card">

            <div class="product-image">
                <img src="${product.image}"
                     alt="${product.name}"
                     onclick="quickView(${product.id})">

                <button class="wish-btn"
                    onclick="toggleWishlist(${product.id})">
                    ${wishlist.includes(product.id) ? "❤️" : "🤍"}
                </button>
            </div>

            <div class="product-info">
                <small>${product.category}</small>
                <h3>${product.name}</h3>

                <p class="rating">
                    ⭐ ${product.rating}
                </p>

                <p class="price">
                    ${money(product.price)}
                    <span class="old-price">
                        ${money(product.oldPrice)}
                    </span>
                </p>

                <button class="add-btn"
                    onclick="addToCart(${product.id})">
                    + Add to Cart
                </button>
            </div>
        </div>
    `).join("");
}

// FILTER PRODUCTS

function filterCategory(category, button) {
    activeCategory = category;

    document.querySelectorAll(".category").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    renderProducts();
}

// SEARCH PRODUCTS

function searchProducts() {
    searchText =
        document.getElementById("searchInput").value
        .toLowerCase();

    renderProducts();
}

document.getElementById("searchInput")
    .addEventListener("input", searchProducts);

function renderProducts() {
    let filtered = products.filter(product => {

        const matchesCategory =
            activeCategory === "All" ||
            product.category === activeCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    displayProducts(filtered);
}

// SORT PRODUCTS

function sortProducts() {
    const type = document.getElementById("sortSelect").value;

    let sorted = products.filter(product => {
        const categoryMatch =
            activeCategory === "All" ||
            product.category === activeCategory;

        const searchMatch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        return categoryMatch && searchMatch;
    });

    if (type === "low") {
        sorted.sort((a, b) => a.price - b.price);
    }

    if (type === "high") {
        sorted.sort((a, b) => b.price - a.price);
    }

    if (type === "rating") {
        sorted.sort((a, b) => b.rating - a.rating);
    }

    displayProducts(sorted);
}

// WISHLIST

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }

    saveData();
    updateCounts();
    renderProducts();
}

function showWishlist() {
    const items = products.filter(product =>
        wishlist.includes(product.id)
    );

    displayProducts(items);
    document.getElementById("productsSection")
        .scrollIntoView({ behavior: "smooth" });
}

// SHOPPING CART

function addToCart(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveData();
    updateCounts();

    alert(product.name + " added to cart!");
}

function changeQuantity(id, change) {
    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    saveData();
    updateCounts();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    saveData();
    updateCounts();
    renderCart();
}

function openCart() {
    renderCart();
    showModal("cartModal");
}

function renderCart() {
    const container = document.getElementById("cartItems");

    let subtotal = 0;

    if (cart.length === 0) {
        container.innerHTML =
            "<p>Your cart is empty. Start shopping!</p>";
    } else {
        container.innerHTML = cart.map(item => {

            const product = products.find(p => p.id === item.id);

            if (!product) return "";

            subtotal += product.price * item.quantity;

            return `
                <div class="cart-row">

                    <img src="${product.image}" alt="${product.name}">

                    <div>
                        <b>${product.name}</b>
                        <p>${money(product.price)}</p>
                    </div>

                    <div>
                        <button onclick="changeQuantity(${item.id},-1)">−</button>
                        ${item.quantity}
                        <button onclick="changeQuantity(${item.id},1)">+</button>
                    </div>

                    <button class="remove"
                        onclick="removeFromCart(${item.id})">
                        ✕
                    </button>

                </div>
            `;
        }).join("");
    }

    let discount = couponApplied ? subtotal * 0.10 : 0;

    document.getElementById("subtotal").textContent =
        money(subtotal);

    document.getElementById("discount").textContent =
        money(discount);

    document.getElementById("total").textContent =
        money(subtotal - discount);
}

// COUPON SYSTEM

function applyCoupon() {
    const code = document.getElementById("couponInput")
        .value.trim().toUpperCase();

    const message = document.getElementById("couponMessage");

    if (cart.length === 0) {
        message.textContent = "Add products before applying a coupon.";
        couponApplied = false;
    } else if (code === "NOVA10") {
        couponApplied = true;
        message.textContent = "🎉 10% discount applied!";
    } else {
        couponApplied = false;
        message.textContent = "Invalid coupon code!";
    }

    renderCart();
}

// PRODUCT QUICK VIEW

function quickView(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    recent = [
        id,
        ...recent.filter(item => item !== id)
    ].slice(0, 4);

    saveData();
    renderRecent();

    document.getElementById("quickContent").innerHTML = `
        <h2>${product.name}</h2>

        <img src="${product.image}" class="quick-image">

        <p>${product.category}</p>
        <p class="rating">⭐ ${product.rating} / 5</p>

        <h2 class="price">${money(product.price)}</h2>

        <p>Enjoy premium quality with NovaCart.</p>

        <button class="primary-btn full-btn"
            onclick="addToCart(${product.id})">
            Add to Cart
        </button>
    `;

    showModal("quickModal");
}

// RECENTLY VIEWED

function renderRecent() {
    const section = document.getElementById("recentSection");

    if (recent.length === 0) {
        section.hidden = true;
        return;
    }

    section.hidden = false;

    const items = recent.map(id =>
        products.find(p => p.id === id)
    ).filter(Boolean);

    displayProducts(items, "recentGrid");
}

// LOGIN AND SIGNUP

function openAuth() {
    isSignup = false;
    updateAuthUI();
    showModal("authModal");
}

function switchAuth(event) {
    event.preventDefault();

    isSignup = !isSignup;

    updateAuthUI();
}

function updateAuthUI() {
    document.getElementById("authTitle").textContent =
        isSignup ? "Create Account" : "Welcome Back!";

    document.getElementById("authDescription").textContent =
        isSignup ? "Join NovaCart today." : "Login to continue shopping.";

    document.getElementById("authName").hidden = !isSignup;

    document.getElementById("authName").required = isSignup;

    document.getElementById("authSubmit").textContent =
        isSignup ? "Sign Up" : "Login";

    document.getElementById("switchLabel").textContent =
        isSignup ? "Already have an account?" : "New here?";

    document.querySelector(".switch-text a").textContent =
        isSignup ? "Login" : "Create Account";

    document.getElementById("authMessage").textContent = "";
}

document.getElementById("authForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("authName").value.trim();
    const email = document.getElementById("authEmail").value.trim().toLowerCase();
    const password = document.getElementById("authPassword").value;

    const message = document.getElementById("authMessage");

    if (isSignup) {

        if (users.some(user => user.email === email)) {
            message.textContent = "Email already registered!";
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);

        localStorage.setItem("novaUsers", JSON.stringify(users));

        message.textContent = "Account created! Please login.";

        isSignup = false;
        updateAuthUI();

        document.getElementById("authEmail").value = email;

        return;
    }

    const user = users.find(user =>
        user.email === email &&
        user.password === password
    );

    if (!user) {
        message.textContent = "Invalid email or password!";
        return;
    }

    currentUser = {
        name: user.name,
        email: user.email
    };

    localStorage.setItem(
        "novaCurrentUser",
        JSON.stringify(currentUser)
    );

    updateLoginStatus();
    closeModal("authModal");

    alert("Welcome " + currentUser.name + "! Happy Shopping 🛍️");

    this.reset();
});

// LOGOUT

function logout() {
    localStorage.removeItem("novaCurrentUser");

    currentUser = null;

    updateLoginStatus();

    alert("You have successfully logged out!");
}

// LOGIN STATUS

function updateLoginStatus() {
    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    if (currentUser) {
        loginBtn.textContent = "Hi, " + currentUser.name.split(" ")[0];
        loginBtn.disabled = true;
        logoutBtn.hidden = false;
    } else {
        loginBtn.textContent = "Login";
        loginBtn.disabled = false;
        logoutBtn.hidden = true;
    }
}

// CHECKOUT

function checkout() {
    if (!currentUser) {
        alert("Please login before checkout!");
        closeModal("cartModal");
        openAuth();
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    alert(
        "Thank you " + currentUser.name +
        "! Your demo order has been placed successfully 🎉"
    );

    cart = [];
    couponApplied = false;

    saveData();
    updateCounts();
    renderCart();

    closeModal("cartModal");
}

// COUNTERS

function updateCounts() {
    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    document.getElementById("cartCount").textContent = count;

    document.getElementById("wishCount").textContent =
        wishlist.length;
}

// DARK MODE

function toggleTheme() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "novaTheme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
}

function loadTheme() {
    if (localStorage.getItem("novaTheme") === "dark") {
        document.body.classList.add("dark");
    }
}

// NAVIGATION

function scrollToProducts() {
    document.getElementById("productsSection")
        .scrollIntoView({ behavior: "smooth" });
}

// NEWSLETTER

function subscribe(event) {
    event.preventDefault();

    alert("Thanks for subscribing to NovaCart! 💜");

    event.target.reset();
}

// INITIALIZE WEBSITE

function init() {
    displayProducts();
    updateCounts();
    updateLoginStatus();
    renderRecent();
    loadTheme();
}

init();
