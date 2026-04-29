import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { calculateLoanDetails, formatCurrency, getLoanTypeInterestRate } from '../utils/helpers';
import { Calculator, Calendar, Percent, TrendingUp } from 'lucide-react';
import { Progress } from '../components/ui/progress';

export const LoanCalculator: React.FC = () => {
  const [amount, setAmount] = useState('10000');
  const [loanType, setLoanType] = useState('personal');
  const [termMonths, setTermMonths] = useState('12');
  const [customRate, setCustomRate] = useState('');
  
  const interestRate = customRate ? parseFloat(customRate) : getLoanTypeInterestRate(loanType);
  const loanAmount = parseFloat(amount) || 0;
  const term = parseInt(termMonths) || 12;

  const details = calculateLoanDetails(loanAmount, interestRate, term);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Loan Calculator</h1>
        <p className="text-gray-600">Calculate your monthly payments and total costs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calculator Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="text-blue-900" />
              Loan Details
            </CardTitle>
            <CardDescription>Enter your loan information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="loanType">Loan Type</Label>
              <Select value={loanType} onValueChange={setLoanType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal Loan (12.5% APR)</SelectItem>
                  <SelectItem value="business">Business Loan (10.0% APR)</SelectItem>
                  <SelectItem value="education">Education Loan (8.5% APR)</SelectItem>
                  <SelectItem value="home">Home Loan (7.0% APR)</SelectItem>
                  <SelectItem value="auto">Auto Loan (9.0% APR)</SelectItem>
                  <SelectItem value="emergency">Emergency Loan (15.0% APR)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Loan Amount (ZAR)</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1000"
                max="1000000"
                step="1000"
              />
              <input
                type="range"
                min="1000"
                max="100000"
                step="1000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="term">Repayment Term</Label>
              <Select value={termMonths} onValueChange={setTermMonths}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6">6 Months</SelectItem>
                  <SelectItem value="12">12 Months</SelectItem>
                  <SelectItem value="24">24 Months</SelectItem>
                  <SelectItem value="36">36 Months</SelectItem>
                  <SelectItem value="48">48 Months</SelectItem>
                  <SelectItem value="60">60 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customRate">Custom Interest Rate (Optional)</Label>
              <Input
                id="customRate"
                type="number"
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                placeholder={`Default: ${interestRate}%`}
                min="0"
                max="30"
                step="0.1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-r from-blue-900 to-emerald-600 text-white">
            <CardHeader>
              <CardDescription className="text-blue-100">Monthly Payment</CardDescription>
              <CardTitle className="text-4xl">{formatCurrency(details.monthlyPayment)}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-sm text-gray-600">Total Repayment</p>
                    <p className="text-xl">{formatCurrency(details.totalRepayment)}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Percent className="text-amber-600" size={24} />
                  <div>
                    <p className="text-sm text-gray-600">Total Interest</p>
                    <p className="text-xl">{formatCurrency(details.totalInterest)}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <TrendingUp className="text-emerald-600" size={24} />
                  <div>
                    <p className="text-sm text-gray-600">Interest Rate</p>
                    <p className="text-xl">{interestRate}% APR</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Calendar className="text-purple-600" size={24} />
                  <div>
                    <p className="text-sm text-gray-600">Loan Term</p>
                    <p className="text-xl">{termMonths} Months</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Breakdown</CardTitle>
          <CardDescription>How your payment is allocated</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span>Principal Amount</span>
                <span>{formatCurrency(loanAmount)}</span>
              </div>
              <Progress value={(loanAmount / details.totalRepayment) * 100} className="h-3" />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span>Total Interest</span>
                <span>{formatCurrency(details.totalInterest)}</span>
              </div>
              <Progress value={(details.totalInterest / details.totalRepayment) * 100} className="h-3 [&>div]:bg-amber-500" />
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="mb-3">Key Metrics</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-600">Loan Amount</p>
                <p>{formatCurrency(loanAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Interest Rate</p>
                <p>{interestRate}%</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Term</p>
                <p>{termMonths} months</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Cost</p>
                <p>{formatCurrency(details.totalRepayment)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amortization Schedule Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Amortization Schedule (First 6 Months)</CardTitle>
          <CardDescription>See how your loan balance decreases over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Month</th>
                  <th className="text-right p-2">Payment</th>
                  <th className="text-right p-2">Principal</th>
                  <th className="text-right p-2">Interest</th>
                  <th className="text-right p-2">Balance</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: Math.min(6, term) }).map((_, index) => {
                  const monthlyRate = interestRate / 100 / 12;
                  const remainingBalance = loanAmount * Math.pow(1 + monthlyRate, index + 1) - details.monthlyPayment * ((Math.pow(1 + monthlyRate, index + 1) - 1) / monthlyRate);
                  const interestPayment = (index === 0 ? loanAmount : loanAmount * Math.pow(1 + monthlyRate, index) - details.monthlyPayment * ((Math.pow(1 + monthlyRate, index) - 1) / monthlyRate)) * monthlyRate;
                  const principalPayment = details.monthlyPayment - interestPayment;

                  return (
                    <tr key={index} className="border-b">
                      <td className="p-2">{index + 1}</td>
                      <td className="text-right p-2">{formatCurrency(details.monthlyPayment)}</td>
                      <td className="text-right p-2">{formatCurrency(principalPayment)}</td>
                      <td className="text-right p-2">{formatCurrency(interestPayment)}</td>
                      <td className="text-right p-2">{formatCurrency(Math.max(0, remainingBalance))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
