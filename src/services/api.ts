import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Category, Product } from '../types/product';

// You can replace this with your actual BFF base URL
const BASE_URL = 'http://localhost:3000/api';

export const api = createApi({
  reducerPath: 'homeCatalogApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: BASE_URL,
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      transformResponse: (response: any) => {
        console.log('Raw API Response:', response);
        
        // Your BFF returns { data: [...], status: 'success' }
        if (response && response.data && Array.isArray(response.data)) {
          console.log('Extracting data array:', response.data);
          return response.data;
        } 
        // Fallback for direct array
        else if (Array.isArray(response)) {
          console.log('Direct array response:', response);
          return response;
        } 
        else {
          console.error('Unexpected response format:', response);
          return [];
        }
      },
    }),
    getProductsByCategory: builder.query<Product[], string>({
      query: (categoryId) => `/categories/${categoryId}/products?limit=5`,
      transformResponse: (response: any) => {
        console.log('Raw Products API Response:', response);
        // Handle both direct array and wrapped response
        if (Array.isArray(response)) {
          return response;
        } else if (response && response.data && Array.isArray(response.data)) {
          return response.data;
        } else {
          console.error('Unexpected products response format:', response);
          return [];
        }
      },
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetProductsByCategoryQuery,
} = api;