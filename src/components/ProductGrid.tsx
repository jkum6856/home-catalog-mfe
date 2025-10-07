import React from 'react';
import { ProductGridProps } from '../types/product';
import { ProductCard } from './ProductCard';
import './ProductGrid.css';

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  onAddToCart,
  className = '',
}) => {
  return (
    <div className={`product-grid ${className}`}>
      {products.map((product) => (
        <div key={product.id} className="product-grid__item">
          <ProductCard
            product={product}
            onAddToCart={onAddToCart}
          />
        </div>
      ))}
    </div>
  );
};