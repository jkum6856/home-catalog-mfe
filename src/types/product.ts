export interface Category {
  id: string | number;
  name: string;
  description: string;
  imageUrl: string;
}

export interface Product {
  id: string | number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string | number;
  category?: Category;
  inStock: boolean;
  brandName?: string;
  supplierInfo?: {
    name: string;
  };
}

export interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  className?: string;
}

export interface ProductGridProps {
  products: Product[];
  onAddToCart?: (product: Product) => void;
  className?: string;
  filterCategory?: string;
}