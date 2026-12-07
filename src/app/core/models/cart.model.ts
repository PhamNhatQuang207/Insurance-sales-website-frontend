export interface CartItem {
  cartItemId: number;
  cartId: number;
  timeCreate: string;
  productId: number;
  productName: string;
  price: number;
  buyerName: string;
  buyerId: string;
  buyerEmail: string;
  buyerPhone: string;
  buyerAddress?: string;
  buyerNote?: string;
  receiverName: string;
  receiverAddress: string;
  receiverNote?: string;
  paymentStatus?: string;
}

export interface Cart {
  cartId: number;
  userId: number;
  createdAt: string;
  lastModifiedAt?: string | null;
  items: CartItem[];
}

export interface CartCreateDto {
  UserId: number;
}

export interface CartItemDto {
  cartId: number;
  ProductId: number;
  ProductName: string;
  Price: number;
  BuyerName: string;
  BuyerId: string;
  BuyerEmail: string;
  BuyerPhone: string;
  BuyerAddress?: string;
  BuyerNote?: string;
  ReceiverName: string;
  ReceiverAddress: string;
  ReceiverNote?: string;
  AgreedToTerms?: boolean;
}

export interface CartCheckoutResponse {
  message: string;
  order: unknown;
}
