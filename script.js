import { GoogleGenAI } from "@google/genai";

// --- Global Destructuring ---
const { useState, useEffect, useMemo, useRef } = React;
const { createRoot } = ReactDOM;
const { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Cell, PieChart, Pie, Legend 
} = Recharts;
const { 
  LayoutDashboard, ShoppingBag, PieChart: PieChartIcon, Package, Sparkles, Menu, Footprints, Tag, PenTool, Palette,
  TrendingUp, TrendingDown, DollarSign, AlertTriangle, Calendar, Filter, Plus, Search, CheckCircle, Truck, XCircle, 
  Clock, ArrowUpCircle, ArrowDownCircle, Wallet, Eye, EyeOff, Calculator, Percent, Target, Edit2, Trash2, 
  ChevronDown, ChevronUp, PackagePlus, CheckSquare, Square, Send, Bot, User, Wand2, Download, Eraser, Layers, 
  Upload, Copy, Move, RotateCw, Scaling, Droplet, RefreshCw, LayoutTemplate, Type, Gem, Hash, Image: ImageIcon 
} = LucideReact;

// Note: ReactMarkdown is loaded globally if using the UMD build, or we mock it if simple text is fine.
const ReactMarkdown = window.reactMarkdown || (({ children }) => <div className="whitespace-pre-wrap">{children}</div>);

// --- Constants & Types Helpers ---

const Tab = {
  DASHBOARD: 'Painel Geral',
  MODELS: 'Modelos',
  INVENTORY: 'Materiais',
  AI_ASSISTANT: 'Consultora IA',
  LOGO_CREATOR: 'Criador de Logo',
  DESIGN_STUDIO: 'Estúdio de Design',
};

// --- Services ---

const STORAGE_KEYS = {
  SALES: 'shoe_app_sales',
  EXPENSES: 'shoe_app_expenses',
  MATERIALS: 'shoe_app_materials',
  MODELS: 'shoe_app_models',
  LOGOS: 'shoe_app_logos',
};

const MOCK_SALES = [
  { id: '1', customerName: 'Boutique Elegância', modelName: 'Scarpin Clássico Preto', quantity: 10, totalPrice: 1500, date: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'Entregue' },
  { id: '2', customerName: 'Claudia Calçados', modelName: 'Sandália Verão Rosa', quantity: 25, totalPrice: 2250, date: new Date(Date.now() - 86400000 * 5).toISOString(), status: 'Em Produção' },
  { id: '3', customerName: 'Venda Direta - Joana', modelName: 'Bota Cano Curto', quantity: 1, totalPrice: 180, date: new Date().toISOString(), status: 'Pendente' },
];

const MOCK_EXPENSES = [
  { id: '1', description: 'Compra de Couro Bovino', category: 'Material', amount: 800, date: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: '2', description: 'Cola de Sapateiro (Lata)', category: 'Material', amount: 120, date: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '3', description: 'Anúncio Instagram', category: 'Marketing', amount: 150, date: new Date().toISOString() },
];

const MOCK_MATERIALS = [
  { id: '1', name: 'Couro Preto Liso', quantity: 15.5, unit: 'm²', minStock: 5, costPerUnit: 80 },
  { id: '2', name: 'Solado Borracha 35-39', quantity: 40, unit: 'pares', minStock: 20, costPerUnit: 15 },
  { id: '3', name: 'Fivela Dourada Pequena', quantity: 8, unit: 'unidades', minStock: 50, costPerUnit: 2.5 }, 
  { id: '4', name: 'Palmilha Conforto', quantity: 100, unit: 'pares', minStock: 30, costPerUnit: 5.0 },
];

const MOCK_MODELS = [
  {
    id: '1',
    name: 'Scarpin Clássico Preto',
    description: 'Scarpin salto 10cm, bico fino, ideal para eventos formais.',
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=400',
    suggestedPrice: 150.00,
    totalCost: 32.50,
    composition: [
      { materialId: '1', quantityUsed: 0.2 }, 
      { materialId: '2', quantityUsed: 1 },
      { materialId: '4', quantityUsed: 1 },
    ]
  }
];

const StorageService = {
  getSales: () => {
    const data = localStorage.getItem(STORAGE_KEYS.SALES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(MOCK_SALES));
      return MOCK_SALES;
    }
    return JSON.parse(data);
  },
  saveSales: (sales) => localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales)),

  getExpenses: () => {
    const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(MOCK_EXPENSES));
      return MOCK_EXPENSES;
    }
    return JSON.parse(data);
  },
  saveExpenses: (expenses) => localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses)),

  getMaterials: () => {
    const data = localStorage.getItem(STORAGE_KEYS.MATERIALS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(MOCK_MATERIALS));
      return MOCK_MATERIALS;
    }
    return JSON.parse(data);
  },
  saveMaterials: (materials) => localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(materials)),

  getModels: () => {
    const data = localStorage.getItem(STORAGE_KEYS.MODELS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.MODELS, JSON.stringify(MOCK_MODELS));
      return MOCK_MODELS;
    }
    return JSON.parse(data);
  },
  saveModels: (models) => localStorage.setItem(STORAGE_KEYS.MODELS, JSON.stringify(models)),

  getLogos: () => {
    const data = localStorage.getItem(STORAGE_KEYS.LOGOS);
    if (!data) return [];
    return JSON.parse(data);
  },
  saveLogos: (logos) => localStorage.setItem(STORAGE_KEYS.LOGOS, JSON.stringify(logos)),
};

const GeminiService = {
  getClient: () => {
    // In a browser export, we check localStorage for the key or prompt
    let apiKey = localStorage.getItem('GEMINI_API_KEY');
    if (!apiKey) {
       apiKey = prompt("Para usar recursos de IA, por favor insira sua API Key do Google Gemini:");
       if (apiKey) localStorage.setItem('GEMINI_API_KEY', apiKey);
    }
    if (!apiKey) {
      console.warn("API Key is missing for Gemini Service");
      return null;
    }
    return new GoogleGenAI({ apiKey });
  },

  analyzeBusiness: async (sales, expenses, materials, userQuery) => {
    const ai = GeminiService.getClient();
    if (!ai) return "Erro: Chave de API não configurada. Por favor, recarregue e insira a chave.";

    const contextData = {
      summary: "Dados atuais da fábrica de calçados femininos",
      sales_recent: sales.slice(0, 20),
      expenses_recent: expenses.slice(0, 20),
      low_stock_materials: materials.filter(m => m.quantity <= m.minStock),
      total_materials_count: materials.length
    };

    const prompt = `
      Você é uma consultora de negócios especializada em gestão de fábricas de calçados.
      Aqui estão os dados atuais da empresa em formato JSON:
      ${JSON.stringify(contextData, null, 2)}

      O usuário perguntou: "${userQuery}"

      Analise os dados e forneça uma resposta útil, estratégica e encorajadora em Português.
      Se houver materiais com estoque baixo, alerte o usuário.
      Se as vendas estiverem boas, parabenize.
      Mantenha a resposta concisa (máximo 3 parágrafos) e profissional.
      Use formatação Markdown simples.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { temperature: 0.7 }
      });
      return response.text || "Não foi possível gerar uma análise no momento.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Desculpe, ocorreu um erro ao consultar a inteligência artificial.";
    }
  },

  editImage: async (imageBase64, promptText) => {
    const ai = GeminiService.getClient();
    if (!ai) return null;

    const match = imageBase64.match(/^data:(.+);base64,(.+)$/);
    const mimeType = match ? match[1] : 'image/jpeg';
    const base64Data = match ? match[2] : imageBase64.replace(/^data:image\/\w+;base64,/, "");

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { mimeType: mimeType, data: base64Data } },
            {
              text: `Você é um editor de fotos profissional de calçados. 
              Sua tarefa é editar a imagem fornecida seguindo estritamente estas instruções: "${promptText}".
              
              IMPORTANTE:
              1. Mantenha a geometria, a posição e a iluminação original do sapato o máximo possível.
              2. Se o pedido for mudar a cor ou material, altere APENAS a cor/material, mantendo o fundo e sombras.
              3. Se o pedido for remover o fundo, deixe o fundo branco puro.
              4. A saída deve ser uma imagem de alta qualidade.`
            }
          ]
        }
      });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
      return null;
    } catch (error) {
      console.error("Gemini Image Edit Error:", error);
      return null;
    }
  },

  generateLogo: async (brandName, slogan, style) => {
    const ai = GeminiService.getClient();
    if (!ai) return null;

    const fullPrompt = `
      Create a high-quality vector graphic logo for a women's footwear brand.
      Brand Name: "${brandName}"
      ${slogan ? `Slogan: "${slogan}"` : ''}
      Style: ${style}.
      Requirements: 1. Single central image. 2. Solid WHITE background. 3. Professional typography. 4. Vector art style.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: fullPrompt }] }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
      return null;
    } catch (error) {
      console.error("Gemini Logo Gen Error:", error);
      return null;
    }
  }
};

// --- Components ---

function Dashboard({ sales, expenses, materials, models, onAddSale, onUpdateStatus, onAddExpense }) {
  const [filterType, setFilterType] = useState('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [transactionFilter, setTransactionFilter] = useState('ALL');
  const [hideStockPurchases, setHideStockPurchases] = useState(false);
  const [activeForm, setActiveForm] = useState('NONE');
  
  const [customerName, setCustomerName] = useState('');
  const [modelName, setModelName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Outros');
  const [expenseAmount, setExpenseAmount] = useState(0);
  const [listSearch, setListSearch] = useState('');

  const getDateRange = () => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    switch (filterType) {
        case 'today':
            start.setHours(0,0,0,0);
            end.setHours(23,59,59,999);
            break;
        case 'yesterday':
            start.setDate(now.getDate() - 1);
            start.setHours(0,0,0,0);
            end.setDate(now.getDate() - 1);
            end.setHours(23,59,59,999);
            break;
        case 'last7':
            start.setDate(now.getDate() - 7);
            start.setHours(0,0,0,0);
            break;
        case 'month':
            start.setDate(1);
            start.setHours(0,0,0,0);
            break;
        case 'lastMonth':
            start.setMonth(now.getMonth() - 1);
            start.setDate(1);
            start.setHours(0,0,0,0);
            end.setDate(0);
            end.setHours(23,59,59,999);
            break;
        case 'custom':
            if (customStart) {
                const s = new Date(customStart);
                s.setHours(0,0,0,0);
                start.setTime(s.getTime());
            }
            if (customEnd) {
                const e = new Date(customEnd);
                e.setHours(23,59,59,999);
                end.setTime(e.getTime());
            }
            break;
    }
    return { start, end };
  };

  const { start: dateStart, end: dateEnd } = getDateRange();

  const isWithinRange = (dateStr) => {
    const d = new Date(dateStr);
    return d >= dateStart && d <= dateEnd;
  };

  const filteredSales = useMemo(() => sales.filter(s => isWithinRange(s.date)), [sales, filterType, customStart, customEnd]);
  
  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
        const inTime = isWithinRange(e.date);
        const notStock = hideStockPurchases ? e.category !== 'Material' : true;
        return inTime && notStock;
    });
  }, [expenses, filterType, customStart, customEnd, hideStockPurchases]);
  
  const transactions = useMemo(() => {
    const sList = filteredSales.map(s => ({
        id: s.id, date: s.date, type: 'SALE', desc: s.customerName, detail: s.modelName, amount: s.totalPrice, status: s.status, raw: s
    }));
    const eList = filteredExpenses.map(e => ({
        id: e.id, date: e.date, type: 'EXPENSE', desc: e.description, detail: e.category, amount: e.amount, status: 'Concluído', raw: e
    }));
    return [...sList, ...eList].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredSales, filteredExpenses]);

  const displayTransactions = useMemo(() => 
    transactions.filter(t => {
        const matchesSearch = t.desc.toLowerCase().includes(listSearch.toLowerCase()) || t.detail.toLowerCase().includes(listSearch.toLowerCase());
        const matchesType = transactionFilter === 'ALL' || t.type === transactionFilter;
        return matchesSearch && matchesType;
    }), [transactions, listSearch, transactionFilter]);

  const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.totalPrice, 0);
  const totalExpenses = filteredExpenses.reduce((acc, exp) => acc + exp.amount, 0);
  const netProfit = totalRevenue - totalExpenses;
  
  const theoreticalCostOfGoodsSold = filteredSales.reduce((acc, sale) => {
      const model = models.find(m => m.name === sale.modelName);
      const unitCost = model ? model.totalCost : 0;
      return acc + (unitCost * sale.quantity);
  }, 0);

  const grossMargin = totalRevenue - theoreticalCostOfGoodsSold;
  const grossMarginPercent = totalRevenue > 0 ? (grossMargin / totalRevenue) * 100 : 0;
  const lowStockCount = materials.filter(m => m.quantity <= m.minStock).length;

  const dailyData = useMemo(() => {
    const map = new Map();
    filteredSales.forEach(s => {
        const day = new Date(s.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        if (!map.has(day)) map.set(day, { name: day, receita: 0, despesas: 0 });
        map.get(day).receita += s.totalPrice;
    });
    filteredExpenses.forEach(e => {
        const day = new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        if (!map.has(day)) map.set(day, { name: day, receita: 0, despesas: 0 });
        map.get(day).despesas += e.amount;
    });
    return Array.from(map.values()).sort((a,b) => {
       const [d1, m1] = a.name.split('/').map(Number);
       const [d2, m2] = b.name.split('/').map(Number);
       return (m1 * 31 + d1) - (m2 * 31 + d2);
    });
  }, [filteredSales, filteredExpenses]);

  const modelMargins = useMemo(() => {
    return models.map(m => {
        const margin = m.suggestedPrice - m.totalCost;
        const marginPercent = m.suggestedPrice > 0 ? (margin / m.suggestedPrice) * 100 : 0;
        return { name: m.name, margin, marginPercent, price: m.suggestedPrice, cost: m.totalCost };
    }).sort((a,b) => b.marginPercent - a.marginPercent).slice(0, 6);
  }, [models]);

  const handleModelChange = (selectedName) => {
    setModelName(selectedName);
    const model = models.find(m => m.name === selectedName);
    if (model) setTotalPrice(model.suggestedPrice * quantity);
  };
  const handleQuantityChange = (newQty) => {
    setQuantity(newQty);
    const model = models.find(m => m.name === modelName);
    if (model) setTotalPrice(model.suggestedPrice * newQty);
  };
  const handleSaleSubmit = (e) => {
    e.preventDefault();
    onAddSale({ customerName, modelName, quantity, totalPrice, date: new Date().toISOString(), status: 'Pendente' });
    setActiveForm('NONE');
    setCustomerName(''); setModelName(''); setQuantity(1); setTotalPrice(0);
  };
  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    onAddExpense({ description: expenseDesc, category: expenseCategory, amount: expenseAmount, date: new Date().toISOString() });
    setActiveForm('NONE');
    setExpenseDesc(''); setExpenseAmount(0); setExpenseCategory('Outros');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
         <div className="flex flex-col md:flex-row gap-3 w-full xl:w-auto">
             <div className="flex items-center gap-2 px-2 shrink-0">
                <Filter size={20} className="text-gray-400" />
                <span className="text-sm font-semibold text-gray-600">Filtros:</span>
             </div>
             <div className="flex gap-2 p-1 overflow-x-auto w-full no-scrollbar">
                {[{ id: 'today', label: 'Hoje' }, { id: 'yesterday', label: 'Ontem' }, { id: 'last7', label: '7 Dias' }, { id: 'month', label: 'Mês Atual' }, { id: 'custom', label: 'Personalizado' }].map(f => (
                    <button key={f.id} onClick={() => setFilterType(f.id)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${filterType === f.id ? 'bg-slate-800 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {f.label}
                    </button>
                ))}
             </div>
         </div>
         <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto justify-between xl:justify-end">
             {filterType === 'custom' && (
                <div className="flex items-center gap-2 text-sm animate-in fade-in bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
                    <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="bg-transparent outline-none text-gray-600"/>
                    <span className="text-gray-400">até</span>
                    <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="bg-transparent outline-none text-gray-600"/>
                </div>
             )}
             <button onClick={() => setHideStockPurchases(!hideStockPurchases)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${hideStockPurchases ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-white text-gray-400 border-gray-200 hover:border-gray-300'}`}>
                {hideStockPurchases ? <EyeOff size={14}/> : <Eye size={14}/>}
                {hideStockPurchases ? 'Ignorando Compras de Estoque' : 'Mostrar Compras de Estoque'}
             </button>
         </div>
      </div>
      {lowStockCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg flex items-center gap-3 text-sm animate-pulse">
            <AlertTriangle size={18} />
            <span className="font-medium">Atenção:</span> Existem {lowStockCount} materiais com estoque abaixo do mínimo. Verifique a aba Materiais.
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
          <div className="relative z-10">
             <p className="text-xs font-bold text-emerald-100 uppercase tracking-wider flex items-center gap-1">Receita Total</p>
             <p className="text-2xl font-bold">R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
             <p className="text-[10px] text-emerald-100 mt-2 opacity-80">Vendas registradas no período</p>
          </div>
          <div className="absolute -bottom-4 -right-4 text-emerald-800/20 transform group-hover:scale-110 transition-transform"><TrendingUp size={80} /></div>
        </div>
        <div className="bg-gradient-to-br from-rose-500 to-rose-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
          <div className="relative z-10">
             <p className="text-xs font-bold text-rose-100 uppercase tracking-wider flex items-center gap-1">Saídas Totais</p>
             <p className="text-2xl font-bold">R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
             <p className="text-[10px] text-rose-100 mt-2 opacity-80">{hideStockPurchases ? '(Excluindo compras de estoque)' : 'Custos fixos, variáveis e compras'}</p>
          </div>
          <div className="absolute -bottom-4 -right-4 text-rose-800/20 transform group-hover:scale-110 transition-transform"><ArrowDownCircle size={80} /></div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
           <div className="relative z-10">
             <p className="text-xs font-bold text-blue-100 uppercase tracking-wider flex items-center gap-1">Lucro Líquido (Caixa)</p>
             <p className="text-2xl font-bold">R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
             <div className="flex items-center gap-2 mt-2">
                {netProfit >= 0 ? <span className="text-xs bg-blue-400/30 px-2 py-0.5 rounded text-blue-50 border border-blue-300/30 flex items-center gap-1"><TrendingUp size={10} /> Saldo Positivo</span> : <span className="text-xs bg-red-400/30 px-2 py-0.5 rounded text-red-50 border border-red-300/30 flex items-center gap-1"><AlertTriangle size={10} /> Saldo Negativo</span>}
             </div>
          </div>
          <div className="absolute -bottom-4 -right-4 text-blue-900/20 transform group-hover:scale-110 transition-transform"><Wallet size={80} /></div>
        </div>
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-5 rounded-xl shadow-lg text-white relative overflow-hidden group">
           <div className="relative z-10">
              <p className="text-xs font-bold text-indigo-200 uppercase tracking-wider flex items-center gap-1">Margem de Contribuição</p>
              <p className="text-2xl font-bold">R$ {grossMargin.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              <div className="flex items-center gap-2 mt-2"><span className="text-xs bg-indigo-400/30 px-2 py-0.5 rounded text-indigo-100 border border-indigo-300/30 flex items-center gap-1"><Percent size={10} /> {grossMarginPercent.toFixed(0)}% de margem</span></div>
           </div>
           <div className="absolute -bottom-4 -right-4 text-indigo-900/20 transform group-hover:scale-110 transition-transform"><Calculator size={80} /></div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Fluxo Financeiro Diário</h3>
                {hideStockPurchases && <span className="text-xs text-purple-600 font-medium bg-purple-50 px-2 py-1 rounded">Sem Estoque</span>}
              </div>
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={dailyData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorDespesas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 12}} />
                  <YAxis stroke="#94a3b8" tick={{fontSize: 12}} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <Tooltip formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`} />
                  <Area type="monotone" dataKey="receita" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorReceita)" name="Receita" />
                  <Area type="monotone" dataKey="despesas" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorDespesas)" name="Despesas" />
                </AreaChart>
              </ResponsiveContainer>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col">
              <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2"><Target size={20} className="text-blue-600"/> Rentabilidade por Modelo</h3>
              <p className="text-xs text-gray-500 mb-4">Top modelos com melhor margem de lucro (Preço - Custo)</p>
              <div className="flex-1 min-h-0">
                  {models.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={modelMargins} layout="vertical" margin={{top: 5, right: 30, left: 10, bottom: 5}}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 11, fill: '#64748b'}} interval={0} />
                        <Tooltip cursor={{fill: '#f8fafc'}} content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const data = payload[0].payload;
                                    return (
                                    <div className="bg-white p-3 shadow-xl rounded-lg border border-gray-100">
                                        <p className="font-bold text-sm mb-1">{data.name}</p>
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                            <span className="text-gray-500">Venda:</span><span className="font-medium">R$ {data.price.toFixed(2)}</span>
                                            <span className="text-gray-500">Custo:</span><span className="font-medium text-red-500">R$ {data.cost.toFixed(2)}</span>
                                            <span className="text-gray-800 font-bold pt-1">Margem:</span><span className={`font-bold pt-1 ${data.marginPercent > 40 ? 'text-emerald-600' : 'text-blue-600'}`}>{data.marginPercent.toFixed(1)}%</span>
                                        </div>
                                    </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar dataKey="marginPercent" radius={[0, 4, 4, 0]} barSize={20}>
                            {modelMargins.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.marginPercent > 50 ? '#10b981' : entry.marginPercent > 30 ? '#3b82f6' : '#f59e0b'} />
                            ))}
                        </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                  ) : <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm"><p>Nenhum modelo cadastrado.</p></div>}
              </div>
          </div>
      </div>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">Movimentações</h2>
            <div className="flex gap-2 w-full sm:w-auto">
                <button onClick={() => setActiveForm(activeForm === 'SALE' ? 'NONE' : 'SALE')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors text-sm font-medium ${activeForm === 'SALE' ? 'bg-emerald-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}>
                    <Plus size={16} /> Registrar Venda
                </button>
                <button onClick={() => setActiveForm(activeForm === 'EXPENSE' ? 'NONE' : 'EXPENSE')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors text-sm font-medium ${activeForm === 'EXPENSE' ? 'bg-rose-700 text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'}`}>
                    <ArrowDownCircle size={16} /> Registrar Despesa
                </button>
            </div>
        </div>
        {activeForm === 'SALE' && (
            <div className="bg-emerald-50 p-6 rounded-xl shadow-inner border border-emerald-100 animate-in fade-in slide-in-from-top-4">
            <h3 className="text-lg font-bold mb-4 text-emerald-800 flex items-center gap-2"><ArrowUpCircle size={20}/> Nova Venda</h3>
            <form onSubmit={handleSaleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-emerald-700 mb-1">Cliente</label><input required type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Nome do cliente" /></div>
                <div><label className="block text-sm font-medium text-emerald-700 mb-1">Modelo</label>
                  {models.length > 0 ? (
                      <select required value={modelName} onChange={e => handleModelChange(e.target.value)} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                          <option value="">Selecione um modelo...</option>
                          {models.map(m => <option key={m.id} value={m.name}>{m.name} (Sugerido: R$ {m.suggestedPrice})</option>)}
                      </select>
                  ) : <input required type="text" value={modelName} onChange={e => handleModelChange(e.target.value)} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Ex: Scarpin" />}
                </div>
                <div><label className="block text-sm font-medium text-emerald-700 mb-1">Qtd (Pares)</label><input required type="number" min="1" value={quantity} onChange={e => handleQuantityChange(Number(e.target.value))} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-emerald-700 mb-1">Valor Total (R$)</label><input required type="number" min="0" step="0.01" value={totalPrice} onChange={e => setTotalPrice(Number(e.target.value))} className="w-full p-2 border border-emerald-200 rounded-md focus:ring-2 focus:ring-emerald-500 outline-none" /></div>
                <div className="md:col-span-2 flex justify-end gap-3 mt-2"><button type="button" onClick={() => setActiveForm('NONE')} className="px-4 py-2 text-gray-600 hover:bg-emerald-100 rounded-lg">Cancelar</button><button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium">Salvar Venda</button></div>
            </form>
            </div>
        )}
        {activeForm === 'EXPENSE' && (
            <div className="bg-rose-50 p-6 rounded-xl shadow-inner border border-rose-100 animate-in fade-in slide-in-from-top-4">
            <h3 className="text-lg font-bold mb-4 text-rose-800 flex items-center gap-2"><ArrowDownCircle size={20}/> Nova Despesa</h3>
            <form onSubmit={handleExpenseSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-rose-700 mb-1">Descrição</label><input required type="text" value={expenseDesc} onChange={e => setExpenseDesc(e.target.value)} className="w-full p-2 border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none" placeholder="Ex: Conta de Luz..." /></div>
                <div><label className="block text-sm font-medium text-rose-700 mb-1">Categoria</label><select value={expenseCategory} onChange={e => setExpenseCategory(e.target.value)} className="w-full p-2 border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none bg-white"><option value="Material">Material (Estoque)</option><option value="Marketing">Marketing</option><option value="Mão de Obra">Mão de Obra</option><option value="Outros">Outros</option></select></div>
                <div className="md:col-span-2"><label className="block text-sm font-medium text-rose-700 mb-1">Valor Total (R$)</label><input required type="number" min="0" step="0.01" value={expenseAmount} onChange={e => setExpenseAmount(Number(e.target.value))} className="w-full p-2 border border-rose-200 rounded-md focus:ring-2 focus:ring-rose-500 outline-none font-bold text-rose-800" /></div>
                <div className="md:col-span-2 flex justify-end gap-3 mt-2"><button type="button" onClick={() => setActiveForm('NONE')} className="px-4 py-2 text-gray-600 hover:bg-rose-100 rounded-lg">Cancelar</button><button type="submit" className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 font-medium">Lançar Despesa</button></div>
            </form>
            </div>
        )}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-3 border-b border-gray-100 flex flex-col sm:flex-row items-center gap-3">
                <div className="flex bg-gray-100 rounded-lg p-1">
                    <button onClick={() => setTransactionFilter('ALL')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${transactionFilter === 'ALL' ? 'bg-white shadow text-slate-800' : 'text-gray-500'}`}>Tudo</button>
                    <button onClick={() => setTransactionFilter('SALE')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${transactionFilter === 'SALE' ? 'bg-emerald-500 shadow text-white' : 'text-gray-500'}`}>Entradas</button>
                    <button onClick={() => setTransactionFilter('EXPENSE')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${transactionFilter === 'EXPENSE' ? 'bg-rose-500 shadow text-white' : 'text-gray-500'}`}>Saídas</button>
                </div>
                <div className="relative flex-1 w-full"><Search size={16} className="absolute left-2.5 top-2.5 text-gray-400" /><input type="text" placeholder="Buscar transações..." value={listSearch} onChange={(e) => setListSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg outline-none text-sm focus:border-slate-400"/></div>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100"><tr><th className="p-4">Data</th><th className="p-4 text-center">Tipo</th><th className="p-4">Descrição</th><th className="p-4">Detalhe</th><th className="p-4 text-right">Valor</th><th className="p-4 text-center">Status</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                {displayTransactions.map((t, idx) => (
                    <tr key={`${t.type}-${t.id}-${idx}`} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 whitespace-nowrap text-gray-500">{new Date(t.date).toLocaleDateString('pt-BR')}</td>
                    <td className="p-4 text-center"><span className={`inline-flex p-1.5 rounded-full ${t.type === 'SALE' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>{t.type === 'SALE' ? <ArrowUpCircle size={16} /> : <ArrowDownCircle size={16} />}</span></td>
                    <td className="p-4 font-medium text-gray-900">{t.desc}</td>
                    <td className="p-4"><span className="text-xs bg-gray-100 px-2 py-1 rounded-full text-gray-600 border border-gray-200">{t.detail}</span></td>
                    <td className={`p-4 text-right font-bold whitespace-nowrap ${t.type === 'SALE' ? 'text-emerald-600' : 'text-rose-600'}`}>{t.type === 'SALE' ? '+ ' : '- '}R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    <td className="p-4 text-center">{t.type === 'SALE' ? <select value={t.status} onChange={(e) => onUpdateStatus(t.id, e.target.value)} className={`text-[10px] uppercase font-bold border-none bg-transparent outline-none cursor-pointer ${t.status === 'Entregue' ? 'text-emerald-600' : t.status === 'Em Produção' ? 'text-blue-600' : t.status === 'Cancelado' ? 'text-red-600' : 'text-amber-600'}`}><option value="Pendente">Pendente</option><option value="Em Produção">Produção</option><option value="Entregue">Entregue</option><option value="Cancelado">Cancelado</option></select> : <span className="text-[10px] uppercase font-bold text-gray-400">Concluído</span>}</td>
                    </tr>
                ))}
                {displayTransactions.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">Nenhuma movimentação encontrada neste período.</td></tr>}
                </tbody>
            </table>
            </div>
        </div>
      </div>
    </div>
  );
}

function Inventory({ materials, onUpdateMaterial, onAddMaterial, onDeleteMaterial }) {
  const [isEditing, setIsEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isAdding, setIsAdding] = useState(false);
  const [newMaterial, setNewMaterial] = useState({ name: '', quantity: 0, unit: 'm', minStock: 5, costPerUnit: 0 });
  const [searchTerm, setSearchTerm] = useState('');

  const handleEdit = (material) => {
    if (isEditing === material.id) {
        setIsEditing(null);
    } else {
        setIsEditing(material.id);
        setEditForm({ ...material });
    }
  };
  const saveEdit = () => {
    if (isEditing && editForm.id) {
      onUpdateMaterial(editForm);
      setIsEditing(null);
    }
  };
  const handleAdd = () => {
    if (newMaterial.name) {
      onAddMaterial(newMaterial);
      setIsAdding(false);
      setNewMaterial({ name: '', quantity: 0, unit: 'm', minStock: 5, costPerUnit: 0 });
    }
  };

  const filteredMaterials = materials.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalStockValue = materials.reduce((acc, m) => acc + (m.quantity * m.costPerUnit), 0);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-5 text-white shadow-lg flex justify-between items-center">
         <div>
            <p className="text-blue-100 text-xs font-bold uppercase tracking-wide">Valor Total em Estoque</p>
            <h3 className="text-2xl font-bold flex items-center gap-2"><DollarSign size={24} className="opacity-80"/>R$ {totalStockValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
         </div>
         <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm"><Package size={24} className="text-white"/></div>
      </div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800">Materiais</h2>
        <div className="flex gap-2 w-full sm:w-auto">
             <div className="relative flex-1 sm:flex-none">
                <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                <input type="text" placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9 pr-4 py-2 w-full sm:w-48 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"/>
            </div>
            <button onClick={() => setIsAdding(true)} className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded-lg flex items-center gap-1 shadow-sm text-sm font-medium whitespace-nowrap"><Plus size={16} /> <span className="hidden sm:inline">Novo Material</span><span className="sm:hidden">Novo</span></button>
        </div>
      </div>
      {isAdding && (
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 animate-in fade-in slide-in-from-top-2">
           <div className="flex justify-between items-center mb-3"><h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Novo Item</h3><button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600">✕</button></div>
           <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <div className="col-span-2 md:col-span-2"><label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Nome</label><input type="text" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" placeholder="Ex: Couro" value={newMaterial.name} onChange={e => setNewMaterial({...newMaterial, name: e.target.value})} /></div>
              <div><label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Qtd</label><input type="number" step="0.01" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" value={newMaterial.quantity} onChange={e => setNewMaterial({...newMaterial, quantity: Number(e.target.value)})} /></div>
              <div><label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Unidade</label><select className="w-full border border-gray-300 p-2 rounded text-sm bg-white focus:ring-1 focus:ring-primary-500 outline-none" value={newMaterial.unit} onChange={e => setNewMaterial({...newMaterial, unit: e.target.value})}><option value="m">m</option><option value="m²">m²</option><option value="cm">cm</option><option value="kg">kg</option><option value="unidades">und</option><option value="pares">par</option></select></div>
              <div><label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Custo (R$)</label><input type="number" step="0.01" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" placeholder="0.00" value={newMaterial.costPerUnit} onChange={e => setNewMaterial({...newMaterial, costPerUnit: Number(e.target.value)})} /></div>
              <div><label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Mínimo</label><input type="number" className="w-full border border-gray-300 p-2 rounded text-sm focus:ring-1 focus:ring-primary-500 outline-none" value={newMaterial.minStock} onChange={e => setNewMaterial({...newMaterial, minStock: Number(e.target.value)})} /></div>
           </div>
           <div className="flex justify-end mt-4 gap-2"><button onClick={() => setIsAdding(false)} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded border border-gray-200">Cancelar</button><button onClick={handleAdd} className="px-3 py-1.5 text-xs bg-primary-600 text-white rounded hover:bg-primary-700 font-medium">Salvar</button></div>
        </div>
      )}
      <div className="flex flex-col gap-2">
        {filteredMaterials.map(material => {
            const isLowStock = material.quantity <= material.minStock;
            const editingThis = isEditing === material.id;
            return (
                <div key={material.id} className={`bg-white rounded-lg border shadow-sm transition-all ${isLowStock ? 'border-l-4 border-l-red-500 border-y-red-100 border-r-red-100 bg-red-50/10' : 'border-gray-200 hover:border-blue-300'}`}>
                    <div className="p-3 flex items-center justify-between gap-2" onClick={() => !editingThis && handleEdit(material)}>
                        <div className="flex items-center gap-3 overflow-hidden">
                             <div className={`p-2 rounded-full flex-shrink-0 ${isLowStock ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}><Package size={18} /></div>
                            <div className="min-w-0"><h3 className="text-sm font-semibold text-gray-800 truncate">{material.name}</h3><div className="flex items-center gap-2 text-xs text-gray-500"><span className={isLowStock ? 'text-red-600 font-bold' : ''}>{material.quantity} {material.unit}</span><span className="w-1 h-1 bg-gray-300 rounded-full"></span><span>R$ {material.costPerUnit?.toFixed(2)}</span></div></div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">{isLowStock && (<AlertTriangle size={16} className="text-red-500" />)}<button onClick={(e) => { e.stopPropagation(); handleEdit(material); }} className={`p-1.5 rounded-full transition-colors ${editingThis ? 'bg-gray-200 text-gray-700' : 'text-gray-400 hover:bg-gray-100'}`}>{editingThis ? <ChevronUp size={16}/> : <Edit2 size={16} />}</button></div>
                    </div>
                    {editingThis && (
                        <div className="px-3 pb-3 pt-0 border-t border-gray-100 mt-2 bg-gray-50/50 rounded-b-lg">
                            <div className="grid grid-cols-2 gap-3 pt-3">
                                <div className="col-span-2"><label className="text-[10px] text-gray-400 uppercase font-bold">Nome</label><input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} /></div>
                                <div><label className="text-[10px] text-gray-400 uppercase font-bold">Quantidade</label><input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" type="number" step="0.01" value={editForm.quantity} onChange={e => setEditForm({...editForm, quantity: Number(e.target.value)})} /></div>
                                <div><label className="text-[10px] text-gray-400 uppercase font-bold">Unidade</label><select className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" value={editForm.unit} onChange={e => setEditForm({...editForm, unit: e.target.value})}><option value="m">m</option><option value="m²">m²</option><option value="cm">cm</option><option value="unidades">und</option><option value="pares">par</option></select></div>
                                <div><label className="text-[10px] text-gray-400 uppercase font-bold">Custo Unit. (R$)</label><input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" type="number" step="0.01" value={editForm.costPerUnit} onChange={e => setEditForm({...editForm, costPerUnit: Number(e.target.value)})} /></div>
                                <div><label className="text-[10px] text-gray-400 uppercase font-bold">Mínimo</label><input className="w-full border border-gray-300 p-1.5 rounded text-sm bg-white" type="number" value={editForm.minStock} onChange={e => setEditForm({...editForm, minStock: Number(e.target.value)})} /></div>
                            </div>
                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-200">
                                <button onClick={() => onDeleteMaterial(material.id)} className="text-red-500 text-xs hover:text-red-700 flex items-center gap-1 px-2 py-1"><Trash2 size={14} /> Excluir</button>
                                <div className="flex gap-2"><button onClick={() => setIsEditing(null)} className="px-3 py-1.5 text-xs text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50">Cancelar</button><button onClick={saveEdit} className="px-3 py-1.5 text-xs bg-green-600 text-white rounded hover:bg-green-700 font-medium">Salvar</button></div>
                            </div>
                        </div>
                    )}
                </div>
            );
        })}
        {filteredMaterials.length === 0 && <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200"><p className="text-sm">Nenhum material encontrado.</p></div>}
      </div>
    </div>
  );
}

function Models({ models, materials, onAddModel, onDeleteModel }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [suggestedPrice, setSuggestedPrice] = useState(0);
  const [composition, setComposition] = useState([]);
  const [selectedMatId, setSelectedMatId] = useState('');
  const [quantityInput, setQuantityInput] = useState(0);
  const [currentCost, setCurrentCost] = useState(0);

  const selectedMaterial = materials.find(m => m.id === selectedMatId);
  const selectedMaterialUnit = selectedMaterial?.unit || '';
  const selectedMaterialCost = selectedMaterial?.costPerUnit || 0;
  const previewItemCost = selectedMaterialCost * quantityInput;

  useEffect(() => {
    const cost = composition.reduce((acc, item) => {
      const mat = materials.find(m => m.id === item.materialId);
      return acc + ((mat?.costPerUnit || 0) * item.quantityUsed);
    }, 0);
    setCurrentCost(cost);
  }, [composition, materials]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImageUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };
  const addMaterialToComposition = () => {
    if (!selectedMatId || quantityInput <= 0) return;
    if (composition.some(c => c.materialId === selectedMatId)) { alert("Este material já foi adicionado."); return; }
    setComposition([...composition, { materialId: selectedMatId, quantityUsed: quantityInput }]);
    setSelectedMatId(''); setQuantityInput(0);
  };
  const removeMaterialFromComposition = (matId) => setComposition(composition.filter(c => c.materialId !== matId));
  const handleSubmit = (e) => {
    e.preventDefault();
    onAddModel({ name, description, imageUrl, suggestedPrice, composition, totalCost: currentCost });
    setShowForm(false); setName(''); setDescription(''); setImageUrl(''); setSuggestedPrice(0); setComposition([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div><h2 className="text-2xl font-bold text-gray-800">Modelos & Ficha Técnica</h2><p className="text-gray-500 text-sm">Gerencie seus calçados e calcule o custo exato de produção.</p></div>
        {!showForm && <button onClick={() => setShowForm(true)} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg transition-all transform hover:scale-105 font-medium"><Plus size={20} /> Novo Modelo</button>}
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-top-4">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center"><h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Package className="text-primary-600" size={20}/>Cadastro de Novo Calçado</h3><button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">Fechar</button></div>
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-5">
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Nome do Modelo</label><input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Ex: Scarpin Verniz Vermelho" /></div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Descrição</label><textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" rows={3} placeholder="Detalhes técnicos, salto, bico..." /></div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-1">Preço de Venda Sugerido (R$)</label><div className="relative"><span className="absolute left-3 top-2.5 text-gray-500">R$</span><input required type="number" step="0.01" value={suggestedPrice} onChange={e => setSuggestedPrice(Number(e.target.value))} className="w-full p-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none font-medium" /></div></div>
                <div><label className="block text-sm font-semibold text-gray-700 mb-2">Foto do Modelo</label><div className="flex gap-4 items-start"><div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden relative group">{imageUrl ? <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-400 mb-1" />}</div><label className="cursor-pointer bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 px-4 rounded-lg shadow-sm transition-colors text-sm">Carregar Foto<input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" /></label></div></div>
              </div>
              <div className="lg:col-span-7 bg-blue-50/50 p-6 rounded-xl border border-blue-100">
                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2 pb-2 border-b border-blue-100"><Calculator size={20} className="text-blue-600" />Calculadora de Custos (Materiais)</h4>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100 mb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-12"><label className="text-xs font-semibold text-gray-500 mb-1 block uppercase">1. Selecione o Material</label><select value={selectedMatId} onChange={e => setSelectedMatId(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"><option value="">-- Buscar no Estoque --</option>{materials.map(m => <option key={m.id} value={m.id}>{m.name} (R$ {m.costPerUnit.toFixed(2)} / {m.unit})</option>)}</select></div>
                    <div className="sm:col-span-5"><label className="text-xs font-semibold text-gray-500 mb-1 block uppercase">2. Qtd Usada {selectedMaterialUnit ? `(em ${selectedMaterialUnit})` : ''}</label><div className="relative"><input type="number" step="0.001" min="0" placeholder="0.00" value={quantityInput} onChange={e => setQuantityInput(Number(e.target.value))} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" disabled={!selectedMatId}/>{selectedMaterialUnit && <span className="absolute right-3 top-2.5 text-xs text-gray-400 font-medium">{selectedMaterialUnit}</span>}</div></div>
                    <div className="sm:col-span-4 flex items-center justify-center">{selectedMatId && quantityInput > 0 ? <div className="text-center bg-green-50 px-3 py-1 rounded border border-green-100 w-full h-[42px] flex flex-col justify-center"><span className="text-[10px] text-green-600 uppercase font-bold">Custo da Parte</span><span className="text-sm font-bold text-green-700">R$ {previewItemCost.toFixed(2)}</span></div> : <div className="text-center h-[42px] flex items-center justify-center text-gray-400 text-xs w-full">{quantityInput > 0 ? "..." : "Informe a qtd"}</div>}</div>
                    <div className="sm:col-span-3"><button type="button" onClick={addMaterialToComposition} disabled={!selectedMatId || quantityInput <= 0} className="w-full h-[42px] bg-slate-700 text-white rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors flex justify-center items-center gap-1"><Plus size={16} /> Adicionar</button></div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-4">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200"><tr><th className="p-3">Material</th><th className="p-3">Qtd</th><th className="p-3 text-right">Custo Item</th><th className="p-3 text-center"></th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {composition.length === 0 ? <tr><td colSpan={4} className="p-4 text-center text-gray-400 italic">Nenhum material adicionado ainda.</td></tr> : composition.map((comp, idx) => {
                          const mat = materials.find(m => m.id === comp.materialId);
                          if (!mat) return null;
                          const itemCost = mat.costPerUnit * comp.quantityUsed;
                          return <tr key={idx} className="hover:bg-gray-50"><td className="p-3 font-medium text-gray-800">{mat.name} <span className="block text-[10px] text-gray-400">R$ {mat.costPerUnit}/un</span></td><td className="p-3 text-gray-600">{comp.quantityUsed} <span className="text-xs bg-gray-100 px-1 rounded border">{mat.unit}</span></td><td className="p-3 text-right text-gray-800 font-mono font-medium">R$ {itemCost.toFixed(2)}</td><td className="p-3 text-center"><button type="button" onClick={() => removeMaterialFromComposition(comp.materialId)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"><Trash2 size={16} /></button></td></tr>;
                      })}
                    </tbody>
                    {composition.length > 0 && <tfoot className="bg-blue-50 border-t border-blue-100"><tr><td colSpan={2} className="p-3 font-bold text-blue-800 text-right">Custo Total de Produção:</td><td className="p-3 text-right font-bold text-blue-800 text-lg">R$ {currentCost.toFixed(2)}</td><td></td></tr></tfoot>}
                  </table>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100"><button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancelar</button><button type="submit" className="px-8 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 font-bold shadow-md transform active:scale-95 transition-all"><Save size={18} /> Salvar Modelo</button></div>
          </form>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {models.map(model => (
          <div key={model.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-primary-100 transition-all flex flex-col group">
            <div className="h-56 bg-gray-100 relative overflow-hidden">
              {model.imageUrl ? <img src={model.imageUrl} alt={model.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50"><ImageIcon size={48} /><span className="text-xs mt-2">Sem foto</span></div>}
              <button onClick={() => onDeleteModel(model.id)} className="absolute top-2 right-2 bg-white/90 p-2 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:text-red-600 hover:bg-white" title="Excluir Modelo"><Trash2 size={16} /></button>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-bold text-gray-800 mb-1 truncate" title={model.name}>{model.name}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2 h-10">{model.description || "Sem descrição definida."}</p>
              <div className="mt-auto space-y-3">
                <div className="flex justify-between items-center p-2.5 bg-gray-50 rounded-lg border border-gray-100"><span className="text-xs text-gray-500 font-semibold uppercase">Custo</span><span className="text-sm font-bold text-gray-700">R$ {model.totalCost.toFixed(2)}</span></div>
                <div className="flex justify-between items-center p-2.5 bg-green-50 rounded-lg border border-green-100"><span className="text-xs text-green-700 font-semibold uppercase flex items-center gap-1"><DollarSign size={12} /> Venda</span><span className="text-lg font-bold text-green-700">R$ {model.suggestedPrice.toFixed(2)}</span></div>
                <div className="pt-3 border-t border-gray-100"><p className="text-[10px] text-gray-400 font-semibold uppercase mb-2">Materiais ({model.composition.length})</p><div className="flex flex-wrap gap-1.5">{model.composition.length === 0 && <span className="text-xs text-gray-300 italic">Nenhum material cadastrado</span>}{model.composition.slice(0, 3).map((comp, idx) => {const matName = materials.find(m => m.id === comp.materialId)?.name;return matName ? <span key={idx} className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100 truncate max-w-[100px]">{matName}</span> : null;})}{model.composition.length > 3 && <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded border border-gray-200">+{model.composition.length - 3}</span>}</div></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {models.length === 0 && !showForm && <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center"><div className="bg-primary-50 p-4 rounded-full mb-4"><Package size={32} className="text-primary-400" /></div><h3 className="text-xl font-bold text-gray-800 mb-2">Seu catálogo está vazio</h3><p className="text-gray-500 mb-6 max-w-md">Cadastre seus modelos de calçados, defina os materiais usados e o sistema calculará o custo automaticamente.</p><button onClick={() => setShowForm(true)} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium shadow-md transition-transform active:scale-95">Cadastrar Primeiro Modelo</button></div>}
    </div>
  );
}

function AIAssistant({ sales, expenses, materials }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([{ role: 'ai', content: 'Olá! Sou sua consultora virtual. Posso analisar suas vendas, custos e estoque. Como posso ajudar hoje?' }]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!query.trim()) return;
    const userMsg = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const response = await GeminiService.analyzeBusiness(sales, expenses, materials, userMsg);
      setMessages(prev => [...prev, { role: 'ai', content: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Desculpe, tive um problema técnico.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-primary-600 to-primary-700 text-white flex items-center gap-3"><Sparkles size={20} className="text-yellow-300" /><h2 className="font-semibold">Consultora de Negócios IA</h2></div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-700' : 'bg-primary-100'}`}>{msg.role === 'user' ? <User size={14} className="text-white" /> : <Bot size={16} className="text-primary-600" />}</div>
              <div className={`p-4 rounded-2xl shadow-sm text-sm ${msg.role === 'user' ? 'bg-slate-800 text-white rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'}`}>
                {msg.role === 'ai' ? <div className="prose prose-sm max-w-none prose-pink"><ReactMarkdown>{msg.content}</ReactMarkdown></div> : msg.content}
              </div>
            </div>
          </div>
        ))}
        {loading && <div className="flex justify-start"><div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 flex items-center gap-2 ml-11"><span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></span><span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-100"></span><span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-200"></span></div></div>}
      </div>
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex gap-2 relative">
          <input type="text" className="flex-1 border border-gray-200 rounded-full py-3 px-5 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" placeholder="Pergunte sobre lucros, estoque ou tendências..." value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} disabled={loading} />
          <button onClick={handleSend} disabled={loading || !query.trim()} className="bg-primary-600 hover:bg-primary-700 text-white rounded-full w-12 h-12 flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"><Send size={18} /></button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">A IA utiliza dados reais do seu painel para gerar insights.</p>
      </div>
    </div>
  );
}

function LogoCreator({ onSaveLogo, savedLogos, onDeleteLogo }) {
  const [brandName, setBrandName] = useState('LUXURY');
  const [tagline, setTagline] = useState('');
  const [selectedStyle, setSelectedStyle] = useState({ id: 'minimalist', label: 'Minimalista & Moderno', desc: 'Linhas finas, limpo, sans-serif.', icon: LayoutTemplate });
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const STYLES = [
    { id: 'minimalist', label: 'Minimalista & Moderno', desc: 'Linhas finas, limpo, sans-serif.', icon: LayoutTemplate },
    { id: 'luxury_gold', label: 'Luxo Dourado', desc: 'Serifa elegante, tons de ouro e preto.', icon: Gem },
    { id: 'vintage', label: 'Brasão Vintage', desc: 'Estilo clássico, molduras, tradicional.', icon: Hash },
    { id: 'signature', label: 'Assinatura Manual', desc: 'Estilo caligrafia, pessoal e exclusivo.', icon: PenTool },
    { id: 'iconic', label: 'Ícone Forte', desc: 'Símbolo marcante com texto em negrito.', icon: Type },
  ];

  const handleGenerate = async () => {
    if (!brandName) return;
    setIsGenerating(true);
    setGeneratedImage(null);
    let stylePrompt = "";
    switch(selectedStyle.id) {
        case 'minimalist': stylePrompt = "Minimalist, clean black lines, modern sans-serif font, geometric symbol"; break;
        case 'luxury_gold': stylePrompt = "Luxury fashion brand, gold metallic texture effect, elegant serif font, prestigious look"; break;
        case 'vintage': stylePrompt = "Vintage emblem style, detailed linework, crest shape, classic typography"; break;
        case 'signature': stylePrompt = "Handwritten calligraphy signature style, feminine, sophisticated, elegant curves"; break;
        case 'iconic': stylePrompt = "Bold iconic symbol of a high heel or abstract fashion shape, strong bold typography"; break;
    }
    const result = await GeminiService.generateLogo(brandName, tagline, stylePrompt);
    if (result) setGeneratedImage(result);
    else alert("Não foi possível gerar o logo. Verifique se configurou a API Key.");
    setIsGenerating(false);
  };
  const handleSave = () => {
    if (!generatedImage) return;
    onSaveLogo({ id: Date.now().toString(), name: brandName, imageData: generatedImage });
    alert("Logo salvo na biblioteca!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[calc(100vh-140px)]">
      <div className="lg:col-span-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-6 order-2 lg:order-1 lg:overflow-y-auto">
        <div><h3 className="font-bold text-gray-800 text-lg mb-1">Identidade da Marca</h3><p className="text-sm text-gray-500 mb-4">Defina os textos que aparecerão no logo.</p><div className="space-y-4"><div><label className="text-xs font-bold text-gray-700 uppercase mb-1 block">Nome da Marca</label><input type="text" value={brandName} onChange={e => setBrandName(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none font-medium" placeholder="Ex: VELVET" /></div><div><label className="text-xs font-bold text-gray-700 uppercase mb-1 block">Slogan (Opcional)</label><input type="text" value={tagline} onChange={e => setTagline(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Ex: Shoes & Co." /></div></div></div>
        <div className="border-t border-gray-100 pt-6"><h3 className="font-bold text-gray-800 text-lg mb-4">Estilo Visual</h3><div className="space-y-2">{STYLES.map(style => (<button key={style.id} onClick={() => setSelectedStyle(style)} className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${selectedStyle.id === style.id ? 'bg-purple-50 border-purple-500 ring-1 ring-purple-500' : 'bg-white border-gray-200 hover:border-purple-200'}`}><div className={`p-2 rounded-full ${selectedStyle.id === style.id ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}><style.icon size={18} /></div><div><p className={`text-sm font-bold ${selectedStyle.id === style.id ? 'text-purple-900' : 'text-gray-700'}`}>{style.label}</p><p className="text-xs text-gray-500">{style.desc}</p></div></button>))}</div></div>
        <button onClick={handleGenerate} disabled={isGenerating || !brandName} className="mt-auto w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">{isGenerating ? <><RefreshCw size={20} className="animate-spin" />Criando Logo...</> : <><Wand2 size={20} />Gerar Logo com IA</>}</button>
      </div>
      <div className="lg:col-span-8 flex flex-col gap-6 order-1 lg:order-2">
        <div className="bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center p-6 relative flex-1 min-h-[400px]" style={{backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
           {!generatedImage && !isGenerating && <div className="text-center text-gray-400"><div className="bg-white p-4 rounded-full inline-block mb-3 shadow-sm"><Wand2 size={32} className="text-purple-300" /></div><h3 className="text-lg font-medium text-gray-600">Pronto para criar</h3><p className="text-sm mt-1">Configure o estilo ao lado e clique em Gerar.</p></div>}
           {isGenerating && <div className="text-center"><div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div><p className="text-purple-700 font-bold animate-pulse">A Inteligência Artificial está desenhando...</p><p className="text-xs text-gray-500 mt-2">Isso pode levar alguns segundos.</p></div>}
           {generatedImage && !isGenerating && <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-500"><div className="bg-white p-2 rounded shadow-2xl"><img src={generatedImage} alt="Logo Gerado" className="max-w-full max-h-[400px] object-contain rounded" /></div><div className="flex gap-3"><button onClick={handleSave} className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold shadow hover:bg-green-700 flex items-center gap-2"><Save size={18} /> Salvar na Biblioteca</button><button onClick={handleGenerate} className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 flex items-center gap-2"><RefreshCw size={18} /> Tentar Outro</button></div></div>}
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-100 flex flex-col shrink-0">
            <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2"><LayoutTemplate size={16} /> Biblioteca de Logos</h3>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
                {savedLogos.length === 0 && <p className="text-sm text-gray-400 italic py-2 pl-1">Seus logos salvos aparecerão aqui.</p>}
                {savedLogos.map(logo => (
                    <div key={logo.id} className="relative group shrink-0 w-24 h-24 bg-white border border-gray-200 rounded-lg flex items-center justify-center p-2 shadow-sm hover:shadow-md transition-shadow">
                        <img src={logo.imageData} alt={logo.name} className="max-w-full max-h-full object-contain" />
                        <button onClick={() => onDeleteLogo(logo.id)} className="absolute -top-2 -right-2 bg-white p-1 rounded-full text-red-500 shadow border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50" title="Excluir"><Trash2 size={14} /></button>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}

function DesignStudio({ savedLogos }) {
  const [originalImage, setOriginalImage] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [placedLogos, setPlacedLogos] = useState([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState(null);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const [dragState, setDragState] = useState(null);

  const removeWhiteBackground = (base64Image) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Image;
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) { resolve(base64Image); return; }
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i]; const g = data[i + 1]; const b = data[i + 2];
                if (r > 200 && g > 200 && b > 200) data[i + 3] = 0;
            }
            ctx.putImageData(imageData, 0, 0);
            resolve(canvas.toDataURL());
        };
        img.onerror = () => resolve(base64Image);
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setOriginalImage(reader.result); setCurrentImage(reader.result); setPlacedLogos([]); };
      reader.readAsDataURL(file);
    }
  };
  const triggerUpload = () => fileInputRef.current?.click();
  const handleAIEdit = async (customPrompt) => {
    if (!currentImage) return;
    setIsProcessing(true);
    const finalPrompt = customPrompt || prompt;
    try {
      const result = await GeminiService.editImage(currentImage, finalPrompt);
      if (result) setCurrentImage(result);
      else alert("Não foi possível processar a imagem.");
    } catch (e) { alert("Erro na comunicação com a IA."); } finally { setIsProcessing(false); }
  };
  const addLogoToCanvas = async (logoId) => {
    if (!currentImage) return;
    const logoData = savedLogos.find(l => l.id === logoId);
    let processedImage = undefined;
    let initialBlendMode = 'multiply';
    if (logoData) {
        try { processedImage = await removeWhiteBackground(logoData.imageData); initialBlendMode = 'normal'; } catch (e) {}
    }
    const newLogo = { instanceId: Date.now().toString(), logoId, x: 50, y: 50, scale: 1, rotation: 0, customImageData: processedImage, blendMode: initialBlendMode };
    setPlacedLogos([...placedLogos, newLogo]);
    setSelectedInstanceId(newLogo.instanceId);
  };
  const removeLogo = (instanceId, e) => { e?.stopPropagation(); setPlacedLogos(placedLogos.filter(l => l.instanceId !== instanceId)); if (selectedInstanceId === instanceId) setSelectedInstanceId(null); };
  const duplicateLogo = (instanceId, e) => {
    e?.stopPropagation();
    const original = placedLogos.find(l => l.instanceId === instanceId);
    if (original) { const newLogo = { ...original, instanceId: Date.now().toString(), x: original.x + 5, y: original.y + 5 }; setPlacedLogos([...placedLogos, newLogo]); setSelectedInstanceId(newLogo.instanceId); }
  };
  const toggleBackgroundRemoval = async (instanceId, e) => {
    e?.stopPropagation();
    const index = placedLogos.findIndex(l => l.instanceId === instanceId);
    if (index === -1) return;
    const logo = placedLogos[index];
    const newLogos = [...placedLogos];
    if (logo.customImageData) { newLogos[index] = { ...logo, customImageData: undefined, blendMode: 'multiply' }; setPlacedLogos(newLogos); } else {
        const logoData = savedLogos.find(sl => sl.id === logo.logoId);
        if (logoData) { const transparentImg = await removeWhiteBackground(logoData.imageData); newLogos[index] = { ...logo, customImageData: transparentImg, blendMode: 'normal' }; setPlacedLogos(newLogos); }
    }
  };
  const handlePointerDown = (e, instanceId, type) => {
    e.preventDefault(); e.stopPropagation();
    const logo = placedLogos.find(l => l.instanceId === instanceId);
    if (!logo) return;
    const alreadySelected = selectedInstanceId === instanceId;
    setSelectedInstanceId(instanceId);
    setDragState({ type, startX: e.clientX, startY: e.clientY, initialVal: { ...logo }, wasAlreadySelected: alreadySelected });
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!dragState || !selectedInstanceId || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const logoIndex = placedLogos.findIndex(l => l.instanceId === selectedInstanceId);
      if (logoIndex === -1) return;
      const newLogos = [...placedLogos];
      const logo = newLogos[logoIndex];
      if (dragState.type === 'MOVE') {
        const deltaXPercent = ((e.clientX - dragState.startX) / containerRect.width) * 100;
        const deltaYPercent = ((e.clientY - dragState.startY) / containerRect.height) * 100;
        logo.x = dragState.initialVal.x + deltaXPercent;
        logo.y = dragState.initialVal.y + deltaYPercent;
      } else if (dragState.type === 'ROTATE') {
        const logoCenterX = containerRect.left + (logo.x / 100) * containerRect.width;
        const logoCenterY = containerRect.top + (logo.y / 100) * containerRect.height;
        const angleBefore = Math.atan2(dragState.startY - logoCenterY, dragState.startX - logoCenterX);
        const angleAfter = Math.atan2(e.clientY - logoCenterY, e.clientX - logoCenterX);
        logo.rotation = dragState.initialVal.rotation + (angleAfter - angleBefore) * (180 / Math.PI);
      } else if (dragState.type === 'SCALE') {
        const logoCenterX = containerRect.left + (logo.x / 100) * containerRect.width;
        const logoCenterY = containerRect.top + (logo.y / 100) * containerRect.height;
        const distStart = Math.hypot(dragState.startX - logoCenterX, dragState.startY - logoCenterY);
        const distNow = Math.hypot(e.clientX - logoCenterX, e.clientY - logoCenterY);
        logo.scale = Math.max(0.1, dragState.initialVal.scale * (distNow / distStart));
      }
      setPlacedLogos(newLogos);
    };
    const handlePointerUp = (e) => {
      if (dragState && dragState.type === 'MOVE' && dragState.wasAlreadySelected) {
          if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) < 5) setSelectedInstanceId(null);
      }
      setDragState(null);
    };
    if (dragState) { window.addEventListener('pointermove', handlePointerMove); window.addEventListener('pointerup', handlePointerUp); }
    return () => { window.removeEventListener('pointermove', handlePointerMove); window.removeEventListener('pointerup', handlePointerUp); };
  }, [dragState, placedLogos, selectedInstanceId]);

  const handleDownload = () => {
    if (!currentImage) return;
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');
    const img = new Image(); img.crossOrigin = "anonymous"; img.src = currentImage;
    img.onload = () => {
        tempCanvas.width = img.width; tempCanvas.height = img.height;
        if(ctx) {
            ctx.drawImage(img, 0, 0);
            let loadedCount = 0;
            if (placedLogos.length === 0) { triggerDownload(tempCanvas); return; }
            placedLogos.forEach(pl => {
                const logoData = savedLogos.find(sl => sl.id === pl.logoId);
                const srcToUse = pl.customImageData || logoData?.imageData;
                if (srcToUse) {
                    const lImg = new Image(); lImg.src = srcToUse;
                    lImg.onload = () => {
                        ctx.save();
                        const x = (pl.x / 100) * tempCanvas.width; const y = (pl.y / 100) * tempCanvas.height;
                        ctx.translate(x, y); ctx.rotate((pl.rotation * Math.PI) / 180); ctx.scale(pl.scale, pl.scale);
                        ctx.globalAlpha = 0.95; ctx.globalCompositeOperation = pl.blendMode === 'multiply' ? 'multiply' : 'source-over'; 
                        ctx.drawImage(lImg, -lImg.width/2, -lImg.height/2); ctx.restore();
                        loadedCount++; if (loadedCount === placedLogos.length) triggerDownload(tempCanvas);
                    };
                } else loadedCount++;
            });
        }
    };
  };
  const triggerDownload = (canvas) => { const link = document.createElement('a'); link.download = 'design-sapato-personalizado.png'; link.href = canvas.toDataURL('image/png'); link.click(); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[calc(100vh-140px)]">
      <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:overflow-y-auto space-y-6 order-2 lg:order-1">
         <div>
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><ImageIcon size={18}/> 1. Foto do Calçado</h3>
            <div onClick={triggerUpload} className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-blue-50 hover:border-blue-300 transition-all group">
                <div className="flex flex-col items-center justify-center pt-2 pb-3 pointer-events-none"><Upload className="text-gray-400 mb-2 group-hover:text-blue-500" size={24} /><p className="text-xs text-gray-500 font-medium group-hover:text-blue-600">Carregar Foto</p></div><input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} onClick={(e) => (e.currentTarget.value = '')} />
            </div>
         </div>
         <div className="border-t border-gray-100 pt-4">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><Wand2 size={18} className="text-purple-600"/> 2. Edição IA</h3><p className="text-xs text-gray-500 mb-2">Mude cor, material ou fundo.</p>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Ex: Mudar para camurça vermelha" className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none mb-2" rows={2}/>
            <div className="flex gap-2"><button onClick={() => handleAIEdit()} disabled={!currentImage || isProcessing || !prompt} className="flex-1 bg-purple-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-purple-700 disabled:opacity-50 transition-colors">{isProcessing ? 'Processando...' : 'Editar'}</button><button onClick={() => handleAIEdit("Remova o fundo da imagem deixando branco puro.")} disabled={!currentImage || isProcessing} className="px-2 bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-xs hover:bg-gray-200" title="Remover Fundo"><Eraser size={16}/></button></div>
            {originalImage && currentImage !== originalImage && <button onClick={() => setCurrentImage(originalImage)} className="mt-2 text-xs text-red-500 underline w-full text-center">Restaurar original</button>}
         </div>
         <div className="border-t border-gray-100 pt-4">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2"><Layers size={18} className="text-blue-600"/> 3. Adicionar Logo</h3><p className="text-xs text-gray-500 mb-2">Clique para adicionar à imagem.</p>
            <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">{savedLogos.length === 0 && <p className="col-span-3 text-xs text-gray-400 italic">Crie logos na aba 'Criador de Logo'</p>}{savedLogos.map(logo => (<div key={logo.id} onClick={() => addLogoToCanvas(logo.id)} className="aspect-square border border-gray-200 rounded cursor-pointer p-1 hover:border-blue-500 hover:bg-blue-50 transition-colors"><img src={logo.imageData} className="w-full h-full object-contain pointer-events-none" /></div>))}</div>
         </div>
         <div className="mt-auto pt-4"><button onClick={handleDownload} disabled={!currentImage} className="w-full py-3 bg-green-600 text-white rounded-lg font-bold shadow-md hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"><Download size={18} /> Baixar Resultado</button></div>
      </div>
      <div className="lg:col-span-9 flex flex-col order-1 lg:order-2">
         <div className="flex-1 bg-gray-200 rounded-xl border border-gray-300 relative overflow-hidden flex items-center justify-center select-none" style={{backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '20px 20px', minHeight: '400px'}} onClick={() => { if(!currentImage) triggerUpload(); else setSelectedInstanceId(null); }}>
             {!currentImage ? (<div className="text-center text-gray-500 pointer-events-none"><ImageIcon size={48} className="mx-auto mb-2 opacity-50"/><p className="font-medium text-lg text-gray-600">Carregar Foto</p></div>) : (
                 <div ref={containerRef} className="relative max-w-full max-h-full inline-block shadow-2xl">
                     <img src={currentImage} className="max-w-full max-h-[75vh] object-contain block pointer-events-none" alt="Base" />
                     {placedLogos.map(pl => {
                         const logoData = savedLogos.find(l => l.id === pl.logoId);
                         if (!logoData) return null;
                         const isSelected = selectedInstanceId === pl.instanceId;
                         const imgSrc = pl.customImageData || logoData.imageData;
                         return (
                             <div key={pl.instanceId} className={`absolute group cursor-move ${isSelected ? 'z-50' : 'z-10'}`} style={{left: `${pl.x}%`, top: `${pl.y}%`, width: '150px', transform: `translate(-50%, -50%) rotate(${pl.rotation}deg) scale(${pl.scale})`, transformOrigin: 'center center', touchAction: 'none'}} onPointerDown={(e) => handlePointerDown(e, pl.instanceId, 'MOVE')}>
                                 <img src={imgSrc} className="w-full h-auto pointer-events-none" style={{ mixBlendMode: pl.blendMode, opacity: 0.95 }} />
                                 {isSelected && (
                                     <div className="absolute inset-0 border-2 border-blue-500 border-dashed rounded-sm pointer-events-none">
                                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white cursor-ew-resize pointer-events-auto shadow-md" onPointerDown={(e) => handlePointerDown(e, pl.instanceId, 'ROTATE')}><RotateCw size={12} /></div>
                                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 h-8 w-0.5 bg-blue-500 pointer-events-none"></div>
                                         <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white cursor-nwse-resize pointer-events-auto shadow-md" onPointerDown={(e) => handlePointerDown(e, pl.instanceId, 'SCALE')}><Scaling size={12} /></div>
                                         <button className="absolute -top-3 -right-3 bg-red-500 text-white p-1 rounded-full shadow hover:bg-red-600 pointer-events-auto transform hover:scale-110 transition-transform" onClick={(e) => removeLogo(pl.instanceId, e)} onPointerDown={(e) => e.stopPropagation()} title="Remover"><Trash2 size={12} /></button>
                                         <button className="absolute -top-3 -left-3 bg-gray-700 text-white p-1 rounded-full shadow hover:bg-black pointer-events-auto transform hover:scale-110 transition-transform" onClick={(e) => duplicateLogo(pl.instanceId, e)} onPointerDown={(e) => e.stopPropagation()} title="Duplicar"><Copy size={12} /></button>
                                         <button className={`absolute -bottom-8 left-1/2 -translate-x-1/2 p-1.5 rounded-full shadow pointer-events-auto flex items-center gap-1 text-[10px] font-bold transition-all ${pl.customImageData ? 'bg-green-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`} onClick={(e) => toggleBackgroundRemoval(pl.instanceId, e)} onPointerDown={(e) => e.stopPropagation()} title="Restaurar Fundo / Remover Fundo"><Droplet size={12} />{pl.customImageData ? 'Sem Fundo' : 'Fundo Branco'}</button>
                                     </div>
                                 )}
                             </div>
                         );
                     })}
                     {isProcessing && <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm z-50"><Wand2 size={40} className="animate-spin mb-2"/><p className="font-bold">Processando imagem...</p></div>}
                 </div>
             )}
         </div>
         <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between text-xs text-gray-500 lg:hidden"><span className="flex items-center gap-1"><Move size={12}/> Mover</span><span className="flex items-center gap-1"><RotateCw size={12}/> Girar</span><span className="flex items-center gap-1"><Scaling size={12}/> Escalar</span></div>
      </div>
    </div>
  );
}

function Layout({ activeTab, onTabChange, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuItems = [
    { id: Tab.DASHBOARD, label: 'Painel Geral', icon: LayoutDashboard },
    { id: Tab.MODELS, label: 'Modelos', icon: Tag },
    { id: Tab.INVENTORY, label: 'Materiais', icon: Package },
    { id: Tab.DESIGN_STUDIO, label: 'Estúdio de Design', icon: Palette },
    { id: Tab.LOGO_CREATOR, label: 'Criador de Logo', icon: PenTool },
    { id: Tab.AI_ASSISTANT, label: 'Consultora IA', icon: Sparkles },
  ];

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {sidebarOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto shadow-xl ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 p-6 border-b border-slate-800">
          <div className="bg-gradient-to-br from-pink-500 to-rose-600 p-2 rounded-lg"><Footprints size={24} className="text-white" /></div>
          <div><h1 className="font-bold text-lg tracking-tight">Sapataria Pro</h1><p className="text-xs text-slate-400">Gestão Inteligente</p></div>
        </div>
        <nav className="p-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => { onTabChange(item.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Icon size={20} /><span className="font-medium">{item.label}</span>
                {item.id === Tab.AI_ASSISTANT && <span className="ml-auto flex h-2 w-2"><span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-pink-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span></span>}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-800">
           <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold">U</div><div><p className="text-sm font-medium text-white">Usuário Admin</p><p className="text-xs text-slate-500">Oficina Principal</p></div></div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-10">
          <button className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-md" onClick={() => setSidebarOpen(true)}><Menu size={24} /></button>
          <h2 className="text-lg md:text-xl font-semibold text-gray-800 lg:ml-0 ml-2 truncate">{activeTab === Tab.AI_ASSISTANT ? 'Assistente Inteligente' : activeTab}</h2>
          <div className="flex items-center gap-4"><span className="text-xs md:text-sm text-gray-500 hidden sm:inline-block">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-10 scroll-smooth bg-gray-50"><div className="max-w-7xl mx-auto pb-10">{children}</div></div>
      </main>
    </div>
  );
}

const App = () => {
  const [activeTab, setActiveTab] = useState(Tab.DASHBOARD);
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [models, setModels] = useState([]);
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSales(StorageService.getSales());
    setExpenses(StorageService.getExpenses());
    setMaterials(StorageService.getMaterials());
    setModels(StorageService.getModels());
    setLogos(StorageService.getLogos());
    setLoading(false);
  }, []);

  const handleAddSale = (newSale) => {
    const saleWithId = { ...newSale, id: Date.now().toString() };
    const updatedSales = [saleWithId, ...sales];
    setSales(updatedSales); StorageService.saveSales(updatedSales);
  };
  const handleUpdateSaleStatus = (id, status) => {
    const updatedSales = sales.map(s => s.id === id ? { ...s, status } : s);
    setSales(updatedSales); StorageService.saveSales(updatedSales);
  };
  const handleAddExpense = (newExpense, inventoryUpdate) => {
    const expenseWithId = { ...newExpense, id: Date.now().toString() };
    const updatedExpenses = [...expenses, expenseWithId];
    setExpenses(updatedExpenses); StorageService.saveExpenses(updatedExpenses);
    if (inventoryUpdate) {
      const updatedMaterials = materials.map(m => m.id === inventoryUpdate.materialId ? { ...m, quantity: m.quantity + inventoryUpdate.quantityAdded } : m);
      setMaterials(updatedMaterials); StorageService.saveMaterials(updatedMaterials);
    }
  };
  const handleAddMaterial = (newMat) => {
    const matWithId = { ...newMat, id: Date.now().toString() };
    const updatedMaterials = [...materials, matWithId];
    setMaterials(updatedMaterials); StorageService.saveMaterials(updatedMaterials);
  };
  const handleUpdateMaterial = (updatedMat) => {
    const updatedMaterials = materials.map(m => m.id === updatedMat.id ? updatedMat : m);
    setMaterials(updatedMaterials); StorageService.saveMaterials(updatedMaterials);
  };
  const handleDeleteMaterial = (id) => {
    const updatedMaterials = materials.filter(m => m.id !== id);
    setMaterials(updatedMaterials); StorageService.saveMaterials(updatedMaterials);
  };
  const handleAddModel = (newModel) => {
    const modelWithId = { ...newModel, id: Date.now().toString() };
    const updatedModels = [...models, modelWithId];
    setModels(updatedModels); StorageService.saveModels(updatedModels);
  };
  const handleDeleteModel = (id) => {
    const updatedModels = models.filter(m => m.id !== id);
    setModels(updatedModels); StorageService.saveModels(updatedModels);
  };
  const handleSaveLogo = (newLogo) => {
    const updatedLogos = [...logos, newLogo];
    setLogos(updatedLogos); StorageService.saveLogos(updatedLogos);
  };
  const handleDeleteLogo = (id) => {
    const updatedLogos = logos.filter(l => l.id !== id);
    setLogos(updatedLogos); StorageService.saveLogos(updatedLogos);
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-gray-50 text-primary-600">Carregando...</div>;

  let content;
  switch (activeTab) {
      case Tab.DASHBOARD: content = <Dashboard sales={sales} expenses={expenses} materials={materials} models={models} onAddSale={handleAddSale} onUpdateStatus={handleUpdateSaleStatus} onAddExpense={handleAddExpense} />; break;
      case Tab.MODELS: content = <Models models={models} materials={materials} onAddModel={handleAddModel} onDeleteModel={handleDeleteModel} />; break;
      case Tab.INVENTORY: content = <Inventory materials={materials} onAddMaterial={handleAddMaterial} onUpdateMaterial={handleUpdateMaterial} onDeleteMaterial={handleDeleteMaterial} />; break;
      case Tab.AI_ASSISTANT: content = <AIAssistant sales={sales} expenses={expenses} materials={materials} />; break;
      case Tab.LOGO_CREATOR: content = <LogoCreator onSaveLogo={handleSaveLogo} savedLogos={logos} onDeleteLogo={handleDeleteLogo} />; break;
      case Tab.DESIGN_STUDIO: content = <DesignStudio savedLogos={logos} />; break;
      default: content = <Dashboard sales={sales} expenses={expenses} materials={materials} models={models} onAddSale={handleAddSale} onUpdateStatus={handleUpdateSaleStatus} onAddExpense={handleAddExpense} />;
  }
  return <Layout activeTab={activeTab} onTabChange={setActiveTab}>{content}</Layout>;
};

// --- Initialization ---

const root = createRoot(document.getElementById('root'));
root.render(<App />);