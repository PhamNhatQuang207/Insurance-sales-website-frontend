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
    AgreedToTerms?: boolean; // Optional, depending on your requirements
}
