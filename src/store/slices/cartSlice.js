import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action) => {
      const items = action.payload.items || [];
      state.items = items.map(item => ({
        ...item,
        product: item.product_id || item.product,
      }));
      state.totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
      state.totalPrice = items.reduce((sum, item) => {
        const product = item.product_id || item.product;
        return sum + item.quantity * (product?.price || 0);
      }, 0);
    },
    clearCart: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.totalPrice = 0;
    },
  },
});

export const { setCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

