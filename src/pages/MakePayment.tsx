import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner@2.0.3';
import { formatCurrency, generateId } from '../utils/helpers';
import { Loan, Payment } from '../types';
import { ArrowLeft, CreditCard, Smartphone, Building } from 'lucide-react';

interface MakePaymentProps {
  onNavigate: (page: string) => void;
}

export const MakePayment: React.FC<MakePaymentProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [selectedLoan, setSelectedLoan] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [reference, setReference] = useState('');
  const [processing, setProcessing] = useState(false);

  if (!user) return null;

  const loans = storage.getLoansByBorrowerId(user.id);
  const activeLoans = loans.filter(l => l.status === 'active');

  const selectedLoanData = activeLoans.find(l => l.id === selectedLoan);

  // Calculate payment allocation (interest first, then principal)
  const calculatePaymentAllocation = (loan: Loan, paymentAmount: number) => {
    const monthlyInterest = (loan.amount * loan.interestRate / 100) / 12;
    const interestPaid = Math.min(paymentAmount, monthlyInterest);
    const principalPaid = paymentAmount - interestPaid;

    return { interestPaid, principalPaid };
  };

  const handleSubmitPayment = () => {
    if (!selectedLoan || !amount || !paymentMethod) {
      toast.error('Please fill in all required fields');
      return;
    }

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    if (!selectedLoanData) {
      toast.error('Selected loan not found');
      return;
    }

    if (paymentAmount > selectedLoanData.balance) {
      toast.error(`Payment amount cannot exceed outstanding balance of ${formatCurrency(selectedLoanData.balance)}`);
      return;
    }

    setProcessing(true);

    setTimeout(() => {
      const { interestPaid, principalPaid } = calculatePaymentAllocation(selectedLoanData, paymentAmount);

      // Create payment record
      const payment: Payment = {
        id: generateId(),
        loanId: selectedLoan,
        borrowerId: user.id,
        amount: paymentAmount,
        method: paymentMethod,
        status: 'completed',
        transactionId: `TXN-${Date.now()}`,
        createdAt: new Date().toISOString(),
        interestPaid,
        principalPaid,
        reference,
      };

      storage.addPayment(payment);

      // Update loan balance
      const newBalance = selectedLoanData.balance - paymentAmount;
      const updates: any = { balance: newBalance };

      // If fully paid, mark as completed
      if (newBalance <= 0) {
        updates.status = 'completed';
      }

      storage.updateLoan(selectedLoan, updates);

      // Create notification
      storage.addNotification({
        id: generateId(),
        userId: user.id,
        message: `Payment of ${formatCurrency(paymentAmount)} successfully processed for loan ${selectedLoanData.referenceNumber}`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });

      // Add audit log
      storage.addAuditLog({
        id: generateId(),
        action: 'PAYMENT_MADE',
        performedBy: user.id,
        targetId: selectedLoan,
        details: `Payment of ${formatCurrency(paymentAmount)} made on loan ${selectedLoanData.referenceNumber}`,
        createdAt: new Date().toISOString(),
      });

      toast.success('Payment processed successfully!');
      
      // Reset form
      setSelectedLoan('');
      setAmount('');
      setPaymentMethod('');
      setReference('');
      setProcessing(false);

      // Navigate to payment history
      setTimeout(() => {
        onNavigate('payments');
      }, 1500);
    }, 1500);
  };

  // Get lender bank details for the selected loan
  const getLenderBankDetails = () => {
    if (!selectedLoanData) return null;
    
    // In a real system, you would fetch the lender who approved this loan
    // For now, we'll return generic lender bank details
    return {
      bankName: 'First National Bank (FNB)',
      accountNumber: '62749582014',
      accountType: 'Business Savings',
      accountHolder: 'EasyPay Loans (Pty) Ltd',
    };
  };

  const lenderDetails = getLenderBankDetails();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => onNavigate('my-loans')}>
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-3xl mb-2">Make Payment</h1>
          <p className="text-gray-600">Repay your loan</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
              <CardDescription>Enter your payment information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="loan">Select Loan</Label>
                <Select value={selectedLoan} onValueChange={setSelectedLoan}>
                  <SelectTrigger id="loan">
                    <SelectValue placeholder="Choose a loan to pay" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeLoans.length === 0 ? (
                      <div className="p-4 text-sm text-gray-500">No active loans</div>
                    ) : (
                      activeLoans.map(loan => (
                        <SelectItem key={loan.id} value={loan.id}>
                          {loan.referenceNumber} - Balance: {formatCurrency(loan.balance)}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {selectedLoanData && (
                <div className="p-4 bg-blue-50 rounded-lg space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Outstanding Balance:</span>
                    <span className="text-lg">{formatCurrency(selectedLoanData.balance)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Monthly Payment:</span>
                    <span>{formatCurrency(selectedLoanData.monthlyPayment)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Interest Rate:</span>
                    <span>{selectedLoanData.interestRate}%</span>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="amount">Payment Amount (R)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="0"
                  step="0.01"
                />
                {selectedLoanData && amount && parseFloat(amount) > 0 && (
                  <div className="text-sm text-gray-600">
                    {(() => {
                      const paymentAmount = parseFloat(amount);
                      const { interestPaid, principalPaid } = calculatePaymentAllocation(
                        selectedLoanData,
                        paymentAmount
                      );
                      return (
                        <div className="p-3 bg-gray-50 rounded space-y-1">
                          <p>Payment Breakdown:</p>
                          <p>• Interest: {formatCurrency(interestPaid)}</p>
                          <p>• Principal: {formatCurrency(principalPaid)}</p>
                          <p>• Remaining Balance: {formatCurrency(selectedLoanData.balance - paymentAmount)}</p>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="method">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger id="method">
                    <SelectValue placeholder="Choose payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank-transfer">
                      <div className="flex items-center gap-2">
                        <Building size={16} />
                        Bank Transfer/EFT
                      </div>
                    </SelectItem>
                    <SelectItem value="ewallet">
                      <div className="flex items-center gap-2">
                        <Smartphone size={16} />
                        eWallet (FNB/Capitec)
                      </div>
                    </SelectItem>
                    <SelectItem value="cash-deposit">
                      <div className="flex items-center gap-2">
                        <CreditCard size={16} />
                        Cash Deposit
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference">Payment Reference (Optional)</Label>
                <Input
                  id="reference"
                  placeholder="Enter reference number"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>

              <Button
                onClick={handleSubmitPayment}
                disabled={!selectedLoan || !amount || !paymentMethod || processing}
                className="w-full bg-emerald-600 hover:bg-emerald-700"
              >
                {processing ? 'Processing Payment...' : 'Submit Payment'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Payment Instructions */}
        <div className="space-y-6">
          {lenderDetails && selectedLoan && (
            <Card className="border-emerald-200 bg-emerald-50">
              <CardHeader>
                <CardTitle className="text-lg">Bank Details</CardTitle>
                <CardDescription>Make payment to this account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Bank Name</p>
                  <p>{lenderDetails.bankName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Account Number</p>
                  <p className="text-lg">{lenderDetails.accountNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Account Type</p>
                  <p>{lenderDetails.accountType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Account Holder</p>
                  <p>{lenderDetails.accountHolder}</p>
                </div>
                {selectedLoanData && (
                  <div className="pt-3 border-t border-emerald-200">
                    <p className="text-sm text-gray-600">Payment Reference</p>
                    <p className="font-mono">{selectedLoanData.referenceNumber}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-gray-700 mb-2">For Bank Transfer/EFT:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Use the bank details provided</li>
                  <li>Include your loan reference number</li>
                  <li>Payment reflects within 24-48 hours</li>
                </ul>
              </div>
              <div>
                <p className="text-gray-700 mb-2">For eWallet:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Send to cellphone: +27 84 123 4567</li>
                  <li>Use your loan reference</li>
                  <li>Instant confirmation</li>
                </ul>
              </div>
              <div>
                <p className="text-gray-700 mb-2">For Cash Deposit:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Visit any FNB branch</li>
                  <li>Deposit into account above</li>
                  <li>Keep your deposit slip</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-lg">Payment Allocation</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-700 space-y-2">
              <p>Your payment will be allocated as follows:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Interest charges (if any)</li>
                <li>Outstanding principal amount</li>
              </ol>
              <p className="text-xs text-gray-600 pt-2">
                You can pay any amount up to your outstanding balance. The system will automatically calculate the allocation.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
