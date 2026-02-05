class ShoppingCart {
    constructor() {
        this.cart = [];
        this.products = [
            {
                id: 1,
                name: 'Wireless Headphones',
                price: 199.99,
                category: 'Tech',
                description: 'Premium noise-canceling headphones'
            },
            {
                id: 2,
                name: 'Minimal Watch',
                price: 149.99,
                category: 'Tech',
                description: 'Sleek smartwatch with tracking'
            },
            {
                id: 3,
                name: 'Cotton T-Shirt',
                price: 24.99,
                category: 'Apparel',
                description: 'Organic cotton, slim fit'
            },
            {
                id: 4,
                name: 'Desk Lamp',
                price: 59.99,
                category: 'Home',
                description: 'Adjustable LED desk lamp'
            },
            {
                id: 5,
                name: 'Laptop Stand',
                price: 39.99,
                category: 'Tech',
                description: 'Aluminum laptop stand'
            },
            {
                id: 6,
                name: 'Water Bottle',
                price: 19.99,
                category: 'Home',
                description: 'Insulated stainless steel'
            }
        ];
        
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.showLoading();
        setTimeout(() => {
            this.loadCart();
            this.renderProducts();
            this.renderCart();
            this.setupEventListeners();
            this.hideLoading();
        }, 400);
    }

    showLoading() {
        document.getElementById('loading').classList.add('show');
    }

    hideLoading() {
        document.getElementById('loading').classList.remove('show');
    }

    showToast(title, message) {
        const toast = document.getElementById('toast');
        document.getElementById('toast-title').textContent = title;
        document.getElementById('toast-message').textContent = message;
        
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    addToCart(product) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...product,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.renderCart();
        this.showToast('Added', product.name);
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.renderCart();
        this.showToast('Removed', 'Item removed');
    }

    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity < 1) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveCart();
                this.renderCart();
            }
        }
    }

    clearCart() {
        if (this.cart.length === 0) return;
        
        if (confirm('Clear all items from cart?')) {
            this.cart = [];
            this.saveCart();
            this.renderCart();
            this.showToast('Cleared', 'Cart is now empty');
        }
    }

    getCartStats() {
        const itemCount = this.cart.reduce((total, item) => total + item.quantity, 0);
        const subtotal = this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const shipping = 5.99;
        const tax = subtotal * 0.08;
        const total = subtotal + shipping + tax;
        
        return {
            itemCount,
            subtotal: subtotal.toFixed(2),
            shipping: shipping.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2)
        };
    }

    filterProducts(category) {
        this.currentFilter = category;
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
        this.renderProducts();
    }

    renderProducts() {
        const productGrid = document.getElementById('product-grid');
        productGrid.innerHTML = '';
        
        const filteredProducts = this.currentFilter === 'all' 
            ? this.products 
            : this.products.filter(p => p.category === this.currentFilter);
        
        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <button class="add-btn" onclick="cart.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 2.5V9.5M2.5 6H9.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                        </svg>
                        Add
                    </button>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
    }

    renderCart() {
        const stats = this.getCartStats();
        
        // Update cart badge in title
        document.getElementById('cart-count-badge').textContent = stats.itemCount;
        
        // Update summary
        document.getElementById('subtotal').textContent = `$${stats.subtotal}`;
        document.getElementById('tax').textContent = `$${stats.tax}`;
        document.getElementById('total').textContent = `$${stats.total}`;
        
        // Enable/disable checkout
        document.getElementById('checkout-btn').disabled = this.cart.length === 0;
        
        // Render cart items
        const cartContainer = document.getElementById('cart-items');
        const emptyCart = document.getElementById('empty-cart');
        
        if (this.cart.length === 0) {
            emptyCart.style.display = 'flex';
            return;
        }
        
        emptyCart.style.display = 'none';
        
        // Clear existing items
        const itemsToRemove = cartContainer.querySelectorAll('.cart-item');
        itemsToRemove.forEach(item => item.remove());
        
        this.cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <div class="cart-item-details">
                        <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                        <span class="small">×</span>
                        <span class="cart-item-subtotal">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})">
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M2.5 5H7.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                            </svg>
                        </button>
                        <span class="qty-display">${item.quantity}</span>
                        <button class="qty-btn" onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})">
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 2.5V7.5M2.5 5H7.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                            </svg>
                        </button>
                    </div>
                    <button class="remove-btn" onclick="cart.removeFromCart(${item.id})">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2.5 2.5L7.5 7.5M7.5 2.5L2.5 7.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                        </svg>
                        Remove
                    </button>
                </div>
            `;
            cartContainer.appendChild(cartItem);
        });
    }

    setupEventListeners() {
        // Clear cart buttons
        document.getElementById('clear-cart').addEventListener('click', () => this.clearCart());
        document.getElementById('clear-cart-bottom').addEventListener('click', () => this.clearCart());
        
        // Checkout
        document.getElementById('checkout-btn').addEventListener('click', () => {
            const stats = this.getCartStats();
            this.showLoading();
            setTimeout(() => {
                this.hideLoading();
                alert(`Order Total: $${stats.total}\n\nThank you for your order.`);
            }, 800);
        });
        
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterProducts(btn.dataset.category);
            });
        });
    }
}

// Initialize
const cart = new ShoppingCart();
window.cart = cart;