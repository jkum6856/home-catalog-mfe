import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { HomePage } from './components/HomePage';
import { NavBar } from './components/NavBar';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider } from './store/StoreProvider';
import { RootState } from './store/store';
import { removeToast, addToast, clearAllToasts } from './store/toastSlice';

function AppContent() {
  const toasts = useSelector((state: RootState) => state.toast.toasts);
  const dispatch = useDispatch();

  const handleRemoveToast = (id: string) => {
    dispatch(removeToast(id));
  };

  // Listen for global toast events
  React.useEffect(() => {
    const getEventBus = () => {
      try {
        const rootModule = (window as any).root;
        if (rootModule && rootModule.eventBus) {
          return rootModule.eventBus;
        }
        return null;
      } catch (error) {
        console.error('Failed to load eventBus:', error);
        return null;
      }
    };

    const eventBus = getEventBus();
    let unsubscribeShowToast: (() => void) | null = null;
    let unsubscribeClearToasts: (() => void) | null = null;

    if (eventBus) {
      // Listen for SHOW_TOAST events from other microfrontends
      unsubscribeShowToast = eventBus.on('SHOW_TOAST', (event: any) => {
        const { message, type, duration } = event.payload || {};
        if (message) {
          dispatch(addToast({
            message,
            type: type || 'success',
            duration: duration || 4000
          }));
        }
      });

      // Listen for CLEAR_ALL_TOASTS events
      unsubscribeClearToasts = eventBus.on('CLEAR_ALL_TOASTS', () => {
        dispatch(clearAllToasts());
      });
    }

    return () => {
      if (unsubscribeShowToast) unsubscribeShowToast();
      if (unsubscribeClearToasts) unsubscribeClearToasts();
    };
  }, [dispatch]);

  return (
    <div style={{ 
      minHeight: '100vh',
      backgroundColor: '#fafafa',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif'
    }}>
      <NavBar />
      <main style={{ paddingTop: '70px' }}>
        <HomePage />
      </main>
      <ToastContainer toasts={toasts} onRemoveToast={handleRemoveToast} />
    </div>
  );
}

export default function Root() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
