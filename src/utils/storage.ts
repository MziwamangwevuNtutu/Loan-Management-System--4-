// Local Storage Manager for Credova LMS

import {
  User,
  Loan,
  Document,
  Payment,
  Notification,
  AuditLog,
  ContactMessage,
} from '../types';

// Storage Keys
const KEYS = {
  USERS: 'credova_users',
  LOANS: 'credova_loans',
  DOCUMENTS: 'credova_documents',
  PAYMENTS: 'credova_payments',
  NOTIFICATIONS: 'credova_notifications',
  AUDIT_LOGS: 'credova_audit_logs',
  CONTACT_MESSAGES: 'credova_contact_messages',
  CURRENT_USER: 'credova_current_user',
};

// Generic storage functions
export const storage = {
  // Users
  getUsers: (): User[] => {
    const data = localStorage.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },
  
  saveUsers: (users: User[]): void => {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },
  
  addUser: (user: User): void => {
    const users = storage.getUsers();
    users.push(user);
    storage.saveUsers(users);
  },
  
  updateUser: (userId: string, updates: Partial<User>): void => {
    const users = storage.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
      storage.saveUsers(users);
    }
  },
  
  getUserById: (userId: string): User | null => {
    const users = storage.getUsers();
    return users.find(u => u.id === userId) || null;
  },
  
  getUserByEmail: (email: string): User | null => {
    const users = storage.getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },
  
  // Loans
  getLoans: (): Loan[] => {
    const data = localStorage.getItem(KEYS.LOANS);
    return data ? JSON.parse(data) : [];
  },
  
  saveLoans: (loans: Loan[]): void => {
    localStorage.setItem(KEYS.LOANS, JSON.stringify(loans));
  },
  
  addLoan: (loan: Loan): void => {
    const loans = storage.getLoans();
    loans.push(loan);
    storage.saveLoans(loans);
  },
  
  updateLoan: (loanId: string, updates: Partial<Loan>): void => {
    const loans = storage.getLoans();
    const index = loans.findIndex(l => l.id === loanId);
    if (index !== -1) {
      loans[index] = { ...loans[index], ...updates, updatedAt: new Date().toISOString() };
      storage.saveLoans(loans);
    }
  },
  
  getLoanById: (loanId: string): Loan | null => {
    const loans = storage.getLoans();
    return loans.find(l => l.id === loanId) || null;
  },
  
  getLoansByBorrowerId: (borrowerId: string): Loan[] => {
    const loans = storage.getLoans();
    return loans.filter(l => l.borrowerId === borrowerId);
  },
  
  // Documents
  getDocuments: (): Document[] => {
    const data = localStorage.getItem(KEYS.DOCUMENTS);
    return data ? JSON.parse(data) : [];
  },
  
  saveDocuments: (documents: Document[]): void => {
    localStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(documents));
  },
  
  addDocument: (document: Document): void => {
    const documents = storage.getDocuments();
    documents.push(document);
    storage.saveDocuments(documents);
  },
  
  updateDocument: (docId: string, updates: Partial<Document>): void => {
    const documents = storage.getDocuments();
    const index = documents.findIndex(d => d.id === docId);
    if (index !== -1) {
      documents[index] = { ...documents[index], ...updates };
      storage.saveDocuments(documents);
    }
  },
  
  getDocumentsByLoanId: (loanId: string): Document[] => {
    const documents = storage.getDocuments();
    return documents.filter(d => d.loanId === loanId);
  },
  
  // Payments
  getPayments: (): Payment[] => {
    const data = localStorage.getItem(KEYS.PAYMENTS);
    return data ? JSON.parse(data) : [];
  },
  
  savePayments: (payments: Payment[]): void => {
    localStorage.setItem(KEYS.PAYMENTS, JSON.stringify(payments));
  },
  
  addPayment: (payment: Payment): void => {
    const payments = storage.getPayments();
    payments.push(payment);
    storage.savePayments(payments);
  },
  
  getPaymentsByLoanId: (loanId: string): Payment[] => {
    const payments = storage.getPayments();
    return payments.filter(p => p.loanId === loanId);
  },
  
  getPaymentsByBorrowerId: (borrowerId: string): Payment[] => {
    const payments = storage.getPayments();
    return payments.filter(p => p.borrowerId === borrowerId);
  },
  
  // Notifications
  getNotifications: (): Notification[] => {
    const data = localStorage.getItem(KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : [];
  },
  
  saveNotifications: (notifications: Notification[]): void => {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  },
  
  addNotification: (notification: Notification): void => {
    const notifications = storage.getNotifications();
    notifications.push(notification);
    storage.saveNotifications(notifications);
  },
  
  getNotificationsByUserId: (userId: string): Notification[] => {
    const notifications = storage.getNotifications();
    return notifications.filter(n => n.userId === userId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
  
  markNotificationAsRead: (notificationId: string): void => {
    const notifications = storage.getNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index !== -1) {
      notifications[index].read = true;
      storage.saveNotifications(notifications);
    }
  },
  
  // Audit Logs
  getAuditLogs: (): AuditLog[] => {
    const data = localStorage.getItem(KEYS.AUDIT_LOGS);
    return data ? JSON.parse(data) : [];
  },
  
  saveAuditLogs: (logs: AuditLog[]): void => {
    localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify(logs));
  },
  
  addAuditLog: (log: AuditLog): void => {
    const logs = storage.getAuditLogs();
    logs.push(log);
    storage.saveAuditLogs(logs);
  },
  
  // Contact Messages
  getContactMessages: (): ContactMessage[] => {
    const data = localStorage.getItem(KEYS.CONTACT_MESSAGES);
    return data ? JSON.parse(data) : [];
  },
  
  saveContactMessages: (messages: ContactMessage[]): void => {
    localStorage.setItem(KEYS.CONTACT_MESSAGES, JSON.stringify(messages));
  },
  
  addContactMessage: (message: ContactMessage): void => {
    const messages = storage.getContactMessages();
    messages.push(message);
    storage.saveContactMessages(messages);
  },
  
  // Current User Session
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },
  
  setCurrentUser: (user: User | null): void => {
    if (user) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },
  
  clearCurrentUser: (): void => {
    localStorage.removeItem(KEYS.CURRENT_USER);
  },
};
