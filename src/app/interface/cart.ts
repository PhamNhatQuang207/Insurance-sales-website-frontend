export interface CartItem {
    id: string; // Unique cart item ID
    cartId: string; // ID of the cart this item belongs to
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
    agreedToTerms: boolean;
}

export interface Cart {
    id: string;
    userId: string;
    items: CartItem[];
    createdAt: Date;
    updatedAt: Date;
}
