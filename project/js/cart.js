import { formatCurrency } from './product.js';

// Quản lý giỏ hàng
export class CartManager {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart') || '[]');
    }
    
    // Thêm sản phẩm vào giỏ
    addItem(product, quantity = 1) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                quantity: quantity
            });
        }
        
        this.save();
        return this.cart;
    }
    
    // Cập nhật số lượng
    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
            }
            this.save();
        }
        
        return this.cart;
    }
    
    // Xóa sản phẩm
    removeItem(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.save();
        return this.cart;
    }
    
    // Xóa toàn bộ giỏ
    clear() {
        this.cart = [];
        this.save();
        return this.cart;
    }
    
    // Tính tổng tiền
    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    // Tính tổng số lượng
    getTotalItems() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }
    
    // Lưu vào localStorage
    save() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
    }
    
    // Cập nhật số lượng hiển thị
    updateCartCount() {
        const countElements = document.querySelectorAll('.cart-count');
        const totalItems = this.getTotalItems();
        
        countElements.forEach(element => {
            element.textContent = totalItems;
        });
    }
    
    // Hiển thị thông báo
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.style.backgroundColor = type === 'success' ? 'var(--success-color)' : 'var(--danger-color)';
        
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Khởi tạo giỏ hàng toàn cục
export const cartManager = new CartManager();