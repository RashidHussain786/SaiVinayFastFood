import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, PlusCircle, ListOrdered, BarChart2, Settings } from 'lucide-react';
import HomePage from './pages/Home';
import NewOrder from './pages/NewOrder';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';
import { cleanupOldOrders } from './db';
import { useEffect } from 'react';

function Layout({ children }) {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/new', icon: PlusCircle, label: 'New' },
    { path: '/orders', icon: ListOrdered, label: 'Orders' },
    { path: '/reports', icon: BarChart2, label: 'Reports' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 pb-16 sm:pb-0 sm:flex-row">
      <main className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar relative w-full h-full max-w-3xl mx-auto bg-white shadow-xl">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around sm:hidden z-50">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path || (path === '/new' && location.pathname.startsWith('/new'));
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center py-2 px-3 w-1/5 ${isActive ? 'text-primary' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] mt-1 font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function App() {
  useEffect(() => {
    // Run cleanup on app load
    cleanupOldOrders().catch(console.error);
  }, []);

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/new" element={<NewOrder />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
