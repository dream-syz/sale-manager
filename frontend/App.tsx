
import React, { useState } from 'react';
import { 
  LayoutDashboard, Package, ShoppingCart, LogOut, Store, Truck, Languages, Building2
} from 'lucide-react';
import { User, Product, Order, ViewState, PurchaseOrder, Supplier } from './types';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import SalesManagement from './components/SalesManagement';
import PurchaseManagement from './components/PurchaseManagement';
import SupplierManagement from './components/SupplierManagement';
import { useLanguage } from './contexts/LanguageContext';

// Mock Data
const MOCK_USER_ADMIN: User = {
  id: 'u1', name: 'Alex Admin', role: 'admin', avatar: 'https://picsum.photos/seed/admin/200'
};
const MOCK_USER_STAFF: User = {
  id: 'u2', name: 'Sam Staff', role: 'staff', avatar: 'https://picsum.photos/seed/staff/200'
};

const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Premium Leather Bag', sku: 'ACC-001', category: 'Accessories', listingPrice: 150, costPrice: 80, stock: 25, images: ['https://picsum.photos/seed/bag/300'], description: 'High quality leather.' },
  { id: 'p2', name: 'Wireless Headphones', sku: 'LEC-045', category: 'Electronics', listingPrice: 299, costPrice: 180, stock: 12, images: ['https://picsum.photos/seed/headphones/300'], description: 'Noise cancelling.' },
  { id: 'p3', name: 'Ergonomic Chair', sku: 'FUR-012', category: 'Furniture', listingPrice: 450, costPrice: 250, stock: 5, images: ['https://picsum.photos/seed/chair/300'], description: 'Lumbar support.' },
];

const INITIAL_ORDERS: Order[] = [
  { 
    id: 'o1', date: new Date(Date.now() - 86400000 * 2).toISOString(), customerName: 'John Doe', 
    items: [{ productId: 'p1', productName: 'Premium Leather Bag', quantity: 1, unitPrice: 150, costPriceSnapshot: 80 }], 
    totalAmount: 150, totalProfit: 70, status: 'completed' 
  },
  { 
    id: 'o2', date: new Date(Date.now() - 86400000).toISOString(), customerName: 'Jane Smith', 
    items: [{ productId: 'p2', productName: 'Wireless Headphones', quantity: 2, unitPrice: 280, costPriceSnapshot: 180 }], 
    totalAmount: 560, totalProfit: 200, status: 'completed' 
  },
];

const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Tech Supplies Co.', contactPerson: 'Mike Ross', phone: '555-0123', email: 'mike@techsupplies.com', city: 'Shenzhen', address: '123 Tech Park' },
  { id: 's2', name: 'Global Leather Ltd.', contactPerson: 'Sarah Chen', phone: '555-0987', email: 'sarah@globalleather.com', city: 'Guangzhou', address: '456 Leather St' },
];

const INITIAL_PURCHASES: PurchaseOrder[] = [
  {
    id: 'po1', date: new Date(Date.now() - 86400000 * 5).toISOString(), supplierName: 'Tech Supplies Co.',
    items: [{ productId: 'p2', productName: 'Wireless Headphones', quantity: 10, unitCost: 180, totalCost: 1800 }],
    totalAmount: 1800, status: 'received'
  }
];

const App: React.FC = () => {
  const { t, language, setLanguage } = useLanguage();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_PURCHASES);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'zh' : 'en');
  };

  // Login Screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="absolute top-4 right-4">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-2 text-white bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg transition-colors"
          >
            <Languages className="w-4 h-4" />
            {language === 'en' ? '中文' : 'English'}
          </button>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Store className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{t('app_name')}</h1>
          <p className="text-slate-500 mb-8">{t('welcome')}</p>
          
          <div className="space-y-4">
            <button 
              onClick={() => setCurrentUser(MOCK_USER_ADMIN)}
              className="w-full p-4 border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                <img src={MOCK_USER_ADMIN.avatar} alt="" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-slate-800 group-hover:text-indigo-700">{t('admin_role')}</div>
                <div className="text-xs text-slate-500">{t('admin_desc')}</div>
              </div>
            </button>

            <button 
              onClick={() => setCurrentUser(MOCK_USER_STAFF)}
              className="w-full p-4 border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                <img src={MOCK_USER_STAFF.avatar} alt="" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-slate-800 group-hover:text-indigo-700">{t('staff_role')}</div>
                <div className="text-xs text-slate-500">{t('staff_desc')}</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Layout
  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-slate-900 text-slate-300 hidden lg:flex flex-col z-20">
        <div className="p-6 flex items-center gap-3 text-white border-b border-slate-800">
          <div className="bg-indigo-600 p-2 rounded-lg">
             <Store className="w-6 h-6" />
          </div>
          <span className="font-bold text-lg tracking-tight">Nexus</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'dashboard' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}
          >
            <LayoutDashboard className="w-5 h-5" /> {t('nav_dashboard')}
          </button>
          <button 
            onClick={() => setCurrentView('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'products' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}
          >
            <Package className="w-5 h-5" /> {t('nav_products')}
          </button>
          <button 
            onClick={() => setCurrentView('sales')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'sales' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}
          >
            <ShoppingCart className="w-5 h-5" /> {t('nav_sales')}
          </button>
          
          {/* Admin Only Links */}
          {currentUser.role === 'admin' && (
            <>
              <button 
                onClick={() => setCurrentView('purchases')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'purchases' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}
              >
                <Truck className="w-5 h-5" /> {t('nav_purchases')}
              </button>
              <button 
                onClick={() => setCurrentView('suppliers')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentView === 'suppliers' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}
              >
                <Building2 className="w-5 h-5" /> {t('nav_suppliers')}
              </button>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
             onClick={toggleLanguage}
             className="w-full flex items-center gap-2 px-4 py-2 mb-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
           >
             <Languages className="w-4 h-4" />
             {language === 'en' ? 'Switch to 中文' : 'Switch to English'}
           </button>

          <div className="flex items-center gap-3 mb-4 px-2 mt-4">
            <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden">
              <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-medium text-white truncate">{currentUser.name}</div>
              <div className="text-xs text-slate-500 capitalize">{currentUser.role}</div>
            </div>
          </div>
          <button 
            onClick={() => setCurrentUser(null)}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" /> {t('sign_out')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-10">
           <div className="flex items-center gap-2 font-bold"><Store className="w-5 h-5" /> Nexus</div>
           <div className="flex gap-4 items-center">
              <button onClick={toggleLanguage} className="p-1"><Languages className="w-5 h-5" /></button>
              <button onClick={() => setCurrentView('dashboard')}><LayoutDashboard className={`w-6 h-6 ${currentView === 'dashboard' ? 'text-indigo-400' : ''}`} /></button>
              <button onClick={() => setCurrentView('products')}><Package className={`w-6 h-6 ${currentView === 'products' ? 'text-indigo-400' : ''}`} /></button>
              <button onClick={() => setCurrentView('sales')}><ShoppingCart className={`w-6 h-6 ${currentView === 'sales' ? 'text-indigo-400' : ''}`} /></button>
              {currentUser.role === 'admin' && (
                <>
                  <button onClick={() => setCurrentView('purchases')}><Truck className={`w-6 h-6 ${currentView === 'purchases' ? 'text-indigo-400' : ''}`} /></button>
                  <button onClick={() => setCurrentView('suppliers')}><Building2 className={`w-6 h-6 ${currentView === 'suppliers' ? 'text-indigo-400' : ''}`} /></button>
                </>
              )}
              <button onClick={() => setCurrentUser(null)}><LogOut className="w-6 h-6" /></button>
           </div>
        </div>

        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {currentView === 'dashboard' && (
            <Dashboard orders={orders} products={products} currentUser={currentUser} />
          )}
          {currentView === 'products' && (
            <ProductManagement products={products} setProducts={setProducts} currentUser={currentUser} />
          )}
          {currentView === 'sales' && (
            <SalesManagement 
              orders={orders} setOrders={setOrders} 
              products={products} setProducts={setProducts}
              currentUser={currentUser} 
            />
          )}
          {currentView === 'purchases' && currentUser.role === 'admin' && (
            <PurchaseManagement 
              purchaseOrders={purchaseOrders} 
              setPurchaseOrders={setPurchaseOrders}
              products={products} 
              setProducts={setProducts}
              suppliers={suppliers}
            />
          )}
          {currentView === 'suppliers' && currentUser.role === 'admin' && (
            <SupplierManagement 
              suppliers={suppliers} 
              setSuppliers={setSuppliers}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;