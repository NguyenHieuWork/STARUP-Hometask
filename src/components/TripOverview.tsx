'use client';

import { Person, Expense, CurrencyRate } from '@/types';
import { convertToBaseCurrency } from '@/utils/calculations';

interface TripOverviewProps {
  people: Person[];
  expenses: Expense[];
  baseCurrency: string;
  currencyRates: CurrencyRate[];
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

export default function TripOverview({
  people,
  expenses,
  baseCurrency,
  currencyRates
}: TripOverviewProps) {
  const formatAmount = (amount: number, currency: string) => {
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    return `${symbol}${amount.toLocaleString()}`;
  };

  // 各人の支払い総額を計算
  const personPayments = new Map<string, { total: number; count: number }>();
  people.forEach(person => {
    personPayments.set(person.id, { total: 0, count: 0 });
  });

  expenses.forEach(expense => {
    const convertedAmount = convertToBaseCurrency(
      expense.amount,
      expense.currency,
      baseCurrency,
      currencyRates
    );
    const current = personPayments.get(expense.paidBy);
    if (current) {
      current.total += convertedAmount;
      current.count += 1;
    }
  });

  // 総費用を計算
  const totalExpenses = Array.from(personPayments.values())
    .reduce((sum, { total }) => sum + total, 0);
  
  const perPersonAmount = people.length > 0 ? totalExpenses / people.length : 0;

  // 各人の差額を計算
  const balances = new Map<string, number>();
  people.forEach(person => {
    const paid = personPayments.get(person.id)?.total || 0;
    balances.set(person.id, paid - perPersonAmount);
  });

  return (
    <div className="space-y-4">
      {/* 基本情報 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-sm text-blue-600 font-medium">参加者数</div>
          <div className="text-2xl font-bold text-blue-800">{people.length}人</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-sm text-green-600 font-medium">費用件数</div>
          <div className="text-2xl font-bold text-green-800">{expenses.length}件</div>
        </div>
      </div>

      {/* 総費用 */}
      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
        <div className="text-sm text-purple-600 font-medium">総費用 ({baseCurrency})</div>
        <div className="text-3xl font-bold text-purple-800">
          {formatAmount(totalExpenses, baseCurrency)}
        </div>
        <div className="text-sm text-purple-600 mt-1">
          1人あたり: {formatAmount(perPersonAmount, baseCurrency)}
        </div>
      </div>

      {/* 各人の支払い状況 */}
      <div>
        <h4 className="text-lg font-semibold text-gray-800 mb-3">各人の支払い状況</h4>
        <div className="space-y-2">
          {people.map(person => {
            const payment = personPayments.get(person.id);
            const balance = balances.get(person.id) || 0;
            const paid = payment?.total || 0;
            const count = payment?.count || 0;
            
            return (
              <div
                key={person.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-800">{person.name}</div>
                  <div className="text-sm text-gray-600">
                    支払い: {count}件, 合計: {formatAmount(paid, baseCurrency)}
                  </div>
                </div>
                <div className={`text-right ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <div className="font-semibold">
                    {balance >= 0 ? '+' : ''}{formatAmount(Math.abs(balance), baseCurrency)}
                  </div>
                  <div className="text-xs">
                    {balance >= 0 ? '受け取り' : '支払い'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 通貨別集計 */}
      {expenses.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-800 mb-3">通貨別集計</h4>
          <div className="space-y-2">
            {Array.from(
              expenses.reduce((acc, expense) => {
                acc.set(expense.currency, (acc.get(expense.currency) || 0) + expense.amount);
                return acc;
              }, new Map<string, number>())
            ).map(([currency, total]) => (
              <div
                key={currency}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <span className="font-medium text-gray-700">{currency}</span>
                <span className="font-semibold text-gray-800">
                  {formatAmount(total, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
