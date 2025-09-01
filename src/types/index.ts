export interface Person {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  currency: string;
  paidBy: string; // Person ID
  date: Date;
}

export interface Settlement {
  from: string; // Person ID
  to: string; // Person ID
  amount: number;
  currency: string;
}

export interface CurrencyRate {
  currency: string;
  rate: number;
}

export interface TripSummary {
  totalExpenses: number;
  baseCurrency: string;
  perPersonAmount: number;
  settlements: Settlement[];
}
