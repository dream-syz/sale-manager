import { GoogleGenAI } from "@google/genai";
import { Order, Product, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBusinessInsight = async (orders: Order[], products: Product[], language: Language): Promise<string> => {
  try {
    // Prepare a summary to save tokens, don't send raw massive JSON
    const salesSummary = orders.map(o => ({
      date: o.date.split('T')[0],
      total: o.totalAmount,
      profit: o.totalProfit,
      items: o.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')
    })).slice(-20); // Last 20 orders

    const inventorySummary = products.map(p => ({
      name: p.name,
      stock: p.stock,
      margin: ((p.listingPrice - p.costPrice) / p.listingPrice * 100).toFixed(1) + '%'
    }));

    const langInstruction = language === 'zh' 
      ? "IMPORTANT: Provide the response strictly in Chinese (Simplified)." 
      : "IMPORTANT: Provide the response in English.";

    const prompt = `
      Act as a senior business analyst. Analyze the following sales data and inventory snapshot.
      Provide a concise 3-paragraph executive summary covering:
      1. Sales Trends & Profitability.
      2. Inventory risks or high-margin opportunities.
      3. Actionable strategic advice.
      
      ${langInstruction}

      Data:
      Sales (Last 20): ${JSON.stringify(salesSummary)}
      Inventory: ${JSON.stringify(inventorySummary)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || (language === 'zh' ? "暂时无法生成分析。" : "Unable to generate insight at this time.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return language === 'zh' 
      ? "连接 AI 服务失败，请检查 API Key。" 
      : "Error connecting to AI service. Please check your API key.";
  }
};