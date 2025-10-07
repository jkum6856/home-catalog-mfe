declare module 'root/eventBus' {
  export const EVENT_TYPES: {
    PRODUCT_SELECTED: 'PRODUCT_SELECTED';
    ADD_TO_CART: 'ADD_TO_CART';
    CART_UPDATED: 'CART_UPDATED';
    SEARCH_INITIATED: 'SEARCH_INITIATED';
  };

  export const eventBus: {
    emit: <T extends keyof typeof EVENT_TYPES>(
      eventType: T,
      payload: any,
      source: string
    ) => void;
    
    on: <T extends keyof typeof EVENT_TYPES>(
      eventType: T,
      handler: (event: {
        type: T;
        payload: any;
        source: string;
      }) => void
    ) => () => void;
  };
}