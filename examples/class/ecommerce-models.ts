/**
 * E-Commerce Domain Models
 */

// Base Entity
abstract class BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(id: string) {
    this.id = id;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  abstract validate(): boolean;
}

// User Management
class User extends BaseEntity {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isVerified: boolean;
  addresses: Address[];
  orders: Order[];

  constructor(email: string, passwordHash: string) {
    super(generateId());
    this.email = email;
    this.passwordHash = passwordHash;
    this.isVerified = false;
    this.addresses = [];
    this.orders = [];
  }

  validate(): boolean {
    return this.email.includes('@') && this.passwordHash.length > 0;
  }

  addAddress(address: Address): void {
    this.addresses.push(address);
  }

  placeOrder(order: Order): void {
    this.orders.push(order);
  }
}

enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  VENDOR = 'vendor'
}

class Address extends BaseEntity {
  userId: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;

  validate(): boolean {
    return this.street.length > 0 && this.city.length > 0;
  }
}

// Product Management
class Product extends BaseEntity {
  name: string;
  description: string;
  price: number;
  sku: string;
  category: Category;
  inventory: Inventory;
  images: string[];
  reviews: Review[];

  constructor(name: string, price: number, sku: string) {
    super(generateId());
    this.name = name;
    this.price = price;
    this.sku = sku;
    this.images = [];
    this.reviews = [];
  }

  validate(): boolean {
    return this.price > 0 && this.sku.length > 0;
  }

  getAverageRating(): number {
    if (this.reviews.length === 0) return 0;
    const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / this.reviews.length;
  }

  isInStock(): boolean {
    return this.inventory.quantity > 0;
  }
}

class Category extends BaseEntity {
  name: string;
  slug: string;
  parentCategory?: Category;
  products: Product[];

  validate(): boolean {
    return this.name.length > 0;
  }
}

class Inventory extends BaseEntity {
  productId: string;
  quantity: number;
  reservedQuantity: number;
  warehouseLocation: string;

  validate(): boolean {
    return this.quantity >= 0;
  }

  reserve(quantity: number): boolean {
    if (this.quantity >= quantity) {
      this.quantity -= quantity;
      this.reservedQuantity += quantity;
      return true;
    }
    return false;
  }

  release(quantity: number): void {
    this.quantity += quantity;
    this.reservedQuantity -= quantity;
  }
}

class Review extends BaseEntity {
  productId: string;
  userId: string;
  rating: number;
  title: string;
  content: string;
  helpful: number;

  validate(): boolean {
    return this.rating >= 1 && this.rating <= 5;
  }
}

// Order Management
class Order extends BaseEntity {
  userId: string;
  orderNumber: string;
  items: OrderItem[];
  status: OrderStatus;
  shippingAddress: Address;
  billingAddress: Address;
  payment: Payment;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;

  constructor(userId: string, orderNumber: string) {
    super(generateId());
    this.userId = userId;
    this.orderNumber = orderNumber;
    this.items = [];
    this.status = OrderStatus.PENDING;
  }

  validate(): boolean {
    return this.items.length > 0 && this.total > 0;
  }

  addItem(item: OrderItem): void {
    this.items.push(item);
    this.recalculateTotal();
  }

  recalculateTotal(): void {
    this.subtotal = this.items.reduce((sum, item) => sum + item.getTotal(), 0);
    this.tax = this.subtotal * 0.1;
    this.total = this.subtotal + this.tax + this.shipping;
  }

  updateStatus(status: OrderStatus): void {
    this.status = status;
    this.updatedAt = new Date();
  }
}

enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded'
}

class OrderItem extends BaseEntity {
  orderId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;

  validate(): boolean {
    return this.quantity > 0 && this.unitPrice > 0;
  }

  getTotal(): number {
    return (this.unitPrice * this.quantity) - this.discount;
  }
}

// Payment Management
class Payment extends BaseEntity {
  orderId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId: string;
  provider: string;

  validate(): boolean {
    return this.amount > 0;
  }

  process(): boolean {
    // Process payment logic
    this.status = PaymentStatus.COMPLETED;
    return true;
  }

  refund(amount: number): boolean {
    if (amount <= this.amount) {
      this.status = PaymentStatus.REFUNDED;
      return true;
    }
    return false;
  }
}

enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  PAYPAL = 'paypal',
  STRIPE = 'stripe',
  CASH = 'cash'
}

enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

// Shopping Cart
class ShoppingCart extends BaseEntity {
  userId: string;
  items: CartItem[];

  constructor(userId: string) {
    super(generateId());
    this.userId = userId;
    this.items = [];
  }

  validate(): boolean {
    return this.userId.length > 0;
  }

  addItem(product: Product, quantity: number): void {
    const existing = this.items.find(item => item.productId === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push(new CartItem(product.id, quantity, product.price));
    }
  }

  removeItem(productId: string): void {
    this.items = this.items.filter(item => item.productId !== productId);
  }

  getTotal(): number {
    return this.items.reduce((sum, item) => sum + item.getTotal(), 0);
  }

  clear(): void {
    this.items = [];
  }
}

class CartItem extends BaseEntity {
  productId: string;
  quantity: number;
  price: number;

  constructor(productId: string, quantity: number, price: number) {
    super(generateId());
    this.productId = productId;
    this.quantity = quantity;
    this.price = price;
  }

  validate(): boolean {
    return this.quantity > 0 && this.price > 0;
  }

  getTotal(): number {
    return this.quantity * this.price;
  }
}

// Utility
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}
