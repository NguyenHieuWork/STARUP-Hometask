'use client';

import { useState, useEffect } from 'react';
import { Person, Expense, Settlement, CurrencyRate } from '@/types';
import { calculateSettlements, fetchCurrencyRates, validateAmount, validateName } from '@/utils/calculations';
import PersonForm from '@/components/PersonForm';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import SettlementSummary from '@/components/SettlementSummary';
import TripOverview from '@/components/TripOverview';

export default function Home() {
  const [people, setPeople] = useState<Person[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [currencyRates, setCurrencyRates] = useState<CurrencyRate[]>([]);
  const [baseCurrency, setBaseCurrency] = useState<string>('JPY');
  const [isLoading, setIsLoading] = useState(false);

  // 通貨レートを取得
  useEffect(() => {
    const loadCurrencyRates = async () => {
      setIsLoading(true);
      try {
        const rates = await fetchCurrencyRates(baseCurrency);
        setCurrencyRates(rates);
      } catch (error) {
        console.error('Failed to load currency rates:', error);
        // エラーが発生してもアプリケーションは動作し続ける
      } finally {
        setIsLoading(false);
      }
    };

    loadCurrencyRates();
  }, [baseCurrency]);

  // 精算を計算
  useEffect(() => {
    if (people.length > 0 && expenses.length > 0) {
      const newSettlements = calculateSettlements(people, expenses, baseCurrency, currencyRates);
      setSettlements(newSettlements);
    } else {
      setSettlements([]);
    }
  }, [people, expenses, baseCurrency, currencyRates]);

  // 人を追加
  const addPerson = (name: string) => {
    if (!validateName(name)) return;
    
    const newPerson: Person = {
      id: Date.now().toString(),
      name: name.trim()
    };
    setPeople(prev => [...prev, newPerson]);
  };

  // 人を削除
  const removePerson = (id: string) => {
    setPeople(prev => prev.filter(p => p.id !== id));
    setExpenses(prev => prev.filter(e => e.paidBy !== id));
  };

  // 費用を追加
  const addExpense = (description: string, amount: string, currency: string, paidBy: string) => {
    if (!validateAmount(amount)) return;
    
    const newExpense: Expense = {
      id: Date.now().toString(),
      description: description.trim(),
      amount: parseFloat(amount),
      currency,
      paidBy,
      date: new Date()
    };
    setExpenses(prev => [...prev, newExpense]);
  };

  // 費用を削除
  const removeExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  // 基準通貨を変更
  const handleBaseCurrencyChange = async (newCurrency: string) => {
    setBaseCurrency(newCurrency);
    setIsLoading(true);
    const rates = await fetchCurrencyRates(newCurrency);
    setCurrencyRates(rates);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            旅行費用精算アプリ
          </h1>
          <p className="text-gray-600">
            友人との旅行費用を簡単に精算しましょう
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左側: 参加者と費用の管理 */}
          <div className="space-y-6">
            {/* 参加者管理 */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                旅行参加者
              </h2>
              <PersonForm onAddPerson={addPerson} />
              <div className="mt-4">
                {people.map(person => (
                  <div key={person.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
                    <span className="font-medium text-gray-700">{person.name}</span>
                    <button
                      onClick={() => removePerson(person.id)}
                      className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded cursor-pointer"
                    >
                      削除
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 費用追加 */}
            {people.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  費用を追加
                </h2>
                <ExpenseForm
                  people={people}
                  onAddExpense={addExpense}
                  baseCurrency={baseCurrency}
                  onBaseCurrencyChange={handleBaseCurrencyChange}
                  isLoading={isLoading}
                />
              </div>
            )}

            {/* 費用一覧 */}
            {expenses.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  費用一覧
                </h2>
                <ExpenseList
                  expenses={expenses}
                  people={people}
                  onRemoveExpense={removeExpense}
                />
              </div>
            )}
          </div>

          {/* 右側: 精算結果と概要 */}
          <div className="space-y-6">
            {/* 旅行概要 */}
            {people.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  旅行概要
                </h2>
                <TripOverview
                  people={people}
                  expenses={expenses}
                  baseCurrency={baseCurrency}
                  currencyRates={currencyRates}
                />
              </div>
            )}

            {/* 精算結果 */}
            {settlements.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  精算結果
                </h2>
                <SettlementSummary
                  settlements={settlements}
                  people={people}
                  baseCurrency={baseCurrency}
                />
              </div>
            )}

            {/* 初期状態のメッセージ */}
            {people.length === 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  始めましょう！
                </h3>
                <p className="text-gray-600">
                  まずは旅行参加者を追加してください
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
