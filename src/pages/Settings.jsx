import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Lock, Save, AlertTriangle, Key, Trash2 } from 'lucide-react';

export default function Settings() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const config = useLiveQuery(() => db.settings.get('config'));
  const menuItems = useLiveQuery(() => db.menuItems.toArray());
  const [editedPrices, setEditedPrices] = useState({});
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Veg Rice / Noodles' });

  useEffect(() => {
    if (menuItems && Object.keys(editedPrices).length === 0) {
      const prices = {};
      menuItems.forEach(item => {
        prices[item.id] = item.price;
      });
      setEditedPrices(prices);
    }
  }, [menuItems]);

  const handleLogin = () => {
    if (config?.pin === pinInput) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Incorrect PIN');
    }
  };

  const handleSavePrices = async () => {
    try {
      const updates = Object.entries(editedPrices).map(([id, price]) => ({
        id,
        changes: { price: Number(price) }
      }));
      
      await db.transaction('rw', db.menuItems, async () => {
        for (const update of updates) {
          await db.menuItems.update(update.id, update.changes);
        }
      });
      setSuccess('Prices updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update prices');
    }
  };

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.price) {
      setError('Please fill in both name and price');
      return;
    }
    try {
      await db.menuItems.add({
        id: Date.now().toString(),
        name: newItem.name,
        price: Number(newItem.price),
        category: newItem.category
      });
      setSuccess('Menu item added successfully!');
      setNewItem({ name: '', price: '', category: 'Veg Rice / Noodles' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to add menu item');
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (confirm('Are you sure you want to delete this menu item?')) {
      try {
        await db.menuItems.delete(id);
        setSuccess('Menu item deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete menu item');
      }
    }
  };

  const handleChangePin = async () => {
    if (newPin.length < 4) {
      setError('PIN must be at least 4 digits');
      return;
    }
    try {
      await db.settings.update('config', { pin: newPin });
      setSuccess('PIN changed successfully!');
      setNewPin('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to change PIN');
    }
  };

  const handleClearData = async () => {
    if (confirm('DANGER: This will delete ALL orders. Menu prices will remain. Are you sure?')) {
      if (confirm('Are you ABSOLUTELY sure? This cannot be undone.')) {
        await db.orders.clear();
        setSuccess('All order data cleared.');
        setTimeout(() => setSuccess(''), 3000);
      }
    }
  };

  if (!config || !menuItems) return <div className="p-4 text-center">Loading...</div>;

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 bg-slate-50">
        <div className="bg-white p-8 rounded-3xl shadow-lg max-w-sm w-full text-center">
          <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={32} className="text-slate-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Owner Settings</h2>
          <p className="text-slate-500 mb-6 text-sm">Enter PIN to access settings</p>
          
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="w-full text-center text-3xl tracking-widest py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl mb-4 focus:border-primary focus:outline-none transition-colors"
            placeholder="****"
          />
          
          {error && <div className="text-red-500 text-sm font-bold mb-4">{error}</div>}
          
          <button 
            onClick={handleLogin}
            className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl active:scale-95 transition-transform"
          >
            Unlock
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 p-4 pb-20 overflow-y-auto">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {success && (
        <div className="bg-green-100 text-green-800 p-4 rounded-xl font-bold mb-6 text-center">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-xl font-bold mb-6 text-center">
          {error}
        </div>
      )}

      {/* Change PIN */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Key className="text-slate-500" /> Change PIN
        </h2>
        <div className="flex gap-2">
          <input
            type="password"
            inputMode="numeric"
            placeholder="New PIN"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            className="flex-1 min-w-0 w-full bg-slate-100 px-4 py-3 rounded-xl border-none outline-none font-bold tracking-widest"
          />
          <button 
            onClick={handleChangePin}
            className="flex-shrink-0 bg-slate-900 text-white px-6 font-bold rounded-xl active:bg-slate-800"
          >
            Update
          </button>
        </div>
      </div>

      {/* Menu Prices */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-white py-2 border-b border-slate-100 z-10">
          <h2 className="font-bold text-lg">Menu Prices</h2>
          <button 
            onClick={handleSavePrices}
            className="bg-primary text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 active:bg-primary-dark"
          >
            <Save size={18} /> Save
          </button>
        </div>
        
        <div className="space-y-3">
          {menuItems.map(item => (
            <div key={item.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="font-semibold text-slate-700 flex-1 pr-2 text-sm break-words min-w-0">{item.name}</div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="relative w-24 flex-shrink-0">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    value={editedPrices[item.id] || ''}
                    onChange={(e) => setEditedPrices({...editedPrices, [item.id]: e.target.value})}
                    className="w-full pl-8 pr-2 py-2 bg-white border border-slate-200 rounded-lg outline-none font-bold focus:border-primary"
                  />
                </div>
                <button
                  onClick={() => handleDeleteMenuItem(item.id)}
                  className="p-2 text-red-500 hover:bg-red-100 bg-red-50 rounded-lg active:scale-95 transition-all flex-shrink-0"
                  title="Delete Item"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Menu Item */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <h2 className="font-bold text-lg mb-4">Add Menu Item</h2>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Item Name"
            value={newItem.name}
            onChange={(e) => setNewItem({...newItem, name: e.target.value})}
            className="w-full px-4 py-3 bg-slate-100 rounded-xl border-none outline-none font-medium"
          />
          <div className="flex gap-2">
            <select
              value={newItem.category}
              onChange={(e) => setNewItem({...newItem, category: e.target.value})}
              className="flex-1 min-w-0 px-3 py-3 bg-slate-100 rounded-xl border-none outline-none font-medium text-sm sm:text-base"
            >
              <option value="Veg Rice / Noodles">Veg Rice / Noodles</option>
              <option value="Non-Veg Rice / Noodles">Non-Veg Rice / Noodles</option>
              <option value="Veg Starters">Veg Starters</option>
              <option value="Non-Veg Starters">Non-Veg Starters</option>
            </select>
            <input
              type="number"
              placeholder="Price (₹)"
              value={newItem.price}
              onChange={(e) => setNewItem({...newItem, price: e.target.value})}
              className="w-24 sm:w-32 flex-shrink-0 min-w-0 px-3 py-3 bg-slate-100 rounded-xl border-none outline-none font-bold"
            />
          </div>
          <button 
            onClick={handleAddItem}
            className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl mt-2 active:scale-95"
          >
            Add Item
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 p-5 rounded-2xl border border-red-100 mb-6">
        <h2 className="font-bold text-red-700 text-lg mb-2 flex items-center gap-2">
          <AlertTriangle /> Danger Zone
        </h2>
        <p className="text-red-600 text-sm mb-4 font-medium">This will permanently delete all order history. Menu items will not be affected.</p>
        <button 
          onClick={handleClearData}
          className="w-full bg-red-600 text-white font-bold py-4 rounded-xl active:bg-red-700"
        >
          Clear All Order Data
        </button>
      </div>

    </div>
  );
}
