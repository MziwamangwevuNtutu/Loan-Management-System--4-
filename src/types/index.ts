// Core Types for Credova LMS

export type UserRole = 'borrower' | 'lender' | 'admin';

export type LoanStatus = 'pending' | 'approved' | 'rejected' | 'active' | 'completed';

export type PaymentStatus = 'completed' | 'pending' | 'failed';

export type DocumentStatus = 'pending' | 'valid' | 'invalid';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  verified: boolean;
  customerReference: string;
  createdAt: string;
  updatedAt: string;
  bankAccount?: string;
}

export interface Loan {
  id: string;
  borrowerId: string;
  loanType: string;
  amount: number;
  purpose: string;
  status: LoanStatus;
  referenceNumber: string;
  interestRate: number;
  termMonths: number;
  monthlyPayment: number;
  totalRepayment: number;
  balance: number;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  nextDueDate?: string;
  isOverdue?: boolean;
  overdraftDays?: number;
  overdraftFee?: number;
  accountHolder?: string;
  bankName?: string;
  accountNumber?: string;
  accountType?: string;
}

export interface Document {
  id: string;
  loanId: string;
  type: 'id' | 'payslip' | 'proofOfResidence';
  fileName: string;
  fileData: string; // base64 encoded
  status: DocumentStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  uploadedAt: string;
}

export interface Payment {
  id: string;
  loanId: string;
  borrowerId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  transactionId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  performedBy: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  responded: boolean;
}
