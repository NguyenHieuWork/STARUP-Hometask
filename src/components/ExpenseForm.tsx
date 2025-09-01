'use client';

import { useState } from 'react';
import { Person } from '@/types';

interface ExpenseFormProps {
  people: Person[];
  onAddExpense: (description: string, amount: string, currency: string, paidBy: string) => void;
  baseCurrency: string;
  onBaseCurrencyChange: (currency: string) => void;
  isLoading: boolean;
}

const CURRENCIES = [
  { code: 'JPY', symbol: '¥', name: '日本円' },
  { code: 'USD', symbol: '$', name: '米ドル' },
  { code: 'EUR', symbol: '€', name: 'ユーロ' },
  { code: 'GBP', symbol: '£', name: 'ポンド' },
  { code: 'CNY', symbol: '¥', name: '人民元' },
  { code: 'KRW', symbol: '₩', name: '韓国ウォン' },
  { code: 'THB', symbol: '฿', name: 'タイバーツ' },
  { code: 'SGD', symbol: 'S$', name: 'シンガポールドル' },
];

export default function ExpenseForm({
  people,
  onAddExpense,
  baseCurrency,
  onBaseCurrencyChange,
  isLoading
}: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(baseCurrency);
  const [paidBy, setPaidBy] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!description.trim()) {
      setError('費用の説明を入力してください');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('有効な金額を入力してください');
      return;
    }

    if (!paidBy) {
      setError('支払い者を選択してください');
      return;
    }

    if (parseFloat(amount) > 1000000) {
      setError('金額は100万円以下で入力してください');
      return;
    }

    onAddExpense(description, amount, currency, paidBy);
    setDescription('');
    setAmount('');
    setPaidBy('');
  };

  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    if (newCurrency !== baseCurrency) {
      onBaseCurrencyChange(newCurrency);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          費用の説明
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="例: ホテル代、食事代、交通費"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
          maxLength={100}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            金額
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            min="0"
            step="0.01"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            通貨
          </label>
          <select
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
          >
            {CURRENCIES.map(curr => (
              <option key={curr.code} value={curr.code}>
                {curr.code} ({curr.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          支払い者
        </label>
        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
        >
          <option value="">支払い者を選択</option>
          {people.map(person => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full cursor-pointer bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {isLoading ? '通貨レート更新中...' : '費用を追加'}
      </button>
    </form>
  );
}
