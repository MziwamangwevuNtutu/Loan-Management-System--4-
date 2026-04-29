import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../utils/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Progress } from '../components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner@2.0.3';
import {
  generateId,
  generateLoanReference,
  calculateLoanDetails,
  fileToBase64,
  getLoanTypeInterestRate,
  formatCurrency,
} from '../utils/helpers';
import { Loan, Document } from '../types';
import { Upload, FileCheck, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';

interface ApplyLoanProps {
  onNavigate: (page: string) => void;
}

export const ApplyLoan: React.FC<ApplyLoanProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Form data
  const [loanType, setLoanType] = useState('');
  const [amount, setAmount] = useState('');
  const [termMonths, setTermMonths] = useState('12');
  const [purpose, setPurpose] = useState('');
  
  // Payment details
  const [accountHolder, setAccountHolder] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountType, setAccountType] = useState('');
  
  // Documents
  const [idDoc, setIdDoc] = useState<File | null>(null);
  const [payslipDoc, setPayslipDoc] = useState<File | null>(null);
  const [proofDoc, setProofDoc] = useState<File | null>(null);

  if (!user) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'id' | 'payslip' | 'proof') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    if (type === 'id') setIdDoc(file);
    else if (type === 'payslip') setPayslipDoc(file);
    else if (type === 'proof') setProofDoc(file);
  };

  const handleSubmit = async () => {
    if (!termsAccepted) {
      toast.error('Please accept the terms and conditions to proceed');
      return;
    }

    if (!loanType || !amount || !purpose || !idDoc || !payslipDoc || !proofDoc) {
      toast.error('Please fill all required fields and upload all documents');
      return;
    }

    if (!accountHolder || !bankName || !accountNumber || !accountType) {
      toast.error('Please fill in your payment details');
      return;
    }

    setLoading(true);

    try {
      const loanAmount = parseFloat(amount);
      const term = parseInt(termMonths);
      const interestRate = getLoanTypeInterestRate(loanType);

      // Submit loan application to backend
      const loanResponse = await fetch('http://localhost:5000/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          borrowerId: user.id,
          loanType,
          amount: loanAmount,
          purpose,
          interestRate,
          termMonths: term,
          accountHolder,
          bankName,
          accountNumber,
          accountType,
        }),
      });

      if (!loanResponse.ok) {
        throw new Error('Failed to submit loan application');
      }

      const loanData = await loanResponse.json();
      const loanId = loanData.loanId;

      // Upload documents
      const documents = [
        { file: idDoc, type: 'id' as const },
        { file: payslipDoc, type: 'payslip' as const },
        { file: proofDoc, type: 'proofOfResidence' as const },
      ];

      for (const doc of documents) {
        const fileData = await fileToBase64(doc.file);
        const docResponse = await fetch('http://localhost:5000/api/documents', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            loanId,
            type: doc.type,
            fileName: doc.file.name,
            fileData,
          }),
        });

        if (!docResponse.ok) {
          throw new Error(`Failed to upload ${doc.type} document`);
        }
      }

      toast.success(`Loan application submitted! Reference: ${loanData.referenceNumber || 'LN' + Date.now()}`);

      setTimeout(() => {
        onNavigate('my-loans');
      }, 2000);
    } catch (error) {
      toast.error('Failed to submit loan application');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loanDetails = amount && loanType 
    ? calculateLoanDetails(parseFloat(amount), getLoanTypeInterestRate(loanType), parseInt(termMonths))
    : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Button variant="ghost" onClick={() => onNavigate('dashboard')}>
          <ArrowLeft className="mr-2" size={18} />
          Back to Dashboard
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Apply for a Loan</CardTitle>
          <CardDescription>Complete the application form to get started</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex justify-between mb-4">
            <div className={`flex flex-col items-center ${step >= 1 ? 'text-emerald-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>
                1
              </div>
              <span className="text-sm mt-2">Loan Details</span>
            </div>
            <div className={`flex-1 h-1 self-center mx-4 ${step >= 2 ? 'bg-emerald-600' : 'bg-gray-200'}`} />
            <div className={`flex flex-col items-center ${step >= 2 ? 'text-emerald-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>
                2
              </div>
              <span className="text-sm mt-2">Payment Details</span>
            </div>
            <div className={`flex-1 h-1 self-center mx-4 ${step >= 3 ? 'bg-emerald-600' : 'bg-gray-200'}`} />
            <div className={`flex flex-col items-center ${step >= 3 ? 'text-emerald-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>
                3
              </div>
              <span className="text-sm mt-2">Documents</span>
            </div>
            <div className={`flex-1 h-1 self-center mx-4 ${step >= 4 ? 'bg-emerald-600' : 'bg-gray-200'}`} />
            <div className={`flex flex-col items-center ${step >= 4 ? 'text-emerald-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 4 ? 'bg-emerald-600 text-white' : 'bg-gray-200'}`}>
                4
              </div>
              <span className="text-sm mt-2">Review & Submit</span>
            </div>
          </div>

          <Progress value={(step / 4) * 100} className="mb-6" />

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="loanType">Loan Type</Label>
                <Select value={loanType} onValueChange={setLoanType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select loan type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Personal Loan</SelectItem>
                    <SelectItem value="business">Business Loan</SelectItem>
                    <SelectItem value="education">Education Loan</SelectItem>
                    <SelectItem value="home">Home Loan</SelectItem>
                    <SelectItem value="vehicle">Vehicle Loan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="amount">Loan Amount (ZAR)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="e.g., 50000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="term">Loan Term (Months)</Label>
                <Select value={termMonths} onValueChange={setTermMonths}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="6">6 months</SelectItem>
                    <SelectItem value="12">12 months</SelectItem>
                    <SelectItem value="24">24 months</SelectItem>
                    <SelectItem value="36">36 months</SelectItem>
                    <SelectItem value="48">48 months</SelectItem>
                    <SelectItem value="60">60 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="purpose">Purpose of Loan</Label>
                <Textarea
                  id="purpose"
                  placeholder="Please describe the purpose of this loan"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  rows={4}
                />
              </div>

              {loanDetails && (
                <Card className="bg-emerald-50 border-emerald-200">
                  <CardContent className="pt-6">
                    <h3 className="mb-3">Estimated Loan Summary</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Estimated Monthly Payment:</span>
                        <span>{formatCurrency(loanDetails.monthlyPayment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Repayment:</span>
                        <span>{formatCurrency(loanDetails.totalRepayment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Interest:</span>
                        <span>{formatCurrency(loanDetails.totalInterest)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button 
                onClick={() => setStep(2)} 
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                disabled={!loanType || !amount || !purpose}
              >
                Next: Payment Details
                <ArrowRight className="ml-2" size={18} />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 mb-4">
                Provide your bank account details where approved loan funds will be deposited
              </p>

              <div>
                <Label htmlFor="accountHolder">Account Holder Name</Label>
                <Input
                  id="accountHolder"
                  placeholder="Full name as per bank account"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="bankName">Bank Name</Label>
                <Select value={bankName} onValueChange={setBankName}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your bank" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="absa">ABSA</SelectItem>
                    <SelectItem value="fnb">FNB</SelectItem>
                    <SelectItem value="standard">Standard Bank</SelectItem>
                    <SelectItem value="nedbank">Nedbank</SelectItem>
                    <SelectItem value="capitec">Capitec</SelectItem>
                    <SelectItem value="investec">Investec</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  placeholder="Enter account number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="accountType">Account Type</Label>
                <Select value={accountType} onValueChange={setAccountType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cheque">Cheque/Current Account</SelectItem>
                    <SelectItem value="savings">Savings Account</SelectItem>
                    <SelectItem value="transmission">Transmission Account</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  <ArrowLeft className="mr-2" size={18} />
                  Back
                </Button>
                <Button 
                  onClick={() => setStep(3)} 
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  disabled={!accountHolder || !bankName || !accountNumber || !accountType}
                >
                  Next: Upload Documents
                  <ArrowRight className="ml-2" size={18} />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 mb-4">
                Please upload the following documents (PDF, JPG, or PNG format, max 5MB each)
              </p>

              <div>
                <Label>South African ID or Passport</Label>
                <div className="mt-2 border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e, 'id')}
                    className="hidden"
                    id="id-upload"
                  />
                  <label htmlFor="id-upload" className="cursor-pointer">
                    {idDoc ? (
                      <div className="flex items-center justify-center gap-2 text-green-600">
                        <FileCheck size={24} />
                        <span>{idDoc.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={32} className="text-gray-400" />
                        <span className="text-sm text-gray-600">Click to upload ID document</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <Label>Recent Payslip or Proof of Income</Label>
                <div className="mt-2 border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e, 'payslip')}
                    className="hidden"
                    id="payslip-upload"
                  />
                  <label htmlFor="payslip-upload" className="cursor-pointer">
                    {payslipDoc ? (
                      <div className="flex items-center justify-center gap-2 text-green-600">
                        <FileCheck size={24} />
                        <span>{payslipDoc.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={32} className="text-gray-400" />
                        <span className="text-sm text-gray-600">Click to upload payslip</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <Label>Proof of Residence</Label>
                <div className="mt-2 border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange(e, 'proof')}
                    className="hidden"
                    id="proof-upload"
                  />
                  <label htmlFor="proof-upload" className="cursor-pointer">
                    {proofDoc ? (
                      <div className="flex items-center justify-center gap-2 text-green-600">
                        <FileCheck size={24} />
                        <span>{proofDoc.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={32} className="text-gray-400" />
                        <span className="text-sm text-gray-600">Click to upload proof of residence</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  <ArrowLeft className="mr-2" size={18} />
                  Back
                </Button>
                <Button 
                  onClick={() => setStep(4)} 
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  disabled={!idDoc || !payslipDoc || !proofDoc}
                >
                  Next: Review & Submit
                  <ArrowRight className="ml-2" size={18} />
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg mb-4">Review Your Application</h3>

              <Card>
                <CardHeader>
                  <CardTitle>Loan Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Loan Type:</span>
                    <span className="capitalize">{loanType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span>{formatCurrency(parseFloat(amount))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Term:</span>
                    <span>{termMonths} months</span>
                  </div>
                  {loanDetails && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Monthly Payment:</span>
                        <span>{formatCurrency(loanDetails.monthlyPayment)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Repayment:</span>
                        <span>{formatCurrency(loanDetails.totalRepayment)}</span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Holder:</span>
                    <span>{accountHolder}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bank:</span>
                    <span className="capitalize">{bankName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Number:</span>
                    <span>****{accountNumber.slice(-4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Type:</span>
                    <span className="capitalize">{accountType}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Documents</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <span>ID Document: {idDoc?.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <span>Payslip: {payslipDoc?.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <span>Proof of Residence: {proofDoc?.name}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Checkbox 
                      id="terms" 
                      checked={termsAccepted}
                      onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                    />
                    <div className="flex-1">
                      <label htmlFor="terms" className="text-sm cursor-pointer">
                        I have read and agree to the{' '}
                        <button
                          type="button"
                          onClick={() => setShowTerms(true)}
                          className="text-emerald-600 hover:underline"
                        >
                          Terms and Conditions
                        </button>
                        {' '}and understand that this is a legally binding loan agreement.
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                  <ArrowLeft className="mr-2" size={18} />
                  Back
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  disabled={loading || !termsAccepted}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Loan Agreement - Terms and Conditions</DialogTitle>
            <DialogDescription>
              Please read carefully before accepting
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <section>
              <h3 className="font-semibold mb-2">1. Loan Agreement</h3>
              <p className="text-gray-700">
                This loan agreement ("Agreement") is entered into between EasyPay Loans ("Lender") and the applicant ("Borrower"). By accepting these terms, you agree to repay the loan amount plus interest as per the agreed schedule.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">2. Loan Amount and Interest</h3>
              <p className="text-gray-700">
                The loan amount and interest rate are specified in your application. Interest is calculated monthly on the outstanding balance. The total repayment amount includes principal plus all accrued interest.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">3. Repayment Terms</h3>
              <p className="text-gray-700">
                Monthly payments are due on the same day each month. Failure to make timely payments may result in late fees, penalty interest, and negative impact on your credit score.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">4. Late Payments and Defaults</h3>
              <p className="text-gray-700">
                Payments not received within 5 days of the due date will incur a late fee. Default on the loan may result in legal action and collection procedures. Overdraft fees may apply for overdue payments.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">5. Early Repayment</h3>
              <p className="text-gray-700">
                You may repay the loan in full at any time without penalty. Early repayment will reduce the total interest payable.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">6. Credit Assessment</h3>
              <p className="text-gray-700">
                We conduct credit checks and affordability assessments in compliance with the National Credit Act. We may contact credit bureaus and verify your employment and income.
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">7. Personal Information</h3>
              <p className="text-gray-700">
                Your personal information will be processed in accordance with our Privacy Policy and the Protection of Personal Information Act (POPIA).
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">8. Governing Law</h3>
              <p className="text-gray-700">
                This agreement is governed by the laws of the Republic of South Africa, including the National Credit Act (NCA).
              </p>
            </section>

            <section>
              <h3 className="font-semibold mb-2">9. Contact Information</h3>
              <p className="text-gray-700">
                For any queries, contact us at support@easypayloans.co.za or call 0860 994 162.
              </p>
            </section>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowTerms(false)}>
              Close
            </Button>
            <Button 
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                setTermsAccepted(true);
                setShowTerms(false);
              }}
            >
              Accept Terms
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
