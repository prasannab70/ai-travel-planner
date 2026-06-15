import React, { useState, useMemo } from 'react';
import { formatCurrency, daysBetween, getGroupConfig } from '../utils/helpers';
import { callAIChat } from '../utils/api';
import { exportBudgetCSV } from '../utils/storage';

export default function BudgetTracker({ tripData, itinerary, darkMode }) {
  const [customItems, setCustomItems] = useState([]);
  const [newItem, setNewItem] = useState({ category: '', cost: '' });
  const [showSuggestion, setShowSuggestion] = useState(null);
  const [suggesting, setSuggesting] = useState(false);

  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const totalBudget = Number(tripData?.budget || 0);
  const currency = tripData?.currency || 'USD';
  const totalTravelers = (tripData?.adults || 1) + (tripData?.kids || 0) + (tripData?.seniors || 0);
  const numDays = daysBetween(tripData?.startDate, tripData?.endDate);

  const budgetBreakdown = useMemo(() => {
    // Use Claude's budget breakdown when available
    const claudeBudget = itinerary?.budget_breakdown;
    if (claudeBudget) {
      const customTotal = customItems.reduce((sum, item) => sum + Number(item.cost), 0);
      return [
        { category: '🏨 Accommodation', cost: claudeBudget.accommodation || 0, color: '#da77f2', percent: totalBudget > 0 ? Math.round(((claudeBudget.accommodation || 0) / totalBudget) * 100) : 0 },
        { category: '✈️ Travel', cost: claudeBudget.travel || 0, color: '#5c7cfa', percent: totalBudget > 0 ? Math.round(((claudeBudget.travel || 0) / totalBudget) * 100) : 0 },
        { category: '🍽️ Food & Dining', cost: claudeBudget.food || 0, color: '#ffa94d', percent: totalBudget > 0 ? Math.round(((claudeBudget.food || 0) / totalBudget) * 100) : 0 },
        { category: '🎯 Experiences', cost: claudeBudget.experiences || 0, color: '#69db7c', percent: totalBudget > 0 ? Math.round(((claudeBudget.experiences || 0) / totalBudget) * 100) : 0 },
        { category: '🛍️ Miscellaneous', cost: claudeBudget.miscellaneous || 0, color: '#ff6b6b', percent: totalBudget > 0 ? Math.round(((claudeBudget.miscellaneous || 0) / totalBudget) * 100) : 0 },
        ...customItems.map(item => ({
          category: item.category,
          cost: Number(item.cost),
          color: '#868e96',
          percent: totalBudget > 0 ? Math.round((Number(item.cost) / totalBudget) * 100) : 0,
        })),
      ];
    }

    // Fallback: percentage-based estimates
    const transport = Math.round(totalBudget * 0.25);
    const accommodation = Math.round(totalBudget * 0.30);
    const food = Math.round(totalBudget * 0.20);
    const activities = Math.round(totalBudget * 0.15);
    const shopping = Math.round(totalBudget * 0.10);

    return [
      { category: '✈️ Transport', cost: transport, color: '#5c7cfa', percent: 25 },
      { category: '🏨 Accommodation', cost: accommodation, color: '#da77f2', percent: 30 },
      { category: '🍽️ Food & Dining', cost: food, color: '#ffa94d', percent: 20 },
      { category: '🎯 Activities', cost: activities, color: '#69db7c', percent: 15 },
      { category: '🛍️ Shopping Buffer', cost: shopping, color: '#ff6b6b', percent: 10 },
      ...customItems.map(item => ({
        category: item.category,
        cost: Number(item.cost),
        color: '#868e96',
        percent: Math.round((Number(item.cost) / totalBudget) * 100),
      })),
    ];
  }, [totalBudget, customItems, itinerary]);

  const totalEstimated = budgetBreakdown.reduce((sum, item) => sum + item.cost, 0);
  const budgetUsedPercent = totalBudget > 0 ? Math.round((totalEstimated / totalBudget) * 100) : 0;
  const budgetStatus = budgetUsedPercent <= 90 ? 'green' : budgetUsedPercent <= 100 ? 'yellow' : 'red';
  const statusColors = { green: '#10b981', yellow: '#fbbf24', red: '#ef4444' };

  const addCustomItem = () => {
    if (newItem.category && newItem.cost) {
      setCustomItems([...customItems, newItem]);
      setNewItem({ category: '', cost: '' });

      if (totalEstimated + Number(newItem.cost) > totalBudget) {
        suggestCheaper(newItem.category, Number(newItem.cost));
      }
    }
  };

  const removeCustomItem = (idx) => {
    setCustomItems(customItems.filter((_, i) => i !== idx));
  };

  const suggestCheaper = async (category, cost) => {
    setSuggesting(true);
    const prompt = `The user is over budget on their trip to ${tripData?.destinations?.join(', ')}. They added "${category}" costing ${formatCurrency(cost, currency)}. Suggest a cheaper alternative in 1-2 sentences that saves at least 30%.`;
    const result = await callAIChat(prompt);
    setShowSuggestion(result || `Consider looking for free or discounted alternatives for "${category}" to stay within budget.`);
    setSuggesting(false);
  };

  const handleExportCSV = () => {
    exportBudgetCSV(budgetBreakdown.map(item => ({
      category: item.category,
      cost: item.cost,
      currency,
    })));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">💰 Budget Tracker</h1>
          <p className="text-dark-400 mt-1">{numDays} days • {totalTravelers} travelers • {groupConfig.icon} {groupConfig.label}</p>
        </div>
        <button onClick={handleExportCSV} className="btn-secondary text-sm flex items-center gap-2">
          📥 Export CSV
        </button>
      </div>

      {/* Budget Overview */}
      <div className="glass-card p-6 mb-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-sm text-dark-400">Total Budget</span>
            <div className="text-3xl font-bold font-display">{formatCurrency(totalBudget, currency)}</div>
          </div>
          <div className="text-right">
            <span className="text-sm text-dark-400">Estimated Cost</span>
            <div className="text-3xl font-bold" style={{ color: statusColors[budgetStatus] }}>
              {formatCurrency(totalEstimated, currency)}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden mb-2">
          <div className="h-full rounded-full transition-all duration-500" style={{
            width: `${Math.min(budgetUsedPercent, 100)}%`,
            background: `linear-gradient(90deg, ${statusColors[budgetStatus]}, ${budgetUsedPercent > 100 ? '#ef4444' : statusColors[budgetStatus]}80)`,
          }} />
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-dark-500">{budgetUsedPercent}% used</span>
          <span style={{ color: statusColors[budgetStatus] }}>
            {budgetStatus === 'green' ? '✅ Under Budget' : budgetStatus === 'yellow' ? '⚠️ Near Limit' : '🚨 Over Budget!'}
          </span>
          <span className="text-dark-500">{formatCurrency(Math.max(0, totalBudget - totalEstimated), currency)} remaining</span>
        </div>
      </div>

      {/* Budget Suggestion */}
      {showSuggestion && (
        <div className="glass-card p-4 mb-6 border-l-4 border-amber-500/50 animate-fade-in-up">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="text-2xl">💡</span>
              <div>
                <h4 className="font-medium text-sm text-amber-400">Budget-Saving Suggestion</h4>
                <p className="text-sm text-dark-300 mt-1">{showSuggestion}</p>
              </div>
            </div>
            <button onClick={() => setShowSuggestion(null)} className="text-dark-500 hover:text-dark-300">✕</button>
          </div>
        </div>
      )}

      {/* Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Chart-like breakdown */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="font-display text-lg font-bold mb-4">📊 Cost Breakdown</h3>
          <div className="space-y-3">
            {budgetBreakdown.map((item, i) => (
              <div key={i} className="group">
                <div className="flex justify-between text-sm mb-1">
                  <span>{item.category}</span>
                  <span className="font-medium">{formatCurrency(item.cost, currency)}</span>
                </div>
                <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700 group-hover:opacity-80" style={{
                    width: `${item.percent}%`,
                    background: item.color,
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Formula */}
          <div className="mt-4 pt-4 border-t border-white/5 text-xs text-dark-500 text-center">
            Transport + Accommodation + Food + Activities + 10% Shopping Buffer = Total
          </div>
        </div>

        {/* Per-Person Split */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-display text-lg font-bold mb-4">👥 Per-Person Split</h3>
          <div className="text-center mb-6">
            <div className="text-4xl font-bold gradient-text font-display">
              {formatCurrency(Math.round(totalEstimated / totalTravelers), currency)}
            </div>
            <p className="text-sm text-dark-500 mt-1">per person (estimated)</p>
          </div>

          <div className="space-y-3">
            {budgetBreakdown.map((item, i) => (
              <div key={i} className="flex justify-between text-sm p-2 rounded-lg bg-white/3">
                <span className="text-dark-400">{item.category}</span>
                <span className="font-medium">{formatCurrency(Math.round(item.cost / totalTravelers), currency)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-white/5">
            <div className="grid grid-cols-3 gap-2 text-center">
              {tripData?.adults > 0 && (
                <div className="p-2 bg-white/3 rounded-lg">
                  <div className="text-xs text-dark-500">Adults</div>
                  <div className="font-bold">{tripData.adults}</div>
                </div>
              )}
              {tripData?.kids > 0 && (
                <div className="p-2 bg-white/3 rounded-lg">
                  <div className="text-xs text-dark-500">Kids</div>
                  <div className="font-bold">{tripData.kids}</div>
                </div>
              )}
              {tripData?.seniors > 0 && (
                <div className="p-2 bg-white/3 rounded-lg">
                  <div className="text-xs text-dark-500">Seniors</div>
                  <div className="font-bold">{tripData.seniors}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Expense */}
      <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h3 className="font-display text-lg font-bold mb-4">➕ Add Custom Expense</h3>
        <div className="flex gap-3">
          <input type="text" className="input-styled flex-1" placeholder="Category (e.g., Souvenirs)"
            value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} />
          <input type="number" className="input-styled w-32" placeholder="Cost"
            value={newItem.cost} onChange={e => setNewItem({...newItem, cost: e.target.value})} />
          <button onClick={addCustomItem} className="btn-primary whitespace-nowrap">Add</button>
        </div>
        {customItems.length > 0 && (
          <div className="mt-4 space-y-2">
            {customItems.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/3">
                <span className="text-sm">{item.category}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{formatCurrency(item.cost, currency)}</span>
                  <button onClick={() => removeCustomItem(i)} className="text-rose-400 hover:text-rose-300 text-sm">✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daily Budget */}
      <div className="glass-card p-6 mt-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <h3 className="font-display text-lg font-bold mb-4">📅 Daily Budget Guide</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-xl bg-white/3">
            <div className="text-xs text-dark-500 mb-1">Daily Budget</div>
            <div className="text-xl font-bold gradient-text">{formatCurrency(Math.round(totalBudget / numDays), currency)}</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-white/3">
            <div className="text-xs text-dark-500 mb-1">Daily Food</div>
            <div className="text-xl font-bold text-amber-400">{formatCurrency(Math.round(totalBudget * 0.2 / numDays), currency)}</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-white/3">
            <div className="text-xs text-dark-500 mb-1">Daily Activities</div>
            <div className="text-xl font-bold text-emerald-400">{formatCurrency(Math.round(totalBudget * 0.15 / numDays), currency)}</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-white/3">
            <div className="text-xs text-dark-500 mb-1">Emergency Fund</div>
            <div className="text-xl font-bold text-rose-400">{formatCurrency(Math.round(totalBudget * 0.05), currency)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
