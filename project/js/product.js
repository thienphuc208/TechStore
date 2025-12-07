import { 
    db, 
    collection, 
    addDoc, 
    getDocs, 
    doc, 
    getDoc,
    updateDoc, 
    deleteDoc,
    query,
    where 
} from './firebase-config.js';

// ==================== CÁC HÀM XỬ LÝ SẢN PHẨM ====================

// 1. Hàm thêm sản phẩm mới
export async function addProduct(productData, imageFile) {
    try {
        let imageBase64 = '';
        
        // Convert ảnh sang base64 nếu có
        if (imageFile) {
            console.log('📸 Converting image to base64...');
            imageBase64 = await fileToBase64(imageFile);
            
            // Kiểm tra kích thước
            if (imageBase64.length > 1000000) {
                console.warn('⚠️ Base64 size is large, compressing...');
                imageBase64 = await compressImage(imageFile);
            }
        }
        
        // Tạo product object
        const product = {
            name: productData.name || '',
            category: productData.category || '',
            price: productData.price || 0,
            oldPrice: productData.oldPrice || null,
            brand: productData.brand || '',
            status: productData.status || 'active',
            description: productData.description || '',
            specs: productData.specs || [],
            discount: productData.discount || 0,
            imageBase64: imageBase64,
            imageUrl: '', // Để trống khi dùng base64
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        console.log('📦 Adding product to Firestore...');
        const docRef = await addDoc(collection(db, 'products'), product);
        console.log('✅ Product added with ID:', docRef.id);
        
        return { success: true, id: docRef.id };
        
    } catch (error) {
        console.error('❌ Add product error:', error);
        return { 
            success: false, 
            error: 'Lỗi thêm sản phẩm: ' + error.message 
        };
    }
}

// 2. Hàm cập nhật sản phẩm (QUAN TRỌNG - ĐANG THIẾU)
export async function updateProduct(productId, productData) {
    try {
        const productRef = doc(db, 'products', productId);
        
        // Chuẩn bị data cập nhật
        const updateData = {
            name: productData.name || '',
            category: productData.category || '',
            price: productData.price || 0,
            oldPrice: productData.oldPrice || null,
            brand: productData.brand || '',
            status: productData.status || 'active',
            description: productData.description || '',
            specs: productData.specs || [],
            discount: productData.discount || 0,
            updatedAt: new Date().toISOString()
        };
        
        // Nếu có imageBase64 mới, thêm vào
        if (productData.imageBase64) {
            updateData.imageBase64 = productData.imageBase64;
        }
        
        console.log('🔄 Updating product:', productId);
        await updateDoc(productRef, updateData);
        console.log('✅ Product updated successfully');
        
        return { success: true };
        
    } catch (error) {
        console.error('❌ Update product error:', error);
        return { 
            success: false, 
            error: 'Lỗi cập nhật sản phẩm: ' + error.message 
        };
    }
}

// 3. Hàm xóa sản phẩm
export async function deleteProduct(productId) {
    try {
        await deleteDoc(doc(db, 'products', productId));
        console.log('✅ Product deleted:', productId);
        return { success: true };
    } catch (error) {
        console.error('❌ Delete product error:', error);
        return { success: false, error: error.message };
    }
}

// 4. Hàm lấy tất cả sản phẩm
export async function getAllProducts() {
    try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        const products = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            
            // Xử lý ảnh: ưu tiên base64, sau đó URL, cuối cùng placeholder
            let displayImage = 'https://via.placeholder.com/300x200?text=No+Image';
            
            if (data.imageBase64) {
                displayImage = data.imageBase64;
            } else if (data.imageUrl) {
                displayImage = data.imageUrl;
            }
            
            products.push({ 
                id: doc.id, 
                name: data.name || 'Không có tên',
                category: data.category || 'Chưa phân loại',
                price: data.price || 0,
                oldPrice: data.oldPrice || null,
                brand: data.brand || '',
                status: data.status || 'active',
                description: data.description || '',
                specs: data.specs || [],
                discount: data.discount || 0,
                imageBase64: data.imageBase64 || '',
                imageUrl: data.imageUrl || '',
                displayImage: displayImage, // Dùng để hiển thị
                createdAt: data.createdAt || '',
                updatedAt: data.updatedAt || ''
            });
        });
        
        console.log(`📊 Loaded ${products.length} products`);
        return { success: true, products: products };
        
    } catch (error) {
        console.error('❌ Get products error:', error);
        return { success: false, error: error.message };
    }
}

// 5. Hàm lấy sản phẩm theo ID
export async function getProductById(productId) {
    try {
        const productRef = doc(db, 'products', productId);
        const productSnap = await getDoc(productRef);
        
        if (productSnap.exists()) {
            const data = productSnap.data();
            
            // Xử lý ảnh
            let displayImage = 'https://via.placeholder.com/600x600?text=No+Image';
            if (data.imageBase64) {
                displayImage = data.imageBase64;
            } else if (data.imageUrl) {
                displayImage = data.imageUrl;
            }
            
            return { 
                success: true, 
                product: {
                    id: productId,
                    ...data,
                    displayImage: displayImage
                }
            };
        } else {
            return { success: false, error: 'Product not found' };
        }
    } catch (error) {
        console.error('❌ Get product by ID error:', error);
        return { success: false, error: error.message };
    }
}

// 6. Hàm lấy sản phẩm theo danh mục
export async function getProductsByCategory(category) {
    try {
        const q = query(collection(db, 'products'), where("category", "==", category));
        const querySnapshot = await getDocs(q);
        const products = [];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            
            let displayImage = 'https://via.placeholder.com/300x200?text=No+Image';
            if (data.imageBase64) {
                displayImage = data.imageBase64;
            } else if (data.imageUrl) {
                displayImage = data.imageUrl;
            }
            
            products.push({ 
                id: doc.id, 
                ...data,
                displayImage: displayImage
            });
        });
        
        return { success: true, products: products };
    } catch (error) {
        console.error('❌ Get products by category error:', error);
        return { success: false, error: error.message };
    }
}

// ==================== CÁC HÀM HỖ TRỢ ====================

// 7. Hàm convert file sang base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}

// 8. Hàm nén ảnh
function compressImage(file, maxWidth = 800, quality = 0.7) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                
                // Resize nếu quá lớn
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // Convert sang JPEG với chất lượng giảm
                const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
                resolve(compressedBase64);
            };
            
            img.onerror = reject;
        };
        
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// 9. Hàm định dạng tiền tệ
export function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
}

// 10. Hàm tạo thẻ sản phẩm
export function createProductCard(product) {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    
    const discountBadge = product.discount ? 
        `<div class="discount-badge">-${product.discount}%</div>` : '';
    
    const oldPrice = product.oldPrice ? 
        `<span class="old-price">${formatCurrency(product.oldPrice)}</span>` : '';
    
    productCard.innerHTML = `
        ${discountBadge}
        <div class="product-image">
            <img src="${product.displayImage}" 
                 alt="${product.name}" 
                 loading="lazy"
                 onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="product-description">${product.description || ''}</p>
            <div class="product-price">
                ${oldPrice}
                <span class="current-price">${formatCurrency(product.price)}</span>
            </div>
            <button class="btn-primary add-to-cart" data-product-id="${product.id}">
                Thêm vào giỏ hàng
            </button>
        </div>
    `;
    
    return productCard;
}

// 11. Hàm tải sản phẩm nổi bật
export async function loadFeaturedProducts() {
    try {
        const result = await getAllProducts();
        
        if (result.success) {
            const featuredProducts = result.products
                .filter(p => p.status === 'active')
                .slice(0, 4); // Lấy 4 sản phẩm đầu tiên
            
            const productsGrid = document.getElementById('featured-products-grid');
            
            if (productsGrid) {
                productsGrid.innerHTML = '';
                
                featuredProducts.forEach(product => {
                    const productCard = createProductCard(product);
                    productsGrid.appendChild(productCard);
                });
            }
        }
    } catch (error) {
        console.error('❌ Load featured products error:', error);
    }
}