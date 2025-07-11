import { Product } from './product';
export interface CategoryHeader {
    id: number;
    title: string;
    products: Product[];
}
