import React, { useState } from 'react';
import { Order, Product, OrderItem, User } from '../types';
import { Plus, Search, Eye, Trash2, ShoppingCart, Check, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface SalesManagementProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>; // Needed to update stock
  currentUser: User;
}

const SalesManagement: React.FC<SalesManagementProps> = ({ orders, setOrders, products, setProducts, currentUser }) => {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // New Order State
  const [customerName, setCustomerName] = useState('');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qty, setQty] = useState(1);
  const [priceOverride, setPriceOverride] = useState<number | ''>('');

  const handleAddToCart = () => {
    if (!selectedProductId) return;
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    if (product.stock < qty) {
      alert(`Not enough stock. Available: ${product.stock}`);
      return;
    }

    const unitPrice = priceOverride !== '' ? Number(priceOverride) : product.listingPrice;

    const newItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      quantity: qty,
      unitPrice: unitPrice,
      costPriceSnapshot: product.costPrice
    };

    setCart(prev => [...prev, newItem]);
    setSelectedProductId('');
    setQty(1);
    setPriceOverride('');
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreateOrder = () => {
    if (!customerName || cart.length === 0) return alert(t('alert_required'));

    const totalAmount = cart.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const totalCost = cart.reduce((sum, item) => sum + (item.quantity * item.costPriceSnapshot), 0);

    const newOrder: Order = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      customerName,
      items: cart,
      totalAmount,
      totalProfit: totalAmount - totalCost,
      status: 'completed'
    };

    // Update Stock
    setProducts(prevProducts => prevProducts.map(p => {
      const cartItem = cart.find(item => item.productId === p.id);
      if (cartItem) {
        return { ...p, stock: p.stock - cartItem.quantity };
      }
      return p;
    }));

    setOrders(prev => [newOrder, ...prev]);
    setIsModalOpen(false);
    setCart([]);
    setCustomerName('');
  };

  const selectedProduct = products.find(p => p.id === selectedProductId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('sale_title')}</h1>
          <p className="text-slate-500">{t('sale_subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> {t('sale_new')}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">{t('tbl_date')}</th>
                <th className="px-6 py-4">{t('tbl_customer')}</th>
                <th className="px-6 py-4">{t('tbl_items')}</th>
                <th className="px-6 py-4 text-right">{t('tbl_total')}</th>
                <th className="px-6 py-4 text-center">{t('tbl_status')}</th>
                <th className="px-6 py-4 text-right">{t('tbl_profit')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">{new Date(order.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{order.customerName}</td>
                  <td className="px-6 py-4">
                    {order.items.length} items 
                    <span className="text-slate-400 text-xs ml-2">({order.items.map(i => i.productName).join(', ').substring(0, 20)}...)</span>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-slate-800">¥{order.totalAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {t('status_completed')}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-right font-medium ${currentUser.role === 'admin' ? 'text-emerald-600' : 'text-slate-300 blur-sm select-none'}`}>
                     ¥{order.totalProfit.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-indigo-600" /> {t('modal_new_sale')}
              </h2>
              <button onClick={() => setIsModalOpen(false)}><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Product Selection */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('lbl_customer_name')}</label>
                  <input 
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter customer name"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h3 className="font-semibold text-slate-700 mb-3">{t('sec_add_items')}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-500 mb-1">{t('lbl_select_prod')}</label>
                      <select 
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                        value={selectedProductId}
                        onChange={e => setSelectedProductId(e.target.value)}
                      >
                        <option value="">...</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                            {p.name} (Stock: {p.stock}) - ¥{p.listingPrice}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                       <label className="block text-xs font-medium text-slate-500 mb-1">{t('lbl_qty')}</label>
                       <input 
                          type="number" min="1"
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          value={qty}
                          onChange={e => setQty(Number(e.target.value))}
                        />
                    </div>
                    <div>
                       <label className="block text-xs font-medium text-slate-500 mb-1">{t('lbl_trans_price')}</label>
                       <input 
                          type="number"
                          placeholder={selectedProduct ? String(selectedProduct.listingPrice) : "0.00"}
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          value={priceOverride}
                          onChange={e => setPriceOverride(Number(e.target.value))}
                        />
                    </div>
                  </div>
                  <button 
                    onClick={handleAddToCart}
                    disabled={!selectedProductId}
                    className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t('btn_add_order')}
                  </button>
                </div>
              </div>

              {/* Right Column: Cart Summary */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col h-full">
                <h3 className="font-semibold text-slate-800 mb-4">{t('sec_summary')}</h3>
                <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                      <div>
                        <div className="font-medium text-sm text-slate-800">{item.productName}</div>
                        <div className="text-xs text-slate-500">{item.quantity} x ¥{item.unitPrice.toFixed(2)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">¥{(item.quantity * item.unitPrice).toFixed(2)}</span>
                        <button onClick={() => removeFromCart(idx)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {cart.length === 0 && (
                    <div className="text-center text-slate-400 text-sm py-10">{t('msg_cart_empty')}</div>
                  )}
                </div>

                <div className="border-t border-slate-200 pt-4 mt-auto">
                  <div className="flex justify-between items-center mb-4 text-lg font-bold text-slate-800">
                    <span>{t('tbl_total')}</span>
                    <span>¥{cart.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0).toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={handleCreateOrder}
                    disabled={cart.length === 0 || !customerName}
                    className="w-full py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-lg disabled:opacity-50 disabled:shadow-none font-semibold flex items-center justify-center gap-2"
                  >
                    <Check className="w-5 h-5" /> {t('btn_complete_order')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesManagement;