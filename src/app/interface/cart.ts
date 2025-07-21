export interface CartItem {
    id: number; // Unique cart item ID
    cartId: number; // ID of the cart this item belongs to
    timeCreated: Date;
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
