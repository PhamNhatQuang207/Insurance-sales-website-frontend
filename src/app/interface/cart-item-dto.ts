export interface CartItemDto {
    cartId: number; 
    ProductId: number;
    price: number;
    BuyerName: string;
    BuyerId: number;
    BuyerEmail: string;
    BuyerPhone: string;
    BuyerAddress?: string;
    BuyerNote?: string;
    ReceiverName: string;
    ReceiverAddress: string;
    ReceiverNote?: string;
}
