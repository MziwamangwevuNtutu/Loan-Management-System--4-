import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'sonner@2.0.3';
import { formatCurrency, formatDate, generateId, generateTransactionId } from '../utils/helpers';
import { Loan, Payment } from '../types';
import { Calendar, FileText, CreditCard, CheckCircle } from 'lucide-react';

interface MyLoansProps {
  onNavigate?: (page: string) => void;
}

export const MyLoans: React.FC<MyLoansProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [loans, setLoans] = useState<Loan[]>([]);

  useEffect(() => {
    const fetchLoans = async () => {
      if (user) {
        try {
          const response = await fetch(`http://localhost:5000/api/loans/${user.id}`);
          if (response.ok) {
            const data = await response.json();
            setLoans(data.loans);
          } else {
            console.error('Failed to fetch loans');
            setLoans([]);
          }
        } catch (error) {
          console.error('Error fetching loans:', error);
          setLoans([]);
        }
      }
    };

    fetchLoans();
  }, [user]);

  if (!user) return null;

  const activeLoans = loans.filter(l => l.status === 'active');
  const pendingLoans = loans.filter(l => l.status === 'pending');
  const approvedLoans = loans.filter(l => l.status === 'approved');
  const rejectedLoans = loans.filter(l => l.status === 'rejected');
  const completedLoans = loans.filter(l => l.status === 'completed');

  const handlePayment = () => {
    if (!selectedLoan || !paymentAmount) {
      toast.error('Please enter a payment amount');
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (amount <= 0 || amount > selectedLoan.balance) {
      toast.error('Invalid payment amount');
      return;
    }

    setProcessing(true);

    setTimeout(() => {
      // Create payment record
      const payment: Payment = {
        id: generateId(),
        loanId: selectedLoan.id,
        borrowerId: user.id,
        amount,
        method: paymentMethod,
        status: 'completed',
        transactionId: generateTransactionId(),
        createdAt: new Date().toISOString(),
      };

      storage.addPayment(payment);

      // Update loan balance
      const newBalance = selectedLoan.balance - amount;
      const updates: Partial<Loan> = {
        balance: newBalance,
      };

      // If fully paid, mark as completed
      if (newBalance <= 0) {
        updates.status = 'completed';
      }

      storage.updateLoan(selectedLoan.id, updates);

      // Add notification
      storage.addNotification({
        id: generateId(),
        userId: user.id,
        message: `Payment of ${formatCurrency(amount)} received for loan ${selectedLoan.referenceNumber}. Transaction ID: ${payment.transactionId}`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });

      // Add audit log
      storage.addAuditLog({
        id: generateId(),
        action: 'PAYMENT_RECEIVED',
        performedBy: user.id,
        targetId: selectedLoan.id,
        details: `Payment of ${amount} for loan ${selectedLoan.referenceNumber}`,
        createdAt: new Date().toISOString(),
      });

      toast.success(`Payment successful! Transaction ID: ${payment.transactionId}`);
      setShowPaymentDialog(false);
      setPaymentAmount('');
      setSelectedLoan(null);
      setProcessing(false);
      
      // Reload loans to show updated balances
      setLoans(storage.getLoansByBorrowerId(user.id));
    }, 1500);
  };

  const openPaymentDialog = (loan: Loan) => {
    setSelectedLoan(loan);
    setPaymentAmount(loan.monthlyPayment.toString());
    setShowPaymentDialog(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">My Loans</h1>
        <p className="text-gray-600">Manage your loan accounts and make payments</p>
      </div>

      {/* Active Loans */}
      {activeLoans.length > 0 && (
        <div>
          <h2 className="text-xl mb-4">Active Loans</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeLoans.map((loan) => {
              const progress = ((loan.amount - loan.balance) / loan.amount) * 100;
              const payments = storage.getPaymentsByLoanId(loan.id);
              const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

              return (
                <Card key={loan.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="capitalize">{loan.loanType} Loan</CardTitle>
                        <CardDescription>{loan.referenceNumber}</CardDescription>
                      </div>
                      <Badge className="bg-green-600">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Loan Amount</p>
                        <p>{formatCurrency(loan.amount)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Balance</p>
                        <p>{formatCurrency(loan.balance)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Monthly Payment</p>
                        <p>{formatCurrency(loan.monthlyPayment)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Interest Rate</p>
                        <p>{loan.interestRate}%</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Repayment Progress</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} />
                      <p className="text-sm text-gray-600">
                        {formatCurrency(totalPaid)} of {formatCurrency(loan.totalRepayment)} paid
                      </p>
                    </div>

                    {loan.nextDueDate && (
                      <div className="p-3 bg-amber-50 rounded-lg flex items-center gap-2">
                        <Calendar className="text-amber-600" size={20} />
                        <div>
                          <p className="text-sm">Next Payment Due</p>
                          <p className="text-sm">{formatDate(loan.nextDueDate)}</p>
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={() => openPaymentDialog(loan)}
                      className="w-full bg-gradient-to-r from-blue-900 to-emerald-600"
                    >
                      <CreditCard className="mr-2" size={18} />
                      Make Payment
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Pending Loans */}
      {pendingLoans.length > 0 && (
        <div>
          <h2 className="text-xl mb-4">Pending Applications</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pendingLoans.map((loan) => (
              <Card key={loan.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="capitalize">{loan.loanType} Loan</CardTitle>
                      <CardDescription>{loan.referenceNumber}</CardDescription>
                    </div>
                    <Badge className="bg-amber-500">Pending</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Requested Amount</p>
                      <p>{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Applied On</p>
                      <p>{formatDate(loan.createdAt)}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-900">
                      Your application is under review. We will notify you within 2-3 working days.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Approved Loans */}
      {approvedLoans.length > 0 && (
        <div>
          <h2 className="text-xl mb-4">Approved Loans</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {approvedLoans.map((loan) => (
              <Card key={loan.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="capitalize">{loan.loanType} Loan</CardTitle>
                      <CardDescription>{loan.referenceNumber}</CardDescription>
                    </div>
                    <Badge className="bg-green-600">Approved</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Approved Amount</p>
                      <p>{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Approved On</p>
                      <p>{formatDate(loan.approvedAt)}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <p className="text-sm text-green-900">
                      Congratulations! Your loan has been approved and will be disbursed to your account within 1-2 business days.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Rejected Loans */}
      {rejectedLoans.length > 0 && (
        <div>
          <h2 className="text-xl mb-4">Rejected Applications</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {rejectedLoans.map((loan) => (
              <Card key={loan.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="capitalize">{loan.loanType} Loan</CardTitle>
                      <CardDescription>{loan.referenceNumber}</CardDescription>
                    </div>
                    <Badge className="bg-red-600">Rejected</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Requested Amount</p>
                      <p>{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Rejected On</p>
                      <p>{formatDate(loan.approvedAt)}</p>
                    </div>
                  </div>
                  {loan.rejectionReason && (
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-900">
                        <strong>Reason for Rejection:</strong> {loan.rejectionReason}
                      </p>
                    </div>
                  )}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-900">
                      You can apply for a new loan or contact support for more information.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Completed Loans */}
      {completedLoans.length > 0 && (
        <div>
          <h2 className="text-xl mb-4">Completed Loans</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {completedLoans.map((loan) => (
              <Card key={loan.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="capitalize">{loan.loanType} Loan</CardTitle>
                      <CardDescription>{loan.referenceNumber}</CardDescription>
                    </div>
                    <Badge className="bg-gray-600">Completed</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Loan Amount</p>
                      <p>{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Repaid</p>
                      <p>{formatCurrency(loan.totalRepayment)}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <p className="text-sm text-green-900">Loan fully repaid</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeLoans.length === 0 && pendingLoans.length === 0 && approvedLoans.length === 0 && rejectedLoans.length === 0 && completedLoans.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="text-gray-600 mb-4">You don't have any loans yet</p>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => onNavigate && onNavigate('apply-loan')}
            >
              Apply for Your First Loan
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make a Payment</DialogTitle>
            <DialogDescription>
              {selectedLoan && `Loan: ${selectedLoan.referenceNumber}`}
            </DialogDescription>
          </DialogHeader>
          {selectedLoan && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Outstanding Balance</span>
                  <span>{formatCurrency(selectedLoan.balance)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Monthly Payment</span>
                  <span>{formatCurrency(selectedLoan.monthlyPayment)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentAmount">Payment Amount (ZAR) <span className="text-red-500">*</span></Label>
                <Input
                  id="paymentAmount"
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  max={selectedLoan.balance}
                  min="0"
                  step="0.01"
                />
                <p className="text-sm text-gray-600">
                  Maximum: {formatCurrency(selectedLoan.balance)}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="credit_card">Credit Card</SelectItem>
                    <SelectItem value="debit_card">Debit Card</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowPaymentDialog(false)}
                  className="flex-1"
                  disabled={processing}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePayment}
                  className="flex-1 bg-gradient-to-r from-blue-900 to-emerald-600"
                  disabled={processing}
                >
                  {processing ? 'Processing...' : 'Pay Now'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
