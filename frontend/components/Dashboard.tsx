import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend 
} from 'recharts';
import { Sparkles, DollarSign, ShoppingBag, TrendingUp, Loader2, AlertCircle } from 'lucide-react';
import { Order, Product, User } from '../types';
import { generateBusinessInsight } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  orders: Order[];
  products: Product[];
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ orders, products, currentUser }) => {
  const { t, language } = useLanguage();
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // KPIs
  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const totalProfit = orders.reduce((acc, o) => acc + (o.totalProfit || 0), 0);
  const totalOrders = orders.length;
  const lowStockCount = products.filter(p => p.stock < 10).length;

  // Chart Data Preparation
  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const chartData = last7Days.map(date => {
    const dayOrders = orders.filter(o => o.date.startsWith(date));
    return {
      date: date.slice(5), // MM-DD
      revenue: dayOrders.reduce((acc, o) => acc + o.totalAmount, 0),
      profit: dayOrders.reduce((acc, o) => acc + (o.totalProfit || 0), 0),
    };
  });

  const handleGenerateInsight = async () => {
    setLoading(true);
    const result = await generateBusinessInsight(orders, products, language);
    setInsight(result);
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('dash_title')}</h1>
          <p className="text-slate-500">{t('dash_subtitle')}</p>
        </div>
        <button
          onClick={handleGenerateInsight}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-70"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? t('ai_analyzing') : t('ai_btn')}
        </button>
      </div>

      {/* AI Insight Box */}
      {insight && (
        <div className="bg-white p-6 rounded-xl border border-indigo-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
          <h3 className="text-lg font-semibold text-indigo-900 mb-2 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            {t('ai_title')}
          </h3>
          <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-line leading-relaxed">
            {insight}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">{t('kpi_revenue')}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">¥{totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
        </div>

        {currentUser.role === 'admin' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-slate-500">{t('kpi_profit')}</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">¥{totalProfit.toLocaleString()}</h3>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
          </div>
        )}

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">{t('kpi_orders')}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{totalOrders}</h3>
            </div>
            <div className="p-2 bg-violet-100 rounded-lg text-violet-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">{t('kpi_low_stock')}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{lowStockCount}</h3>
            </div>
            <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">{t('chart_revenue')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(val) => `¥${val}`} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}} 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {currentUser.role === 'admin' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-6">{t('chart_profit')}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(val) => `¥${val}`} />
                  <Tooltip 
                     contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#94a3b8" strokeWidth={2} dot={false} name="Revenue" />
                  <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} activeDot={{r: 6}} name="Profit" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;