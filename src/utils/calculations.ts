import { Person, Expense, Settlement, CurrencyRate } from '@/types';

// 通貨レートを取得する関数
export async function fetchCurrencyRates(baseCurrency: string = 'JPY'): Promise<CurrencyRate[]> {
  try {
    const apiBaseUrl = process.env.NEXT_PUBLIC_CURRENCY_API_BASE_URL || 'https://open.er-api.com/v6/latest';
    const response = await fetch(`${apiBaseUrl}/${baseCurrency}`);
    
    if (!response.ok) {
      console.error(`API request failed: ${response.status} ${response.statusText}`);
      return [];
    }
    
    const data = await response.json();
    
    // APIレスポンスの検証
    if (!data || !data.rates || typeof data.rates !== 'object') {
      console.error('Invalid API response format:', data);
      return [];
    }
    
    const rates: CurrencyRate[] = [];
    for (const [currency, rate] of Object.entries(data.rates)) {
      if (typeof rate === 'number' && !isNaN(rate)) {
        rates.push({ currency, rate });
      }
    }
    
    // デフォルトの通貨レートを追加（APIが失敗した場合のフォールバック）
    if (rates.length === 0) {
      console.warn('No valid rates received, using fallback rates');
      rates.push(
        { currency: 'JPY', rate: 1 },
        { currency: 'USD', rate: 0.0067 },
        { currency: 'EUR', rate: 0.0062 },
        { currency: 'GBP', rate: 0.0053 }
      );
    }
    
    return rates;
  } catch (error) {
    console.error('Failed to fetch currency rates:', error);
    
    // エラー時のフォールバックレート
    return [
      { currency: 'JPY', rate: 1 },
      { currency: 'USD', rate: 0.0067 },
      { currency: 'EUR', rate: 0.0062 },
      { currency: 'GBP', rate: 0.0053 }
    ];
  }
}

// 通貨を基準通貨に変換
export function convertToBaseCurrency(
  amount: number,
  fromCurrency: string,
  baseCurrency: string,
  rates: CurrencyRate[]
): number {
  if (fromCurrency === baseCurrency) return amount;
  
  const rate = rates.find(r => r.currency === fromCurrency);
  if (!rate) return amount; // レートが見つからない場合は元の金額を返す
  
  return amount * rate.rate;
}

// 費用精算の計算
export function calculateSettlements(
  people: Person[],
  expenses: Expense[],
  baseCurrency: string = 'JPY',
  rates: CurrencyRate[] = []
): Settlement[] {
  if (people.length === 0 || expenses.length === 0) return [];

  // 各人の支払い総額を計算（基準通貨に変換）
  const personPayments = new Map<string, number>();
  people.forEach(person => personPayments.set(person.id, 0));

  expenses.forEach(expense => {
    const convertedAmount = convertToBaseCurrency(
      expense.amount,
      expense.currency,
      baseCurrency,
      rates
    );
    const current = personPayments.get(expense.paidBy) || 0;
    personPayments.set(expense.paidBy, current + convertedAmount);
  });

  // 総費用を計算
  const totalExpenses = Array.from(personPayments.values()).reduce((sum, amount) => sum + amount, 0);
  const perPersonAmount = totalExpenses / people.length;

  // 各人の差額を計算
  const balances = new Map<string, number>();
  people.forEach(person => {
    const paid = personPayments.get(person.id) || 0;
    balances.set(person.id, paid - perPersonAmount);
  });

  // 精算を計算
  const settlements: Settlement[] = [];
  const sortedBalances = Array.from(balances.entries())
    .sort(([, a], [, b]) => b - a); // 多い順にソート

  let i = 0;
  let j = sortedBalances.length - 1;

  while (i < j) {
    const [debtorId, debtorBalance] = sortedBalances[i];
    const [creditorId, creditorBalance] = sortedBalances[j];

    if (Math.abs(debtorBalance) < 0.01 || Math.abs(creditorBalance) < 0.01) {
      i++;
      j--;
      continue;
    }

    const amount = Math.min(debtorBalance, -creditorBalance);
    
    if (amount > 0.01) {
      settlements.push({
        from: creditorId,
        to: debtorId,
        amount: Math.round(amount * 100) / 100, // 小数点2桁に丸める
        currency: baseCurrency
      });
    }

    sortedBalances[i] = [debtorId, debtorBalance - amount];
    sortedBalances[j] = [creditorId, creditorBalance + amount];

    if (Math.abs(sortedBalances[i][1]) < 0.01) i++;
    if (Math.abs(sortedBalances[j][1]) < 0.01) j--;
  }

  return settlements;
}

// 数値のバリデーション
export function validateAmount(amount: string): boolean {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0 && num <= 1000000; // 100万円まで
}

// 名前のバリデーション
export function validateName(name: string): boolean {
  return name.trim().length > 0 && name.trim().length <= 50;
}
