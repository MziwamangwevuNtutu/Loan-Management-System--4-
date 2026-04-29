import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { formatCurrency, formatDate, generateId, calculateNextDueDate } from '../utils/helpers';
import { Loan, Document, User } from '../types';
import { FileText, CheckCircle, XCircle, Download } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

export const LoanApproval: React.FC = () => {
  const { user } = useAuth();
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [action, setAction] = useState<'approve' | 'reject'>('approve');
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [documents, setDocuments] = useState<{[loanId: string]: Document[]}>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [loansResponse, usersResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/loans`),
          fetch(`${API_BASE_URL}/admin/users`)
        ]);

        if (!loansResponse.ok || !usersResponse.ok) {
          throw new Error('Failed to fetch data from backend');
        }

        const loansData = await loansResponse.json();
        const usersData = await usersResponse.json();

        setLoans(loansData.loans);
        setUsers(usersData.users);

        // Fetch documents for pending loans
        const pendingLoans = loansData.loans.filter((l: Loan) => l.status === 'pending');
        const documentsPromises = pendingLoans.map((loan: Loan) =>
          fetch(`${API_BASE_URL}/documents/${loan.id}`)
            .then(res => res.ok ? res.json() : { documents: [] })
            .then(data => ({ loanId: loan.id, documents: data.documents }))
        );

        const documentsResults = await Promise.all(documentsPromises);
        const documentsMap: {[loanId: string]: Document[]} = {};
        documentsResults.forEach(result => {
          documentsMap[result.loanId] = result.documents;
        });

        setDocuments(documentsMap);
      } catch (err) {
        console.error('Error fetching loan approval data:', err);
        setError('Failed to load loan applications');
        toast.error('Failed to load loan applications');
      } finally {
        setLoading(false);
      }
    };

    if (user && (user.role === 'admin' || user.role === 'lender')) {
      fetchData();
    }
  }, [user]);

  if (!user || (user.role !== 'admin' && user.role !== 'lender')) {
    return <div>Access denied</div>;
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading loan applications...</div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">{error}</div>;
  }

  const pendingLoans = loans.filter(l => l.status === 'pending');

  const handleReview = (loan: Loan, actionType: 'approve' | 'reject') => {
    setSelectedLoan(loan);
    setAction(actionType);
    setShowDialog(true);
  };

  const handleConfirm = async () => {
    if (!selectedLoan) return;

    if (action === 'reject' && !rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);

    try {
      const endpoint = action === 'approve'
        ? `${API_BASE_URL}/admin/loans/${selectedLoan.id}/approve`
        : `${API_BASE_URL}/admin/loans/${selectedLoan.id}/reject`;

      const body = action === 'approve'
        ? { approvedBy: user.id }
        : { rejectionReason, approvedBy: user.id };

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} loan`);
      }

      // Update local state
      setLoans(prevLoans =>
        prevLoans.map(loan =>
          loan.id === selectedLoan.id
            ? {
                ...loan,
                status: action === 'approve' ? 'approved' : 'rejected',
                approvedBy: user.id,
                approvedAt: new Date().toISOString(),
                rejectionReason: action === 'reject' ? rejectionReason : undefined,
                nextDueDate: action === 'approve' ? calculateNextDueDate(selectedLoan, 0) : undefined,
              }
            : loan
        )
      );

      toast.success(`Loan ${action}d successfully`);
      setShowDialog(false);
      setSelectedLoan(null);
      setRejectionReason('');
    } catch (err) {
      console.error(`Error ${action}ing loan:`, err);
      toast.error(`Failed to ${action} loan`);
    } finally {
      setProcessing(false);
    }
  };

  const getBorrowerHistory = (borrowerId: string) => {
    const borrowerLoans = loans.filter(l => l.borrowerId === borrowerId);
    const completedLoans = borrowerLoans.filter(l => l.status === 'completed');
    const activeLoans = borrowerLoans.filter(l => l.status === 'active');
    return { total: borrowerLoans.length, completed: completedLoans.length, active: activeLoans.length };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Loan Approval</h1>
        <p className="text-gray-600">Review and approve/reject loan applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Applications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{pendingLoans.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Approved</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">
              {loans.filter(l => l.status === 'approved' || l.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Rejected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl">{loans.filter(l => l.status === 'rejected').length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Loans */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Loan Applications</CardTitle>
          <CardDescription>Review applications and verify documents</CardDescription>
        </CardHeader>
        <CardContent>
          {pendingLoans.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No pending applications</p>
          ) : (
            <div className="space-y-4">
              {pendingLoans.map((loan) => {
                const borrower = users.find(u => u.id === loan.borrowerId);
                const history = getBorrowerHistory(loan.borrowerId);

                return (
                  <div key={loan.id} className="p-6 border rounded-lg space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl">{loan.referenceNumber}</h3>
                          <Badge className="bg-amber-500">Pending</Badge>
                        </div>
                        <p className="text-gray-600">
                          Applicant: {borrower?.fullName || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">{borrower?.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-600 text-sm">Loan Amount</p>
                        <p className="text-2xl">{formatCurrency(loan.amount)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm text-gray-600">Loan Type</p>
                        <p className="capitalize">{loan.loanType}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Term</p>
                        <p>{loan.termMonths} months</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Interest Rate</p>
                        <p>{loan.interestRate}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Monthly Payment</p>
                        <p>{formatCurrency(loan.monthlyPayment)}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-2">Loan Purpose:</p>
                      <p className="p-3 bg-blue-50 rounded">{loan.purpose}</p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-2">Borrower History:</p>
                      <div className="flex gap-4 text-sm">
                        <span>Total Loans: {history.total}</span>
                        <span>Completed: {history.completed}</span>
                        <span>Active: {history.active}</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-2">Documents:</p>
                      <div className="flex flex-wrap gap-2">
                        {documents[loan.id] && documents[loan.id].length > 0 ? (
                          documents[loan.id].map((doc) => (
                            <Badge key={doc.id} variant="outline" className="text-sm flex items-center gap-1">
                              <FileText size={14} />
                              {doc.type}: {doc.fileName}
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-4 w-4 p-0 ml-1"
                                onClick={() => {
                                  // Download the document
                                  const downloadUrl = `${API_BASE_URL}/documents/download/${doc.id}`;
                                  const link = document.createElement('a');
                                  link.href = downloadUrl;
                                  link.download = doc.fileName;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                  toast.success(`Downloading ${doc.fileName}`);
                                }}
                              >
                                <Download size={12} />
                              </Button>
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="outline" className="text-sm text-gray-500">
                            No documents uploaded
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        onClick={() => handleReview(loan, 'approve')}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="mr-2" size={18} />
                        Approve
                      </Button>
                      <Button
                        onClick={() => handleReview(loan, 'reject')}
                        variant="destructive"
                        className="flex-1"
                      >
                        <XCircle className="mr-2" size={18} />
                        Reject
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === 'approve' ? 'Approve Loan' : 'Reject Loan'}
            </DialogTitle>
            <DialogDescription>
              {selectedLoan && `Loan: ${selectedLoan.referenceNumber}`}
            </DialogDescription>
          </DialogHeader>
          {selectedLoan && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Loan Amount</span>
                  <span>{formatCurrency(selectedLoan.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Monthly Payment</span>
                  <span>{formatCurrency(selectedLoan.monthlyPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Repayment</span>
                  <span>{formatCurrency(selectedLoan.totalRepayment)}</span>
                </div>
              </div>

              {action === 'reject' && (
                <div className="space-y-2">
                  <Label htmlFor="rejectionReason">Reason for Rejection</Label>
                  <Textarea
                    id="rejectionReason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Please provide a reason for rejecting this loan application..."
                    rows={4}
                  />
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDialog(false);
                    setRejectionReason('');
                  }}
                  className="flex-1"
                  disabled={processing}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleConfirm}
                  className={`flex-1 ${
                    action === 'approve' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                  disabled={processing}
                >
                  {processing ? 'Processing...' : action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
