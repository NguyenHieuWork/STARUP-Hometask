'use client';

import { Person, Settlement } from '@/types';

interface SettlementSummaryProps {
  settlements: Settlement[];
  people: Person[];
  baseCurrency: string;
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

export default function SettlementSummary({
  settlements,
  people,
  baseCurrency
}: SettlementSummaryProps) {
  const getPersonName = (id: string) => {
    return people.find(p => p.id === id)?.name || '不明';
  };

  const formatAmount = (amount: number, currency: string) => {
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    return `${symbol}${amount.toLocaleString()}`;
  };

  if (settlements.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-4xl mb-2">🎉</div>
        <p>完璧です！費用が均等に分担されています。</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 精算サマリー */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border border-green-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-800 mb-2">
            精算が必要な金額
          </div>
          <div className="text-3xl font-bold text-green-700">
            {formatAmount(
              settlements.reduce((total, settlement) => total + settlement.amount, 0),
              baseCurrency
            )}
          </div>
          <div className="text-sm text-green-600 mt-1">
            {settlements.length}件の精算が必要
          </div>
        </div>
      </div>

      {/* 精算詳細 */}
      <div>
        <h4 className="text-lg font-semibold text-gray-800 mb-3">精算詳細</h4>
        <div className="space-y-3">
          {settlements.map((settlement, index) => (
            <div
              key={index}
              className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {getPersonName(settlement.from).charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">
                      {getPersonName(settlement.from)}
                    </div>
                    <div className="text-sm text-gray-500">支払い</div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {formatAmount(settlement.amount, settlement.currency)}
                  </div>
                  <div className="text-xs text-gray-500">支払い</div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-semibold">
                      {getPersonName(settlement.to).charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">
                      {getPersonName(settlement.to)}
                    </div>
                    <div className="text-sm text-gray-500">受け取り</div>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-100 text-center">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{getPersonName(settlement.from)}</span>
                  {' → '}
                  <span className="font-medium">{getPersonName(settlement.to)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 精算のヒント */}
      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
        <div className="flex items-start gap-3">
          <div className="text-yellow-600 text-xl">💡</div>
          <div>
            <h5 className="font-medium text-yellow-800 mb-1">精算のヒント</h5>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• 最も多く支払った人から、最も少なく支払った人へ精算します</li>
              <li>• 精算後は全員の支払い額が均等になります</li>
              <li>• 複数の通貨がある場合は、基準通貨に変換して計算しています</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
