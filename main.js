// Select navigation elements
const menuButton = document.getElementById("menu");
const navigation = document.getElementById("nav");

// Open and close mobile navigation
menuButton.addEventListener("click", function () {

    const isOpen = navigation.classList.toggle("open");

    menuButton.textContent = isOpen ? "✕" : "☰";

    menuButton.setAttribute("aria-expanded", isOpen);

});
// Shopping Bag Elements
const bagButton = document.getElementById("bagButton");
const shoppingBag = document.getElementById("bag");
const closeBag = document.getElementById("closeBag");

// Open Shopping Bag
bagButton.addEventListener("click", function () {
    shoppingBag.showModal();
});

// Close Shopping Bag
closeBag.addEventListener("click", function () {
    shoppingBag.close();
});

// Close when clicking outside the shopping bag
shoppingBag.addEventListener("click", function (event) {

    const box = shoppingBag.getBoundingClientRect();

    if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
    ) {
        shoppingBag.close();
    }

});
// Shopping Bag Data

let cart = JSON.parse(
    localStorage.getItem("citraCart")
) || [];

const addVase = document.getElementById("addVase");
const bagCount = document.getElementById("count");
const bagItems = document.getElementById("items");

function addToBag(product, quantity = 1) {

    const existingProduct = cart.find(
        item => item.id === product.id && item.finish === product.finish
    );

    if (existingProduct) {
        existingProduct.quantity += quantity;
    } else {
        cart.push({
            ...product,
            quantity
        });
    }

    updateBag();
    showToast("Product added to your bag!");
}

function updateBag() {

    bagCount.textContent = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    renderCart();

    calculateTotal();

    localStorage.setItem(
        "citraCart",
        JSON.stringify(cart)
    );
}

if (addVase) {
    addVase.addEventListener("click", function () {

        const product = {
            id: this.dataset.id,
            name: this.dataset.name,
            price: Number(this.dataset.price),
            image: this.dataset.image,
            finish: this.dataset.finish || "Amber"
        };

        addToBag(product);
    });
}
// Display Shopping Bag Products

function renderCart() {

    bagItems.innerHTML = "";

    if (cart.length === 0) {
        bagItems.innerHTML = "<p>Your shopping bag is empty.</p>";
        return;
    }

    cart.forEach((item, index) => {

        const card = document.createElement("div");

        card.className = "cart-item";

        card.innerHTML = `
            <img class="cart-image" alt="Product">

            <div class="cart-details">

                <h3></h3>

                <p class="item-price"></p>

                <div class="quantity-controls">

                    <button class="minus" data-index="${index}">
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button class="plus" data-index="${index}">
                        +
                    </button>

                </div>

                <button class="remove-item" data-index="${index}">
                    Remove
                </button>

            </div>
        `;

        card.querySelector(".item-price").textContent = "$" + item.price;
        card.querySelector("img").src = item.image;
        card.querySelector("h3").textContent = item.name + (item.finish ? " · " + item.finish : "");

        bagItems.appendChild(card);
    });
}
// Manage Product Quantities

bagItems.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) return;

    const index = Number(button.dataset.index);

    if (!cart[index]) return;

    if (button.classList.contains("plus")) {

        cart[index].quantity++;

    } else if (button.classList.contains("minus")) {

        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    } else if (button.classList.contains("remove-item")) {

        cart.splice(index, 1);
    }

    updateBag();

    showToast("Shopping bag updated!");
});
// Calculate Shopping Bag Total

const subtotal = document.getElementById("subtotal");
const shipping = document.getElementById("shipping");
const progress = document.getElementById("progress");
const checkout = document.getElementById("checkout");

function calculateTotal() {

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    subtotal.textContent = "$" + total;

    progress.value = Math.min(total, 80);

    if (total >= 80) {

        shipping.textContent = "Free shipping unlocked!";

    } else {

        shipping.textContent =
            "Spend $" + (80 - total) + " more for free shipping";
    }

    checkout.disabled = cart.length === 0;
}
// Load saved shopping bag
updateBag();
// Checkout Functionality

checkout.addEventListener("click", function () {

    if (cart.length === 0) return;

    const orderNumber = "CITRA-" + Date.now();

    cart = [];

    updateBag();

    bagItems.innerHTML = `
        <div class="order-success">
            <h3>Thank you for your order!</h3>
            <p>Order Number: ${orderNumber}</p>
            <p>Demo checkout complete. No payment was taken.</p>
        </div>
    `;

    showToast("Demo checkout complete!");

});
// Toast Notification

const toast = document.getElementById("toast");

let toastTimer;

function showToast(message) {

    const container = shoppingBag.open
        ? shoppingBag
        : document.body;

    container.appendChild(toast);

    toast.textContent = message;
    toast.hidden = false;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {

        toast.hidden = true;
        document.body.appendChild(toast);

    }, 2500);
}
// Shared DOM lookup for all three pages
const $ = id => document.getElementById(id);

const findProduct = id => products.find(item => item.id === id);

function addProduct(id, quantity = 1) {
    const product = findProduct(id);
    if (product) addToBag(product, quantity);
}

document.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (button) addProduct(button.dataset.add);
});

const read = key => JSON.parse(localStorage.getItem("citra-" + key) || "[]");
const save = (key, value) => localStorage.setItem("citra-" + key, JSON.stringify(value));

$("year").textContent = new Date().getFullYear();
window.addEventListener("scroll", () => $("back").hidden = window.scrollY < 400);
navigation.addEventListener("click", () => {
    if (navigation.classList.contains("open")) menuButton.click();
});
