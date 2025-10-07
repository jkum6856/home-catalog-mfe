import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addToast } from '../store/toastSlice';
import forkLogo from '../../assets/fork.jpg';
import './NavBar.css';

export const NavBar: React.FC = () => {
  const [userRole, setUserRole] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Listen for cart updates and authentication events from the event bus
    const handleCartUpdate = (data: any) => {
      console.log('NavBar: Received cart update event:', data);
      if (data && typeof data.itemCount === 'number') {
        setCartCount(data.itemCount);
      }
    };

    const handleLoginSuccess = (data: any) => {
      console.log('NavBar: Received login success event:', data);
      setIsAuthenticated(true);
      if (data && data.user) {
        const displayName = data.user.username || 
                           (data.user.firstName && data.user.lastName ? `${data.user.firstName} ${data.user.lastName}` : data.user.email);
        setUserName(displayName);
        setUserRole(data.user.role || 'customer');
        
        // Show login success toast only for customers
        if (data.user.role === 'customer') {
          dispatch(addToast({
            message: `Welcome back, ${displayName}!`,
            type: 'success',
            duration: 4000
          }));
        }
      }
    };

    const handleLogout = (data?: any) => {
      console.log('NavBar: Received logout event');
      
      // Get the current user name and role before clearing state
      const currentUserName = userName || (data?.user?.username || data?.user?.email || 'User');
      const currentUserRole = userRole || data?.user?.role;
      
      setIsAuthenticated(false);
      setUserName('');
      setUserRole('');
      setCartCount(0);
      
      // Show logout success toast only for customers
      if (currentUserRole === 'customer') {
        dispatch(addToast({
          message: `Goodbye, ${currentUserName}! You have been logged out successfully.`,
          type: 'info',
          duration: 4000
        }));
      }
    };

    

    // Try to get event bus from global scope
    const getEventBus = () => {
      try {
        const rootModule = (window as any).root;
        if (rootModule && rootModule.eventBus && rootModule.EVENT_TYPES) {
          return {
            eventBus: rootModule.eventBus,
            EVENT_TYPES: rootModule.EVENT_TYPES
          };
        }
        return null;
      } catch (error) {
        console.error('NavBar: Failed to load eventBus:', error);
        return null;
      }
    };

    const eventBusConfig = getEventBus();
    let unsubscribeCartUpdate: (() => void) | null = null;
    let unsubscribeLoginSuccess: (() => void) | null = null;
    let unsubscribeLogout: (() => void) | null = null;
    
    if (eventBusConfig && eventBusConfig.eventBus && eventBusConfig.EVENT_TYPES) {
      console.log('NavBar: Setting up event listeners');
      unsubscribeCartUpdate = eventBusConfig.eventBus.on(eventBusConfig.EVENT_TYPES.CART_UPDATED, handleCartUpdate);
      unsubscribeLoginSuccess = eventBusConfig.eventBus.on(eventBusConfig.EVENT_TYPES.LOGIN_SUCCESS, handleLoginSuccess);
      unsubscribeLogout = eventBusConfig.eventBus.on(eventBusConfig.EVENT_TYPES.LOGOUT, handleLogout);
    }

    // Check initial auth state from localStorage
    const token = localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('auth_user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setIsAuthenticated(true);
        const displayName = user.username || 
                           (user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email);
        setUserName(displayName);
        setUserRole(user.role || 'customer'); // Set user role from localStorage
      } catch (error) {
        console.error('NavBar: Error parsing stored user:', error);
      }
    }

    // Cleanup
    return () => {
      if (unsubscribeCartUpdate) unsubscribeCartUpdate();
      if (unsubscribeLoginSuccess) unsubscribeLoginSuccess();
      if (unsubscribeLogout) unsubscribeLogout();
    };
  }, []);

  const handleLoginClick = () => {
    // Trigger login modal through event bus
    const getEventBus = () => {
      try {
        const rootModule = (window as any).root;
        if (rootModule && rootModule.eventBus && rootModule.EVENT_TYPES) {
          return {
            eventBus: rootModule.eventBus,
            EVENT_TYPES: rootModule.EVENT_TYPES
          };
        }
        return null;
      } catch (error) {
        console.error('NavBar: Failed to load eventBus:', error);
        return null;
      }
    };

    const eventBusConfig = getEventBus();
    if (eventBusConfig && eventBusConfig.eventBus) {
      console.log('NavBar: Emitting LOGIN_MODAL_SHOW event');
      // Emit the same event that add to cart uses to show login modal
      eventBusConfig.eventBus.emit('LOGIN_MODAL_SHOW', {
        source: 'navbar',
        reason: 'manual_login',
        pendingItem: null
      }, 'navbar');
    } else {
      console.warn('NavBar: Event bus not available for login request');
      // Fallback: navigate to login page or show alert
      alert('Please click "Add to Cart" on any product to login');
    }
  };

  const handleLogoutClick = () => {
    // Get current user info before clearing localStorage
    const currentUser = (() => {
      try {
        const userStr = localStorage.getItem('auth_user');
        return userStr ? JSON.parse(userStr) : { username: userName };
      } catch {
        return { username: userName };
      }
    })();

    // Clear auth data and emit logout event
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    
    const getEventBus = () => {
      try {
        const rootModule = (window as any).root;
        if (rootModule && rootModule.eventBus && rootModule.EVENT_TYPES) {
          return {
            eventBus: rootModule.eventBus,
            EVENT_TYPES: rootModule.EVENT_TYPES
          };
        }
        return null;
      } catch (error) {
        console.error('NavBar: Failed to load eventBus:', error);
        return null;
      }
    };

    const eventBusConfig = getEventBus();
    if (eventBusConfig && eventBusConfig.eventBus && eventBusConfig.EVENT_TYPES) {
      eventBusConfig.eventBus.emit(eventBusConfig.EVENT_TYPES.LOGOUT, { 
        user: currentUser 
      }, 'navbar');
    }
    
    // Update local state
    setIsAuthenticated(false);
    setUserName('');
    setCartCount(0);
    
    console.log('NavBar: User logged out');
  };

  const renderNavLinks = () => {
    if (userRole === 'supplier') {
      return (
        <>
        
          <a href="/supplier" className="navbar__link" data-testid="supplier-dashboard-link">Dashboard</a>
          <a href="/supplier/products" className="navbar__link" data-testid="supplier-products-link">My Products</a>
          <a href="/supplier/orders" className="navbar__link" data-testid="supplier-orders-link">Orders</a>
        </>
      );
    }
    return (
      <>
        <a href="/" className="navbar__link" data-testid="nav-home">Home</a>
        <a href="/products" className="navbar__link" data-testid="nav-products">Products</a>
        <a href="/about" className="navbar__link" data-testid="nav-about">About</a>
      </>
    );
  };

  return (
    <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__container">
        <div className="navbar__logo" data-testid="fork-logo">
          <img src={forkLogo} alt="FORK Logo" className="logo__image" />
          <span className="logo__text">FORK</span>
        </div>
        <div className="navbar__links">
          {renderNavLinks()}
          
          <a href="/cart" className="navbar__link navbar__cart" data-testid="nav-cart">
            <div className="cart-icon">
              🛒
              {cartCount > 0 && (
                <span className="cart-badge" data-testid="cart-badge">{cartCount}</span>
              )}
            </div>
            <span className="cart-text">Cart</span>
          </a>

          {isAuthenticated ? (
            <div className="navbar__auth">
              <button 
                className="navbar__logout-btn"
                onClick={handleLogoutClick}
                data-testid="nav-logout"
              >
                Logout
              </button>
            </div>
          ) : (
            <button 
              className="navbar__login-btn"
              onClick={handleLoginClick}
              data-testid="nav-login"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};