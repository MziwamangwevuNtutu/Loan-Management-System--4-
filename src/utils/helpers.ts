// Helper functions for Credova LMS

import { Loan } from '../types';

// Generate unique ID
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Generate loan reference number
export const generateLoanReference = (): string => {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `LCHA-${year}-${random}`;
};

// Generate customer reference number
export const generateCustomerReference = (): string => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `CUST-${timestamp}-${random}`;
};

// Generate transaction ID
export const generateTransactionId = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9).toUpperCase();
  return `TXN-${timestamp}-${random}`;
};

// Hash password (simple for demo - in production use bcrypt)
export const hashPassword = (password: string): string => {
  // Simple hash for demo purposes
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
};

// Verify password
export const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

// Calculate loan details
export const calculateLoanDetails = (
  amount: number,
  interestRate: number,
  termMonths: number
): {
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
} => {
  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment = 
    (amount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
    (Math.pow(1 + monthlyRate, termMonths) - 1);
  
  const totalRepayment = monthlyPayment * termMonths;
  const totalInterest = totalRepayment - amount;
  
  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
  };
};

// Calculate next due date
export const calculateNextDueDate = (loan: Loan, payments: number): string => {
  const startDate = new Date(loan.createdAt);
  const monthsToAdd = payments + 1;
  const nextDate = new Date(startDate);
  nextDate.setMonth(nextDate.getMonth() + monthsToAdd);
  return nextDate.toISOString();
};

// Format currency
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
  }).format(amount);
};

// Format date
export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// Format date and time
export const formatDateTime = (date: string): string => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Validate email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

// File to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Check if loan is overdue
export const isLoanOverdue = (loan: Loan): boolean => {
  if (!loan.nextDueDate || loan.status !== 'active') return false;
  return new Date(loan.nextDueDate) < new Date();
};

// Calculate days until due
export const daysUntilDue = (dueDate: string): number => {
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Get loan type interest rate (default rates)
export const getLoanTypeInterestRate = (loanType: string): number => {
  const rates: Record<string, number> = {
    personal: 12.5,
    business: 10.0,
    education: 8.5,
    home: 7.0,
    auto: 9.0,
    emergency: 15.0,
  };
  return rates[loanType.toLowerCase()] || 12.0;
};

// Validate password strength
export const isStrongPassword = (password: string): boolean => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const hasLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  
  return hasLength && hasUpperCase && hasLowerCase && hasNumber;
};

// Send notification (simulated email)
export const sendNotification = (
  userId: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info'
): void => {
  // In a real app, this would send an email
  // For now, we'll just log it
  console.log(`📧 Email sent to user ${userId}: ${message}`);
};
