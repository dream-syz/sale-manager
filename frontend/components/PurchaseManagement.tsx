import React, { useState } from 'react';
import { PurchaseOrder, Product, PurchaseItem, Supplier } from '../types';
import { Plus, Search, Trash2, Truck, Check, X, PackagePlus, Eye, ClipboardList } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface PurchaseManagementProps {
  purchaseOrders: PurchaseOrder[];
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  suppliers: Supplier[];
}

const PurchaseManagement: React.FC<PurchaseManagementProps> = ({ 
  purchaseOrders, 
  setPurchaseOrders, 
  products, 
  setProducts,
  suppliers
}) => {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingPO, setViewingPO] = useState<PurchaseOrder | null>(null);
  const [supplierName, setSupplierName] = useState('');
  const [cart, setCart] = useState<PurchaseItem[]>([]);
  
  // Item Entry State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qty, setQty] = useState(1);
  const [unitCost, setUnitCost] = useState<number | ''>('');

  const handleAddItem = () => {
    if (!selectedProductId || !unitCost) return;
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    const newItem: PurchaseItem = {
      productId: product.id,
      productName: product.name,
      quantity: qty,
      unitCost: Number(unitCost),
      totalCost: qty * Number(unitCost)
    };

    setCart(prev => [...prev, newItem]);
    
    // Reset item inputs but keep supplier
    setSelectedProductId('');
    setQty(1);
    setUnitCost('');
  };

  const removeItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreatePurchase = () => {
    if (!supplierName || cart.length === 0) return alert(t('alert_required'));

    const totalAmount = cart.reduce((sum, item) => sum + item.totalCost, 0);

    const newPO: PurchaseOrder = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      supplierName,
      items: cart,
      totalAmount,
      status: 'received'
    };

    // Update Product Stock
    setProducts(prevProducts => prevProducts.map(p => {
      const cartItem = cart.find(item => item.productId === p.id);
      if (cartItem) {
        return { ...p, stock: p.stock + cartItem.quantity };
      }
      return p;
    }));

    setPurchaseOrders(prev => [newPO, ...prev]);
    setIsModalOpen(false);
    
    // Reset Form
    setCart([]);
    setSupplierName('');
  };

  const onProductSelect = (id: string) => {
    setSelectedProductId(id);
    const prod = products.find(p => p.id === id);
    if (prod) {
      setUnitCost(prod.costPrice); // Default to current cost price
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('purch_title')}</h1>
          <p className="text-slate-500">{t('purch_subtitle')}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> {t('purch_new')}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">{t('tbl_date')}</th>
                <th className="px-6 py-4">{t('tbl_supplier')}</th>
                <th className="px-6 py-4">{t('tbl_items')}</th>
                <th className="px-6 py-4 text-right">{t('tbl_total_cost')}</th>
                <th className="px-6 py-4 text-center">{t('tbl_status')}</th>
                <th className="px-6 py-4 text-right">{t('tbl_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {purchaseOrders.map(po => (
                <tr key={po.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">{new Date(po.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{po.supplierName}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      {po.items.slice(0, 2).map((item, idx) => (
                         <span key={idx} className="text-xs">
                           {item.productName} <span className="text-slate-400">x{item.quantity}</span>
                         </span>
                      ))}
                      {po.items.length > 2 && (
                        <span className="text-xs text-slate-400 italic">
                          +{po.items.length - 2} more...
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-slate-800">
                    ¥{po.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {t('status_received')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setViewingPO(po)} 
                      className="p-1.5 hover:bg-slate-200 rounded text-indigo-600 transition-colors"
                      title={t('btn_view')}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {purchaseOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    {t('prod_no_results')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Purchase Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Truck className="w-5 h-5 text-indigo-600" /> {t('modal_incoming')}
              </h2>
              <button onClick={() => setIsModalOpen(false)}><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Input */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('lbl_supplier')}</label>
                  <div className="flex gap-2">
                    <select 
                      className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                      value={supplierName}
                      onChange={e => setSupplierName(e.target.value)}
                    >
                      <option value="">{t('lbl_supplier')}...</option>
                      {suppliers.map(s => (
                        <option key={s.id} value={s.name}>{s.name} ({s.contactPerson})</option>
                      ))}
                    </select>
                  </div>
                  {suppliers.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1">
                      No suppliers found. Please add suppliers in the Supplier Management tab.
                    </p>
                  )}
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <PackagePlus className="w-4 h-4" /> {t('sec_add_items')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-500 mb-1">{t('lbl_select_prod')}</label>
                      <select 
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                        value={selectedProductId}
                        onChange={e => onProductSelect(e.target.value)}
                      >
                        <option value="">...</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Current Stock: {p.stock})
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
                       <label className="block text-xs font-medium text-slate-500 mb-1">{t('lbl_unit_cost')}</label>
                       <input 
                          type="number"
                          placeholder="0.00"
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          value={unitCost}
                          onChange={e => setUnitCost(Number(e.target.value))}
                        />
                    </div>
                  </div>
                  <button 
                    onClick={handleAddItem}
                    disabled={!selectedProductId || !unitCost}
                    className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t('btn_add_list')}
                  </button>
                </div>
              </div>

              {/* Right Column: Summary */}
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col h-full">
                <h3 className="font-semibold text-slate-800 mb-4">{t('sec_summary')}</h3>
                <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg shadow-sm">
                      <div>
                        <div className="font-medium text-sm text-slate-800">{item.productName}</div>
                        <div className="text-xs text-slate-500">{item.quantity} x ¥{item.unitCost.toFixed(2)}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">¥{item.totalCost.toFixed(2)}</span>
                        <button onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700">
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
                    <span>{t('tbl_total_cost')}</span>
                    <span>¥{cart.reduce((acc, item) => acc + item.totalCost, 0).toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={handleCreatePurchase}
                    disabled={cart.length === 0 || !supplierName}
                    className="w-full py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-lg disabled:opacity-50 disabled:shadow-none font-semibold flex items-center justify-center gap-2"
                  >
                    <Check className="w-5 h-5" /> {t('btn_receive')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewingPO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-indigo-600" /> {t('modal_po_details')}
              </h2>
              <button onClick={() => setViewingPO(null)}><X className="w-6 h-6 text-slate-400 hover:text-slate-600" /></button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('tbl_supplier')}</span>
                  <div className="text-lg font-medium text-slate-800 mt-1">{viewingPO.supplierName}</div>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('tbl_date')}</span>
                  <div className="text-lg font-medium text-slate-800 mt-1">{new Date(viewingPO.date).toLocaleString()}</div>
                </div>
              </div>

              <h3 className="font-semibold text-slate-800 mb-3">{t('tbl_items')}</h3>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                    <tr>
                      <th className="px-4 py-3">{t('tbl_product')}</th>
                      <th className="px-4 py-3 text-right">{t('lbl_qty')}</th>
                      <th className="px-4 py-3 text-right">{t('lbl_unit_cost')}</th>
                      <th className="px-4 py-3 text-right">{t('tbl_total_cost')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {viewingPO.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-3 font-medium text-slate-800">{item.productName}</td>
                        <td className="px-4 py-3 text-right text-slate-600">{item.quantity}</td>
                        <td className="px-4 py-3 text-right text-slate-600">¥{item.unitCost.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right font-medium text-slate-800">¥{item.totalCost.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                    <tr>
                      <td colSpan={3} className="px-4 py-3 text-right">Total</td>
                      <td className="px-4 py-3 text-right">¥{viewingPO.totalAmount.toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 bg-slate-50 rounded-b-xl flex justify-end">
              <button 
                onClick={() => setViewingPO(null)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
              >
                {t('btn_completed') || 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseManagement;