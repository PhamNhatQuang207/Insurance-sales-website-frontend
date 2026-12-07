import { Product } from './product.model';

export interface CategoryHeader {
  id: number;
  title: string;
  products: Product[];
}
