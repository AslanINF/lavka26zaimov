// =====================================
// 1. НАЧАЛНИ ДАННИ
// =====================================

const STORAGE_KEYS = {
    products: "lavka_admin_products",
    categories: "lavka_admin_categories",
    orders: "lavka_admin_orders"
};

const DEFAULT_CATEGORIES = [
    "Закуски",
    "Сандвичи",
    "Напитки",
    "Десерти"
];

const ORDER_STATUSES = [
    "Нова",
    "В обработка",
    "Изпълнена",
    "Отказана"
];

// =====================================
// 2. ЗАРЕЖДАНЕ И ЗАПАЗВАНЕ
// =====================================

function loadData(key, defaultValue) {
    try {
        const saved = localStorage.getItem(key);

        if (saved === null) {
            localStorage.setItem(key, JSON.stringify(defaultValue));
            return [...defaultValue];
        }

        const data = JSON.parse(saved);

        return Array.isArray(data) ? data : [...defaultValue];

    } catch (error) {
        console.log("Грешка при зареждане:", error);
        return [...defaultValue];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        alert("Грешка при запазване на данните!");
        return false;
    }
}

let products = loadData(STORAGE_KEYS.products, []);
let categories = loadData(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
let orders = loadData(STORAGE_KEYS.orders, []);

// =====================================
// 3. HTML ЕЛЕМЕНТИ
// =====================================

const $ = id => document.getElementById(id);

const pageTitle = $("page-title");

const statProducts = $("stat-products");
const statCategories = $("stat-categories");
const statOrders = $("stat-orders");
const statRevenue = $("stat-revenue");

const recentOrders = $("recent-orders");

const productsTable = $("products-table");
const categoriesList = $("categories-list");
const ordersTable = $("orders-table");

const productForm = $("product-form");
const productFormContainer = $("product-form-container");

const productId = $("product-id");
const productName = $("product-name");
const productCategory = $("product-category");
const productPrice = $("product-price");
const productEmoji = $("product-emoji");

const categoryForm = $("category-form");
const categoryName = $("category-name");

// =====================================
// 4. ПОМОЩНИ ФУНКЦИИ
// =====================================

function generateId(array) {
    return array.reduce((max, item) => {
        return Math.max(max, Number(item.id) || 0);
    }, 0) + 1;
}

function formatPrice(price) {
    return Number(price).toFixed(2) + " €";
}

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    return cell;
}

// =====================================
// 5. НАВИГАЦИЯ
// =====================================

const pageTitles = {
    dashboard: "Административно табло",
    products: "Управление на продукти",
    categories: "Управление на категории",
    orders: "Управление на поръчки"
};

document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.page;

        if (!pageTitles[page]) return;

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".page").forEach(section => {
            section.classList.remove("active");
        });

        button.classList.add("active");

        $(page).classList.add("active");

        pageTitle.textContent = pageTitles[page];

        refreshAll();
    });
});

// =====================================
// 6. АДМИНИСТРАТИВНО ТАБЛО
// =====================================

function updateDashboard() {

    const revenue = orders
        .filter(order => order.status !== "Отказана")
        .reduce((sum, order) => {
            return sum + Number(order.total || 0);
        }, 0);

    statProducts.textContent = products.length;
    statCategories.textContent = categories.length;
    statOrders.textContent = orders.length;
    statRevenue.textContent = formatPrice(revenue);

    renderRecentOrders();
}

function renderRecentOrders() {

    recentOrders.replaceChildren();

    const latestOrders = [...orders]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    if (latestOrders.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Все още няма поръчки.";

        recentOrders.appendChild(message);
        return;
    }

    latestOrders.forEach(order => {

        const item = document.createElement("div");
        item.className = "category-item";

        const name = document.createElement("span");
        name.textContent = "Поръчка #" + order.id;

        const status = document.createElement("strong");
        status.textContent = order.status;

        item.append(name, status);

        recentOrders.appendChild(item);
    });
}

// =====================================
// 7. УПРАВЛЕНИЕ НА ПРОДУКТИ
// =====================================

function renderProducts() {

    productsTable.replaceChildren();

    if (products.length === 0) {

        const row = document.createElement("tr");
        const cell = createCell("Няма добавени продукти.");

        cell.colSpan = 4;

        row.appendChild(cell);
        productsTable.appendChild(row);

        return;
    }

    products.forEach(product => {

        const row = document.createElement("tr");

        row.appendChild(
            createCell((product.emoji || "🥪") + " " + product.name)
        );

        row.appendChild(createCell(product.category));

        row.appendChild(createCell(formatPrice(product.price)));

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Редактирай";

        editButton.addEventListener("click", () => {
            editProduct(product.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Изтрий";

        deleteButton.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        actions.append(editButton, deleteButton);
        row.appendChild(actions);

        productsTable.appendChild(row);
    });
}

// Категории във формата

function updateCategorySelect() {

    const previous = productCategory.value;

    productCategory.replaceChildren();

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        productCategory.appendChild(option);
    });

    if (categories.includes(previous)) {
        productCategory.value = previous;
    }
}

// Отваряне на формата

function openProductForm() {

    if (categories.length === 0) {
        alert("Първо добавете категория!");
        return;
    }

    productForm.reset();

    productId.value = "";
    productEmoji.value = "🥪";

    $("form-title").textContent = "Нов продукт";

    updateCategorySelect();

    productFormContainer.classList.remove("hidden");
}

// Затваряне на формата

function closeProductForm() {

    productForm.reset();

    productId.value = "";

    productFormContainer.classList.add("hidden");
}

// Редактиране на продукт

function editProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    updateCategorySelect();

    productId.value = product.id;
    productName.value = product.name;
    productCategory.value = product.category;
    productPrice.value = product.price;
    productEmoji.value = product.emoji || "🥪";

    $("form-title").textContent = "Редактиране на продукт";

    productFormContainer.classList.remove("hidden");
}

// Запазване на продукт

productForm.addEventListener("submit", event => {

    event.preventDefault();

    const id = productId.value;
    const name = productName.value.trim();
    const category = productCategory.value;
    const price = Number(productPrice.value);
    const emoji = productEmoji.value.trim() || "🥪";

    if (!name || !categories.includes(category)) {
        alert("Попълнете правилно всички полета!");
        return;
    }

    if (!Number.isFinite(price) || price <= 0 || price > 10000) {
        alert("Въведете валидна цена!");
        return;
    }

    if (id) {

        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        product.name = name;
        product.category = category;
        product.price = price;
        product.emoji = emoji;

    } else {

        products.push({
            id: generateId(products),
            name: name,
            category: category,
            price: price,
            emoji: emoji
        });
    }

    if (saveData(STORAGE_KEYS.products, products)) {
        closeProductForm();
        refreshAll();
    }
});

// Изтриване на продукт

function deleteProduct(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    if (!confirm("Сигурни ли сте, че искате да изтриете продукта?")) {
        return;
    }

    products = products.filter(item => item.id !== id);

    if (saveData(STORAGE_KEYS.products, products)) {
        refreshAll();
    }
}

// =====================================
// 8. УПРАВЛЕНИЕ НА КАТЕГОРИИ
// =====================================

function renderCategories() {

    categoriesList.replaceChildren();

    if (categories.length === 0) {

        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "Няма добавени категории.";

        categoriesList.appendChild(message);
        return;
    }

    categories.forEach(category => {

        const item = document.createElement("div");
        item.className = "category-item";

        const name = document.createElement("span");
        name.textContent = category;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Изтрий";

        deleteButton.addEventListener("click", () => {
            deleteCategory(category);
        });

        item.append(name, deleteButton);

        categoriesList.appendChild(item);
    });
}

// Добавяне на категория

categoryForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = categoryName.value.trim();

    if (!name) return;

    const exists = categories.some(category => {
        return category.toLowerCase() === name.toLowerCase();
    });

    if (exists) {
        alert("Тази категория вече съществува!");
        return;
    }

    categories.push(name);

    if (saveData(STORAGE_KEYS.categories, categories)) {
        categoryForm.reset();
        refreshAll();
    }
});

// Изтриване на категория

function deleteCategory(name) {

    const isUsed = products.some(product => {
        return product.category === name;
    });

    if (isUsed) {
        alert("Не можете да изтриете категория, която съдържа продукти!");
        return;
    }

    if (!confirm("Сигурни ли сте, че искате да изтриете категорията?")) {
        return;
    }

    categories = categories.filter(category => category !== name);

    if (saveData(STORAGE_KEYS.categories, categories)) {
        refreshAll();
    }
}

// =====================================
// 9. УПРАВЛЕНИЕ НА ПОРЪЧКИ
// =====================================

function renderOrders() {

    ordersTable.replaceChildren();

    if (orders.length === 0) {

        const row = document.createElement("tr");
        const cell = createCell("Все още няма поръчки.");

        cell.colSpan = 6;

        row.appendChild(cell);
        ordersTable.appendChild(row);

        return;
    }

    [...orders].sort((a, b) => b.id - a.id).forEach(order => {

        const row = document.createElement("tr");

        row.appendChild(createCell("#" + order.id));

        row.appendChild(
            createCell(order.date || "Няма дата")
        );

        const items = Array.isArray(order.items)
            ? order.items.map(item => {
                return item.name + " x" + item.quantity;
            }).join(", ")
            : "Няма информация";

        row.appendChild(createCell(items));

        row.appendChild(
            createCell(formatPrice(order.total || 0))
        );

        // Статус

        const statusCell = document.createElement("td");

        const select = document.createElement("select");
        select.className = "status-select";

        ORDER_STATUSES.forEach(status => {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            select.appendChild(option);
        });

        select.value = ORDER_STATUSES.includes(order.status)
            ? order.status
            : "Нова";

        select.addEventListener("change", () => {

            order.status = select.value;

            if (saveData(STORAGE_KEYS.orders, orders)) {
                updateDashboard();
            }
        });

        statusCell.appendChild(select);
        row.appendChild(statusCell);

        // Действия

        const actions = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Изтрий";

        deleteButton.addEventListener("click", () => {
            deleteOrder(order.id);
        });

        actions.appendChild(deleteButton);
        row.appendChild(actions);

        ordersTable.appendChild(row);
    });
}

// Изтриване на поръчка

function deleteOrder(id) {

    if (!confirm("Сигурни ли сте, че искате да изтриете поръчката?")) {
        return;
    }

    orders = orders.filter(order => order.id !== id);

    if (saveData(STORAGE_KEYS.orders, orders)) {
        refreshAll();
    }
}

// =====================================
// 10. БУТОНИ НА ФОРМАТА
// =====================================

$("add-product-btn").addEventListener("click", openProductForm);

$("cancel-product").addEventListener("click", closeProductForm);

// =====================================
// 11. ОБНОВЯВАНЕ НА ВСИЧКИ СЕКЦИИ
// =====================================

function refreshAll() {

    updateCategorySelect();

    renderProducts();

    renderCategories();

    renderOrders();

    updateDashboard();
}

// =====================================
// 12. СТАРТИРАНЕ
// =====================================

refreshAll();
