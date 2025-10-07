import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetCategoriesQuery, useGetProductsByCategoryQuery } from '../services/api';
import { Product } from '../types/product';
import { ProductGrid } from './ProductGrid';
import { addToast } from '../store/toastSlice';
import foodSuppliesImage from '../../assets/food-supplies.jpg';
import './HomePage.css';

declare global {
  interface Window {
    root: any;
  }
}

let eventBus: any;
let EVENT_TYPES: any;
let navigateToProducts: ((categoryId?: string) => void) | null = null;

// Initialize eventBus and navigation
try {
  const rootModule = window.root;
  if (rootModule) {
    eventBus = rootModule.eventBus;
    EVENT_TYPES = rootModule.EVENT_TYPES;
    navigateToProducts = (categoryId?: string) => {
      if (eventBus && eventBus.navigate) {
        // Navigate to products page with optional category
        const path = categoryId ? `/products?category=${categoryId}` : '/products';
        eventBus.navigate(path);
        
        // Also emit event for any listeners
        if (EVENT_TYPES) {
          eventBus.emit(EVENT_TYPES.NAVIGATE_TO_PRODUCTS, { categoryId }, 'home-catalog');
        }
      }
    };
  }
} catch (error) {
  console.error('Failed to load eventBus:', error);
}

export const HomePage: React.FC = () => {
  const dispatch = useDispatch();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useGetCategoriesQuery();
  const { data: categoryProducts, isLoading: productsLoading, error: productsError } = useGetProductsByCategoryQuery(
    selectedCategoryId || '', 
    { skip: !selectedCategoryId }
  );

  // Auto-select first category when categories load
  React.useEffect(() => {
    if (categories && Array.isArray(categories) && categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(String(categories[0].id));
    }
  }, [categories, selectedCategoryId]);

  React.useEffect(() => {
    const checkUserRole = () => {
      try {
        const userStr = localStorage.getItem('auth_user');
        if (userStr) {
          const user = JSON.parse(userStr);
          if (user.role === 'supplier') {
            console.log('Supplier detected, redirecting to dashboard');
            if (eventBus && eventBus.navigate) {
              eventBus.navigate('/supplier');
            }
          }
        }
      } catch (error) {
        console.error('Error checking user role:', error);
      }
    };
    
    checkUserRole();
  }, []);

  // Debug logging
  console.log('HomePage Debug:', {
    categories,
    categoriesLoading,
    categoriesError,
    selectedCategoryId,
    categoryProducts,
    productsLoading,
    productsError
  });

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  const handleExploreMore = () => {
    if (navigateToProducts) {
      navigateToProducts(selectedCategoryId || undefined);
    }
  };

  const handleBrowseProducts = () => {
    if (navigateToProducts) {
      navigateToProducts();
    }
  };

  const handleBrowseByCategory = () => {
    const categorySection = document.getElementById('browse-by-category');
    if (categorySection) {
      categorySection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  const handleAddToCart = (product: Product) => {
    if (eventBus && EVENT_TYPES) {
      eventBus.emit(EVENT_TYPES.ADD_TO_CART, { 
        productId: product.id, 
        quantity: 1 
      }, 'home-catalog');
    }
    
    // Show toast notification
    dispatch(addToast({
      message: `${product.name} added to cart!`,
      type: 'success',
      duration: 3000
    }));
  };

  if (categoriesLoading) {
    return <div className="loading">Loading...</div>;
  }

  const selectedCategory = categories && Array.isArray(categories) 
    ? categories.find(cat => String(cat.id) === selectedCategoryId)
    : undefined;

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero__container">
          <div className="hero__content">
            <h1 className="hero__title">
              Quality Food Supplies<br />
              for Your<br />
              <span className="hero__highlight">Business</span>
            </h1>
            <p className="hero__subtitle">
              Find the best ingredients and supplies for your food service business
            </p>
            <div className="hero__cta-container">
              <button 
                className="hero__cta"
                onClick={handleBrowseByCategory}
              >
                Browse by Category
              </button>
              <button 
                className="hero__cta hero__cta--secondary"
                onClick={handleBrowseProducts}
              >
                Search Products
              </button>
            </div>
          </div>
          <img 
            src={foodSuppliesImage} 
            alt="Food Supplies and Ingredients" 
            className="hero__image"
          />
        </div>
      </section>

      <section className="categories" id="browse-by-category" data-testid="browse-categories-section">
        <h2>Browse by Category</h2>
        <div className="categories__container">
          {categories && Array.isArray(categories) && categories.length > 0 ? (
            categories.map((category) => (
              <button 
                key={category.id} 
                className={`category-button ${selectedCategoryId === String(category.id) ? 'active' : ''}`}
                onClick={() => handleCategoryClick(String(category.id))}
              >
                <div className="category-button__icon">
                  <img src={category.imageUrl} alt={category.name} />
                </div>
                <span className="category-button__text">{category.name}</span>
              </button>
            ))
          ) : (
            <div>No categories available</div>
          )}
        </div>
      </section>

      {selectedCategoryId && (
        <section className="category-products">
          <div className="section-header">
            <h2 className="section-title">{selectedCategory?.name} Products</h2>
            <p className="section-subtitle">Explore our selection from {selectedCategory?.name}</p>
          </div>
          
          {productsLoading ? (
            <div className="loading">Loading products...</div>
          ) : categoryProducts && categoryProducts.length > 0 ? (
            <>
              <ProductGrid 
                products={categoryProducts}
                onAddToCart={handleAddToCart}
              />
              <div className="explore-more">
                <button 
                  className="hero__cta"
                  onClick={handleExploreMore}
                >
                  Explore More Products
                </button>
              </div>
            </>
          ) : (
            <div className="no-products">No products found in this category.</div>
          )}
        </section>
      )}

      <section className="features">
        <div className="features__grid">
          <div className="feature-card">
            <span className="feature-card__icon">📦</span>
            <h3 className="feature-card__title">Bulk Orders</h3>
            <p className="feature-card__text">Volume discounts and flexible quantities</p>
          </div>
          <div className="feature-card">
            <span className="feature-card__icon">🏭</span>
            <h3 className="feature-card__title">Quality Assured</h3>
            <p className="feature-card__text">All products meet strict quality standards</p>
          </div>
          <div className="feature-card">
            <span className="feature-card__icon">📋</span>
            <h3 className="feature-card__title">Easy Ordering</h3>
            <p className="feature-card__text">Streamlined procurement process</p>
          </div>
          <div className="feature-card">
            <span className="feature-card__icon">🚛</span>
            <h3 className="feature-card__title">Reliable Supply</h3>
            <p className="feature-card__text">Consistent stock and timely delivery</p>
          </div>
        </div>
      </section>

      {/* Minimalistic Footer */}
      <footer className="footer" data-testid="footer">
        <div className="footer__container">
          <div className="footer__content">
            <p className="footer__text">
              © 2025 FORK. All rights reserved.
            </p>
            <div className="footer__links">
              <a href="/about" className="footer__link">About</a>
              <a href="/contact" className="footer__link">Contact</a>
              <a href="/privacy" className="footer__link">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
