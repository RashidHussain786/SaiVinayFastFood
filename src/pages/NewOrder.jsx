import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getNextToken } from '../db';
import { useStore } from '../store';
import { Plus, Minus, ShoppingCart, ChevronUp, ChevronDown, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NewOrder() {
  const navigate = useNavigate();
  const menuItems = useLiveQuery(() => db.menuItems.toArray());
  const { cart, addToCart, updateQuantity, setQuantity, clearCart, getCartTotal, editingOrderId, setEditingOrder } = useStore();
  
  const [activeCategory, setActiveCategory] = useState('Veg Rice / Noodles');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('Paid'); // Paid or Pending
  const [isSaving, setIsSaving] = useState(false);

  if (!menuItems) return <div className="p-4 text-center">Loading...</div>;

  const categories = [...new Set(menuItems.map(i => i.category))];
  const displayedItems = menuItems.filter(i => i.category === activeCategory);
  
  const total = getCartTotal();

  const handleSave = async (orderStatus) => {
    if (cart.length === 0) return;
    setIsSaving(true);
    
    try {
      const orderData = {
        items: cart,
        total,
        status: orderStatus,
        paymentStatus,
        updatedAt: Date.now()
      };

      if (editingOrderId) {
        await db.orders.update(editingOrderId, orderData);
      } else {
        const token = await getNextToken();
        await db.orders.add({
          ...orderData,
          token,
          createdAt: Date.now()
        });
      }
      
      clearCart();
      setIsCartOpen(false);
      navigate('/orders');
    } catch (err) {
      console.error(err);
      alert('Error saving order');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Category Tabs */}
      <div className="bg-white border-b border-slate-200 overflow-x-auto no-scrollbar">
        <div className="flex p-2 gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-3 rounded-xl font-semibold text-sm transition-colors ${
                activeCategory === cat 
                ? 'bg-slate-800 text-white' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="flex-1 overflow-y-auto p-3 pb-32 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
        {displayedItems.map(item => {
          const cartItem = cart.find(c => c.id === item.id);
          const qty = cartItem ? cartItem.qty : 0;
          
          return (
            <div
              key={item.id}
              onClick={() => addToCart(item)}
              className={`relative flex flex-col items-start text-left p-3 rounded-2xl border transition-all active:scale-95 min-h-[120px] cursor-pointer select-none ${
                qty > 0 ? 'border-primary bg-red-50 shadow-sm' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="font-bold text-slate-900 leading-tight flex-1 break-all w-full pr-1">{item.name}</div>
              <div className="font-bold text-primary mt-2 flex items-center justify-between w-full h-8">
                <span>₹{item.price}</span>
                {qty > 0 && (
                  <div 
                    className="flex items-center bg-white rounded-lg border border-primary/30 shadow-sm overflow-hidden" 
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 flex items-center justify-center bg-slate-50 text-slate-700 active:bg-slate-200"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-sm font-bold text-slate-900 w-6 text-center">{qty}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 flex items-center justify-center bg-primary text-white active:bg-primary-dark"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cart Bottom Sheet Overlay */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      {/* Cart Bottom Sheet */}
      <div className={`fixed bottom-[60px] sm:bottom-0 left-0 right-0 sm:left-auto sm:right-auto sm:max-w-3xl sm:mx-auto w-full bg-white border-t border-slate-200 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] transition-transform duration-300 z-50 rounded-t-3xl ${isCartOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        
        {/* Cart Toggle Handle - ONLY visible when closed */}
        <div 
          className={`absolute -top-16 left-4 right-4 bg-slate-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-lg active:scale-95 transition-transform ${isCartOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          onClick={() => setIsCartOpen(true)}
        >
          <div className="flex items-center gap-3 font-semibold text-lg">
            <div className="relative">
              <ShoppingCart />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                  {cart.reduce((s, i) => s + i.qty, 0)}
                </span>
              )}
            </div>
            <span>View Order</span>
          </div>
          <span className="font-bold text-xl">₹{total}</span>
        </div>

        {/* Cart Contents */}
        <div className="p-4 h-[60vh] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Current Order {editingOrderId ? `(Editing)` : ''}</h2>
            <button onClick={() => setIsCartOpen(false)} className="p-2 bg-slate-100 rounded-full">
              <ChevronDown />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 -mx-2 px-2">
            {cart.length === 0 ? (
              <div className="text-center text-slate-500 mt-10">Cart is empty</div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex-1 pr-2">
                    <div className="font-bold text-slate-900 text-sm">{item.name}</div>
                    <div className="text-primary font-bold text-sm">₹{item.price * item.qty}</div>
                  </div>
                  
                  <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-1">
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-lg text-slate-600 active:bg-slate-200"
                    >
                      <Minus size={20} />
                    </button>
                    <span className="font-bold w-6 text-center">{item.qty}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-lg text-slate-600 active:bg-slate-200"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 mt-4 space-y-4">
            <div className="flex items-center justify-between bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setPaymentStatus('Paid')}
                className={`flex-1 py-3 text-center rounded-lg font-bold transition-all ${paymentStatus === 'Paid' ? 'bg-green-500 text-white shadow' : 'text-slate-500'}`}
              >
                PAID
              </button>
              <button
                onClick={() => setPaymentStatus('Pending')}
                className={`flex-1 py-3 text-center rounded-lg font-bold transition-all ${paymentStatus === 'Pending' ? 'bg-orange-500 text-white shadow' : 'text-slate-500'}`}
              >
                PENDING
              </button>
            </div>

            <div className="flex items-center justify-between text-2xl font-black text-slate-900 px-2">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => handleSave('Cooking')}
                disabled={cart.length === 0 || isSaving}
                className="flex-1 bg-slate-800 text-white p-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 active:scale-95 disabled:opacity-50"
              >
                <Clock size={24} />
                <span>Cooking</span>
              </button>
              <button 
                onClick={() => handleSave('Completed')}
                disabled={cart.length === 0 || isSaving}
                className="flex-1 bg-primary text-white p-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 active:scale-95 disabled:opacity-50"
              >
                <CheckCircle2 size={24} />
                <span>Completed</span>
              </button>
            </div>
            
            {editingOrderId && (
              <button 
                onClick={() => {
                  clearCart();
                  setIsCartOpen(false);
                }}
                className="w-full py-3 text-slate-500 font-bold active:bg-slate-100 rounded-xl"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
