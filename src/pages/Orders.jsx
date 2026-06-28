import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Edit2, Copy, Trash2, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import { format } from 'date-fns';

export default function Orders() {
  const navigate = useNavigate();
  const { setEditingOrder } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All'); // All, Cooking, Completed

  // Get today's orders
  const orders = useLiveQuery(async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return await db.orders
      .where('createdAt')
      .aboveOrEqual(today.getTime())
      .reverse()
      .sortBy('createdAt');
  }, []);

  if (!orders) return <div className="p-4 text-center">Loading...</div>;

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'All' || order.status === filter;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      order.token.toString().includes(searchLower) ||
      order.items.some(item => item.name.toLowerCase().includes(searchLower));
    
    return matchesFilter && matchesSearch;
  });

  const handleEdit = (order) => {
    setEditingOrder(order.id, order.items);
    navigate('/new');
  };

  const handleDuplicate = (order) => {
    // Clear editing id, just set items
    setEditingOrder(null, order.items);
    navigate('/new');
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this order?')) {
      await db.orders.delete(id);
    }
  };

  const toggleStatus = async (order) => {
    const newStatus = order.status === 'Cooking' ? 'Completed' : 'Cooking';
    await db.orders.update(order.id, { status: newStatus, updatedAt: Date.now() });
  };

  const togglePayment = async (order) => {
    const newPayment = order.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
    await db.orders.update(order.id, { paymentStatus: newPayment, updatedAt: Date.now() });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="p-4 bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <h1 className="text-2xl font-bold mb-4">Today's Orders</h1>
        
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search token or item..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-slate-100 rounded-xl border-none outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex gap-2">
          {['All', 'Cooking', 'Completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-colors ${
                filter === f ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center text-slate-500 mt-10">No orders found</div>
        ) : (
          filteredOrders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="text-xs text-slate-500 font-medium mb-1">
                    {format(order.createdAt, 'hh:mm a')}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-900 text-white font-black text-lg w-8 h-8 flex items-center justify-center rounded-lg">
                      {order.token}
                    </span>
                    <span className="font-bold text-xl text-slate-900">₹{order.total}</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2 items-end">
                  <button 
                    onClick={() => toggleStatus(order)}
                    className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                      order.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {order.status === 'Completed' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                    {order.status}
                  </button>
                  <button 
                    onClick={() => togglePayment(order)}
                    className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                      order.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    <IndianRupee size={14} />
                    {order.paymentStatus}
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  {order.items.map(item => `${item.qty}x ${item.name}`).join(', ')}
                </p>
              </div>

              <div className="flex gap-2 border-t border-slate-100 pt-3 mt-auto">
                <button 
                  onClick={() => handleEdit(order)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 bg-slate-50 rounded-xl text-slate-700 font-semibold active:bg-slate-100 text-sm"
                >
                  <Edit2 size={16} /> Edit
                </button>
                <button 
                  onClick={() => handleDuplicate(order)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 bg-slate-50 rounded-xl text-slate-700 font-semibold active:bg-slate-100 text-sm"
                >
                  <Copy size={16} /> Reorder
                </button>
                <button 
                  onClick={() => handleDelete(order.id)}
                  className="w-12 flex items-center justify-center py-2 bg-red-50 rounded-xl text-red-500 font-semibold active:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
