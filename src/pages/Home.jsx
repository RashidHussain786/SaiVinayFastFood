import { Link } from 'react-router-dom';
import { PlusCircle, ListOrdered, BarChart2, Settings } from 'lucide-react';

export default function Home() {
  const actions = [
    { name: 'New Order', icon: PlusCircle, path: '/new', color: 'bg-primary text-white', hover: 'hover:bg-primary-dark' },
    { name: "Today's Orders", icon: ListOrdered, path: '/orders', color: 'bg-white text-slate-800 border border-slate-200', hover: 'hover:bg-slate-50' },
    { name: 'Reports', icon: BarChart2, path: '/reports', color: 'bg-white text-slate-800 border border-slate-200', hover: 'hover:bg-slate-50' },
    { name: 'Settings', icon: Settings, path: '/settings', color: 'bg-white text-slate-800 border border-slate-200', hover: 'hover:bg-slate-50' },
  ];

  return (
    <div
      className="p-6 h-full flex flex-col justify-center max-w-lg mx-auto relative"
      style={{ backgroundImage: "url('/home_bg.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Content */}
      <div className="relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white mb-2 drop-shadow-lg tracking-wide">Sai Vinay</h1>
          <p className="text-amber-400 font-semibold uppercase tracking-widest text-sm">Chinese Fast Food</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.name}
                to={action.path}
                className={`flex items-center justify-between p-6 rounded-2xl shadow-lg transition-all active:scale-95 ${action.color} ${action.hover}`}
              >
                <div className="flex items-center gap-4">
                  <Icon size={32} />
                  <span className="text-xl font-semibold">{action.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
