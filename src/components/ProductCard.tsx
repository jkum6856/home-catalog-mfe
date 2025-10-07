import React from 'react';
import { ProductCardProps } from '../types/product';
import './ProductCard.css';

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  className = '',
}) => {
  const {
    name,
    description,
    price,
    imageUrl,
    inStock,
    brandName,
    supplierInfo,
  } = product;

  return (
    <div className={`product-card ${className}`}>
      <div className="product-card__image-container">
        <img
          src={imageUrl}
          alt={name}
          className="product-card__image"
        />
        {!inStock && (
          <div className="product-card__out-of-stock">
            Out of Stock
          </div>
        )}
      </div>
      <div className="product-card__content">
        <div className="product-card__header">
          <h3 className="product-card__title">
            {brandName ? `${brandName} - ` : ''}{name}
          </h3>
        </div>
        
        {supplierInfo && (
          <div className="product-card__supplier">
            <span className="supplier__name">{supplierInfo.name}</span>
          </div>
        )}

        <p className="product-card__description">{description}</p>
        
        <div className="product-card__price">
          <span className="price__amount">${price.toFixed(2)}</span>
        </div>

        <div className="product-card__actions">
          {inStock && onAddToCart && (
            <button
              className="product-card__add-to-cart"
              onClick={() => onAddToCart(product)}
              data-testid="add-to-cart-button"
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
};