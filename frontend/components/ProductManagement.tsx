import React, { useState } from 'react';
import { Product, User } from '../types';
import { Plus, Search, Edit2, Trash2, X, Image as ImageIcon, Box } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ProductManagementProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  currentUser: User;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ products, setProducts, currentUser }) => {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Image Preview State
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Form State
  const initialFormState: Omit<Product, 'id'> = {
    name: '', sku: '', category: '', listingPrice: 0, costPrice: 0, stock: 0, images: [], description: ''
  };
  const [formData, setFormData] = useState<Omit<Product, 'id'>>(initialFormState);
  const [imageInput, setImageInput] = useState('');

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product });
    } else {
      setEditingProduct(null);
      setFormData(initialFormState);
    }
    setImageInput('');
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.sku) return alert(t('alert_required'));

    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...formData, id: p.id } : p));
    } else {
      const newProduct: Product = { ...formData, id: crypto.randomUUID() };
      setProducts(prev => [newProduct, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('confirm_delete'))) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const addImage = () => {
    if (imageInput) {
      setFormData({ ...formData, images: [...formData.images, imageInput] });
      setImageInput('');
    }
  };

  const removeImage = (index: number) => {
    setFormData({ ...formData, images: formData.images.filter((_, i) => i !== index) });
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('prod_title')}</h1>
          <p className="text-slate-500">{t('prod_subtitle')}</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> {t('prod_add')}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder={t('prod_search')} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">{t('tbl_product')}</th>
                <th className="px-6 py-4">{t('tbl_sku_cat')}</th>
                <th className="px-6 py-4 text-right">{t('tbl_stock')}</th>
                <th className="px-6 py-4 text-right">{t('tbl_price')}</th>
                {currentUser.role === 'admin' && (
                  <th className="px-6 py-4 text-right bg-slate-100">{t('tbl_cost')}</th>
                )}
                <th className="px-6 py-4 text-right">{t('tbl_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
                        onClick={() => product.images[0] && setPreviewImage(product.images[0])}
                      >
                        {product.images[0] ? (
                          <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Box className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <span className="font-medium text-slate-800">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span>{product.sku}</span>
                      <span className="text-xs text-slate-400">{product.category}</span>
                    </div>
                  </td>
                  <td className={`px-6 py-4 text-right font-medium ${product.stock < 10 ? 'text-red-600' : 'text-slate-600'}`}>
                    {product.stock}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-800">
                    ¥{product.listingPrice.toFixed(2)}
                  </td>
                  {currentUser.role === 'admin' && (
                    <td className="px-6 py-4 text-right text-slate-500 bg-slate-50/50">
                      ¥{product.costPrice.toFixed(2)}
                    </td>
                  )}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleOpenModal(product)} className="p-1.5 hover:bg-slate-200 rounded text-slate-600">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="p-1.5 hover:bg-red-100 rounded text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="p-8 text-center text-slate-500">{t('prod_no_results')}</div>
          )}
        </div>
      </div>

      {/* Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-800">
                {editingProduct ? t('modal_edit_prod') : t('modal_new_prod')}
              </h2>
              <button onClick={() => setIsModalOpen(false)}><X className="w-6 h-6 text-slate-400 hover:text-slate-600" /></button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('lbl_name')}</label>
                  <input 
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('lbl_sku')}</label>
                  <input 
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.sku}
                    onChange={e => setFormData({...formData, sku: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('lbl_list_price')}</label>
                  <input 
                    type="number"
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.listingPrice}
                    onChange={e => setFormData({...formData, listingPrice: Number(e.target.value)})}
                  />
                </div>
                {currentUser.role === 'admin' && (
                  <div className="bg-yellow-50 p-1 rounded">
                    <label className="block text-sm font-medium text-yellow-800 mb-1">{t('lbl_cost_price')}</label>
                    <input 
                      type="number"
                      className="w-full p-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 bg-white"
                      value={formData.costPrice}
                      onChange={e => setFormData({...formData, costPrice: Number(e.target.value)})}
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('tbl_stock')}</label>
                  <input 
                    type="number"
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('lbl_category')}</label>
                  <input 
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  />
                </div>
              </div>

              {/* Image Handling */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t('lbl_images')}</label>
                <div className="flex gap-2 mb-2">
                  <input 
                    className="flex-1 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="URL..."
                    value={imageInput}
                    onChange={e => setImageInput(e.target.value)}
                  />
                  <button 
                    onClick={addImage}
                    className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-200"
                  >
                    {t('btn_add_img')}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative w-20 h-20 group">
                      <img 
                        src={img} 
                        alt="" 
                        className="w-full h-full object-cover rounded-lg border border-slate-200 cursor-zoom-in" 
                        onClick={() => setPreviewImage(img)}
                      />
                      <button 
                        onClick={() => removeImage(idx)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {formData.images.length === 0 && (
                    <div className="w-full py-4 text-center border-2 border-dashed border-slate-300 rounded-lg text-slate-400">
                      <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 flex justify-end gap-3 bg-slate-50 rounded-b-xl">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg"
              >
                {t('btn_cancel')}
              </button>
              <button 
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
              >
                {t('btn_save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal (Lightbox) */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <button 
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-8 h-8" />
          </button>
          <img 
            src={previewImage} 
            alt="Preview" 
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}
    </div>
  );
};

export default ProductManagement;