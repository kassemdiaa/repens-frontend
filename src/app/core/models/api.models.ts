export interface UserAddress {
  street?: string;
  city?: string;
  notes?: string;
}

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: UserAddress;
  role: 'user' | 'admin';
  isVerified: boolean;
  avatar?: {
    url?: string;
    publicId?: string;
  };
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: {
    url?: string;
    publicId?: string;
  };
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  url: string;
  publicId: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: Category | string;
  stock: number;
  sold: number;
  images: ProductImage[];
  sizes: string[];
  colors: string[];
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsResponse {
  success: boolean;
  total: number;
  page: number;
  pages: number;
  count: number;
  products: Product[];
}

export interface CartProductSummary {
  id: string;
  name: string;
  price: number;
  discountPrice?: number;
  effectivePrice: number;
  stock: number;
  image: string | null;
}

export interface CartItem {
  itemId: string;
  product: CartProductSummary;
  quantity: number;
  size: string | null;
  color: string | null;
  lineTotal: number;
}

export interface Cart {
  cartId?: string;
  user?: string;
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  notes?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  size?: string;
  color?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid';

export interface Order {
  _id: string;
  user: string | { _id: string; name: string; email: string; phone?: string };
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: 'COD';
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotal: number;
  shippingFee: number;
  totalPrice: number;
  deliveredAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OrdersResponse {
  success: boolean;
  total?: number;
  page?: number;
  pages?: number;
  count: number;
  orders: Order[];
}
