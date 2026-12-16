// Продукти в училищната лавка
const products = [
    { id: 1, name: "Баничка", category: "Закуски", price: 2.00, emoji: "🥧" },
    { id: 2, name: "Кроасан", category: "Закуски", price: 1.80, emoji: "🥐" },
    { id: 3, name: "Сандвич с кашкавал", category: "Сандвичи", price: 3.00, emoji: "🥪" },
    { id: 4, name: "Сандвич с шунка", category: "Сандвичи", price: 3.50, emoji: "🥪" },
    { id: 5, name: "Вода", category: "Напитки", price: 1.20, emoji: "💧" },
    { id: 6, name: "Сок", category: "Напитки", price: 1.50, emoji: "🧃" },
    { id: 7, name: "Шоколад", category: "Десерти", price: 2.00, emoji: "🍫" },
    { id: 8, name: "Бисквитка", category: "Десерти", price: 1.00, emoji: "🍪" }
];

// Максимален брой от един продукт
const MAX_QUANTITY = 10;

// Зареждане на количката
let cart = [];

try {
    const savedCart = JSON.parse(localStorage.getItem("lavkaCart"));

    if (Array.isArray(savedCart)) {
        cart = savedCart
            .filter(item =>
                Number.isInteger(item.id) &&
                products.some(product => product.id === item.id) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            )
            .map(item => ({
                id: item.id,
                quantity: Math.min(item.quantity, MAX_QUANTITY)
            }));
    }
} catch (error) {
    cart = [];
}

// HTML елементи
const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const totalElement = document.getElementById("total");
const searchInput = document.getElementById("search");

// Избрана категория
let selectedCategory = "Всички";

// Показване на продуктите
function displayProducts() {
    const searchText = searchInput.value.toLowerCase();

    const filteredProducts = products.filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "Всички" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    productList.innerHTML = "";

    if (filteredProducts.length === 0) {
        productList.innerHTML =
            '<p class="no-products">Няма намерени продукти.</p>';
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <div class="product-image">${product.emoji}</div>
            <h3>${product.name}</h3>
            <p>${product.category}</p>
            <p class="product-price">${product.price.toFixed(2)} €</p>
            <button class="add-btn">Добави в количката</button>
        `;

        card.querySelector("button").addEventListener("click", () => {
            addToCart(product.id);
        });

        productList.appendChild(card);
    });
}

// Добавяне в количката
function addToCart(id) {
    const item = cart.find(product => product.id === id);

    if (item) {
        if (item.quantity >= MAX_QUANTITY) {
            alert("Можете да поръчате максимум 10 броя от един продукт!");
            return;
        }

        item.quantity++;
    } else {
        cart.push({ id: id, quantity: 1 });
    }

    updateCart();
}

// Премахване на продукт
function removeFromCart(id) {
    cart = cart.filter(product => product.id !== id);
    updateCart();
}

// Промяна на количеството
function changeQuantity(id, amount) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    if (amount > 0 && item.quantity >= MAX_QUANTITY) {
        alert("Достигнат е максималният брой от 10 продукта!");
        return;
    }

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCart();
    }
}

// Запазване на количката
function saveCart() {
    localStorage.setItem("lavkaCart", JSON.stringify(cart));
}

// Показване на количката
function updateCart() {
    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        const subtotal = product.price * item.quantity;

        total += subtotal;
        count += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("strong");
        name.textContent = product.name;

        const price = document.createElement("small");
        price.textContent = subtotal.toFixed(2) + " €";

        info.append(name, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "✖";
        remove.addEventListener("click", () => {
            removeFromCart(item.id);
        });

        controls.append(minus, quantity, plus, remove);
        div.append(info, controls);

        cartItems.appendChild(div);
    });

    if (cart.length === 0) {
        cartItems.textContent = "Количката е празна.";
    }

    cartCount.textContent = count;
    totalElement.textContent = total.toFixed(2);

    saveCart();
}

// Отваряне и затваряне на количката
function toggleCart() {
    document.getElementById("cart").classList.toggle("open");
    document.getElementById("overlay").classList.toggle("show");
}

// Филтриране по категории
document.querySelectorAll(".categories button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".categories .active")
            ?.classList.remove("active");

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        displayProducts();
    });
});

// Търсачка
searchInput.addEventListener("input", displayProducts);

// Потвърждаване на поръчката
function checkout() {
    if (cart.length === 0) {
        alert("Количката е празна!");
        return;
    }

    const confirmed = confirm(
        "Сигурни ли сте, че искате да потвърдите поръчката?"
    );

    if (confirmed) {
        alert("Благодарим ви! Вашата поръчка е приета!");

        cart = [];
        updateCart();
        toggleCart();
    }
}

// Стартиране на приложението
displayProducts();
updateCart();

