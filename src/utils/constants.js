export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  TIMEOUT: 30000,
};

export const ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  CASHIER: 'CASHIER',
  DELIVERY: 'DELIVERY',
  USER: 'USER',
  CUSTOMER: 'CUSTOMER',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

export const DELIVERY_STATUS = {
  PENDING: 'pending',
  ASSIGNED: 'assigned',
  IN_TRANSIT: 'in-transit',
  DELIVERED: 'delivered',
  FAILED: 'failed',
};

export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  OUT_OF_STOCK: 'out-of-stock',
};

export const CONTACT_STATUS = {
  NEW: 'new',
  IN_PROGRESS: 'in-progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
};

export const DISCOUNT_TYPES = {
  PERCENTAGE: 'percentage',
  FIXED_AMOUNT: 'fixed_amount',
};

export const PACKAGING_TYPES = {
  BOTTLE: 'bottle',
  PACK: 'pack',
  BOX: 'box',
  BARREL: 'barrel',
};

export const PAYMENT_METHODS = {
  CASH: 'cash',
  MOBILE_MONEY: 'mobile-money',
  BANK_TRANSFER: 'bank-transfer',
  CREDIT_CARD: 'credit-card',
};

export const MOBILE_MONEY_PROVIDERS = {
  AIRTEL: 'Airtel Money',
  MOOV: 'Moov Money',
  TIGO: 'Tigo Cash',
};

export const INVENTORY_MOVEMENT_TYPES = {
  IN: 'IN',
  OUT: 'OUT',
  ADJUSTMENT: 'ADJUSTMENT',
  DAMAGE: 'DAMAGE',
  PRODUCTION: 'PRODUCTION',
  PURCHASE: 'PURCHASE',
  SALE: 'SALE',
};

export const STOCK_ALERT_LEVELS = {
  CRITICAL: 5,
  LOW: 10,
  NORMAL: 50,
};