'use client';

import { Person, Expense} from '@/types';

interface ExpenseListProps {
  expenses: Expense[];
  people: Person[];
  onRemoveExpense: (id: string) => void;
}

const CURRENCY_SYMBOLS: { [key: string]: string } = {
  JPY: '¥',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CNY: '¥',
  KRW: '₩',
  THB: '฿',
  SGD: 'S$',
};

export default function ExpenseList({ expenses, people, onRemoveExpense }: ExpenseListProps) {
  const getPersonName = (id: string) => {
    return people.find(p => p.id === id)?.name || '不明';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    return `${symbol}${amount.toLocaleString()}`;
  };

  if (expenses.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        まだ費用が追加されていません
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {expenses.map(expense => (
        <div
          key={expense.id}
          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
        >
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h4 className="font-medium text-gray-800">
                {expense.description}
              </h4>
              <span className="text-sm text-gray-500">
                {formatDate(expense.date)}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
              <span>
                支払い者: <span className="font-medium">{getPersonName(expense.paidBy)}</span>
              </span>
              <span className="font-semibold text-lg text-green-600">
                {formatAmount(expense.amount, expense.currency)}
              </span>
            </div>
          </div>
          
          <button
            onClick={() => onRemoveExpense(expense.id)}
            className="ml-4 text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors duration-200 cursor-pointer"
            title="削除"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      ))}
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <div className="text-sm text-blue-800">
          <span className="font-medium">総費用:</span>{' '}
          {expenses.reduce((total, expense) => total + expense.amount, 0).toLocaleString()}円
          {' '}({expenses.length}件)
        </div>
      </div>
    </div>
  );
}
