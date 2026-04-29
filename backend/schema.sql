--  schema.sql
-- Loan Management System Database Schema

CREATE DATABASE IF NOT EXISTS lms_db;
USE lms_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  fullName VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('borrower', 'lender', 'admin') NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  customerReference VARCHAR(50) UNIQUE NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  bankAccount VARCHAR(50)
);

-- Loans table
CREATE TABLE IF NOT EXISTS loans (
  id VARCHAR(36) PRIMARY KEY,
  borrowerId VARCHAR(36) NOT NULL,
  loanType VARCHAR(100) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  purpose TEXT,
  status ENUM('pending', 'approved', 'rejected', 'active', 'completed') DEFAULT 'pending',
  referenceNumber VARCHAR(50) UNIQUE NOT NULL,
  interestRate DECIMAL(5,2) NOT NULL,
  termMonths INT NOT NULL,
  monthlyPayment DECIMAL(15,2) NOT NULL,
  totalRepayment DECIMAL(15,2) NOT NULL,
  balance DECIMAL(15,2) NOT NULL,
  approvedBy VARCHAR(36),
  approvedAt TIMESTAMP NULL,
  rejectionReason TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  nextDueDate DATE,
  isOverdue BOOLEAN DEFAULT FALSE,
  overdraftDays INT DEFAULT 0,
  overdraftFee DECIMAL(10,2) DEFAULT 0,
  accountHolder VARCHAR(255),
  bankName VARCHAR(255),
  accountNumber VARCHAR(50),
  accountType VARCHAR(50),
  FOREIGN KEY (borrowerId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approvedBy) REFERENCES users(id)
);

-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id VARCHAR(36) PRIMARY KEY,
  loanId VARCHAR(36) NOT NULL,
  type ENUM('id', 'payslip', 'proofOfResidence') NOT NULL,
  fileName VARCHAR(255) NOT NULL,
  fileData LONGTEXT NOT NULL, -- base64 encoded
  status ENUM('pending', 'valid', 'invalid') DEFAULT 'pending',
  verifiedBy VARCHAR(36),
  verifiedAt TIMESTAMP NULL,
  uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (loanId) REFERENCES loans(id) ON DELETE CASCADE,
  FOREIGN KEY (verifiedBy) REFERENCES users(id)
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(36) PRIMARY KEY,
  loanId VARCHAR(36) NOT NULL,
  borrowerId VARCHAR(36) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  method VARCHAR(50) NOT NULL,
  status ENUM('completed', 'pending', 'failed') DEFAULT 'pending',
  transactionId VARCHAR(100) UNIQUE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (loanId) REFERENCES loans(id) ON DELETE CASCADE,
  FOREIGN KEY (borrowerId) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
  `read` BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- Audit Logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  action VARCHAR(255) NOT NULL,
  performedBy VARCHAR(36) NOT NULL,
  targetId VARCHAR(36) NOT NULL,
  details TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (performedBy) REFERENCES users(id)
);

-- Contact Messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded BOOLEAN DEFAULT FALSE
);
