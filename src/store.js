import { create } from 'zustand';

export const useStore = create((set, get) => ({
  cart: [],
  editingOrderId: null,
  
  addToCart: (item) => {
    const { cart } = get();
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      set({ cart: cart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) });
    } else {
      set({ cart: [...cart, { ...item, qty: 1 }] });
    }
  },
  
  updateQuantity: (id, delta) => {
    const { cart } = get();
    set({
      cart: cart.map(i => {
        if (i.id === id) {
          return { ...i, qty: i.qty + delta };
        }
        return i;
      }).filter(i => i.qty > 0)
    });
  },

  setQuantity: (id, qty) => {
    const { cart } = get();
    set({
      cart: cart.map(i => {
        if (i.id === id) {
          return { ...i, qty };
        }
        return i;
      }).filter(i => i.qty > 0)
    });
  },

  clearCart: () => set({ cart: [], editingOrderId: null }),
  
  setEditingOrder: (orderId, items) => set({ cart: items, editingOrderId: orderId }),
  
  getCartTotal: () => {
    return get().cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  }
}));
