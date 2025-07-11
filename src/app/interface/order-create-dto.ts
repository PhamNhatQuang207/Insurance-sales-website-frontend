export interface OrderCreateDto {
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
