//  server.js
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Helper functions
const generateCustomerReference = () => {
  return 'REF' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
};

const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

const verifyPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// Routes

// Register user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, phone, password, role } = req.body;

    // Check if user exists
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);
    const id = uuidv4();
    const customerReference = generateCustomerReference();

    // Insert user
    await pool.execute(
      'INSERT INTO users (id, fullName, email, phone, password, role, verified, customerReference) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, fullName, email, phone, hashedPassword, role, true, customerReference]
    );

    // Add welcome notification
    const notifId = uuidv4();
    await pool.execute(
      'INSERT INTO notifications (id, userId, message, type) VALUES (?, ?, ?, ?)',
      [notifId, id, `Welcome to LoanCare HubAssist! Your account has been created successfully. Your customer reference is: ${customerReference}`, 'success']
    );

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const [users] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if verified
    if (!user.verified) {
      return res.status(401).json({ error: 'Please verify your email before logging in' });
    }

    // Return user data (exclude password)
    const { password: _, ...userData } = user;
    res.json({ user: userData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user profile
app.get('/api/auth/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await pool.execute(
      'SELECT id, fullName, email, phone, role, verified, customerReference, createdAt, updatedAt, bankAccount FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
app.put('/api/auth/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const fields = [];
    const values = [];

    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'password' && key !== 'createdAt') {
        fields.push(`${key} = ?`);
        values.push(updates[key]);
      }
    });

    if (fields.length > 0) {
      values.push(id);
      await pool.execute(
        `UPDATE users SET ${fields.join(', ')}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        values
      );
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get loans for user
app.get('/api/loans/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [loans] = await pool.execute(
      'SELECT * FROM loans WHERE borrowerId = ? ORDER BY createdAt DESC',
      [userId]
    );

    res.json({ loans });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create loan application
app.post('/api/loans', async (req, res) => {
  try {
    const {
      borrowerId,
      loanType,
      amount,
      purpose,
      interestRate,
      termMonths,
      accountHolder,
      bankName,
      accountNumber,
      accountType
    } = req.body;

    const id = uuidv4();
    const referenceNumber = 'LN' + Date.now();
    const monthlyPayment = (amount * (interestRate / 100 / 12)) / (1 - Math.pow(1 + (interestRate / 100 / 12), -termMonths));
    const totalRepayment = monthlyPayment * termMonths;

    await pool.execute(
      'INSERT INTO loans (id, borrowerId, loanType, amount, purpose, status, referenceNumber, interestRate, termMonths, monthlyPayment, totalRepayment, balance, accountHolder, bankName, accountNumber, accountType) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, borrowerId, loanType, amount, purpose, 'pending', referenceNumber, interestRate, termMonths, monthlyPayment, totalRepayment, totalRepayment, accountHolder, bankName, accountNumber, accountType]
    );

    res.status(201).json({ message: 'Loan application submitted successfully', loanId: id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get payments for user
app.get('/api/payments/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [payments] = await pool.execute(
      'SELECT * FROM payments WHERE borrowerId = ? ORDER BY createdAt DESC',
      [userId]
    );

    res.json({ payments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get notifications for user
app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [notifications] = await pool.execute(
      'SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC',
      [userId]
    );

    res.json({ notifications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark notification as read
app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    const { id } = req.params;

    await pool.execute(
      'UPDATE notifications SET read = TRUE WHERE id = ?',
      [id]
    );

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Contact form
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    const id = uuidv4();
    await pool.execute(
      'INSERT INTO contact_messages (id, name, email, subject, message) VALUES (?, ?, ?, ?, ?)',
      [id, name, email, subject, message]
    );

    res.status(201).json({ message: 'Message sent successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin routes (basic examples)
app.get('/api/admin/users', async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, fullName, email, phone, role, verified, customerReference, createdAt FROM users ORDER BY createdAt DESC'
    );
    res.json({ users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/admin/loans', async (req, res) => {
  try {
    const [loans] = await pool.execute(
      'SELECT * FROM loans ORDER BY createdAt DESC'
    );
    res.json({ loans });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/admin/payments', async (req, res) => {
  try {
    const [payments] = await pool.execute(
      'SELECT * FROM payments ORDER BY createdAt DESC'
    );
    res.json({ payments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/documents/:loanId', async (req, res) => {
  try {
    const { loanId } = req.params;
    const [documents] = await pool.execute(
      'SELECT id, loanId, type, fileName, status, uploadedAt FROM documents WHERE loanId = ? ORDER BY uploadedAt DESC',
      [loanId]
    );
    res.json({ documents });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/documents/download/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    const [documents] = await pool.execute(
      'SELECT fileName, fileData FROM documents WHERE id = ?',
      [documentId]
    );

    if (documents.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const document = documents[0];
    const fileData = document.fileData;

    // Convert base64 to buffer
    const buffer = Buffer.from(fileData, 'base64');

    // Set appropriate headers for file download
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${document.fileName}"`);
    res.setHeader('Content-Length', buffer.length);

    res.send(buffer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/admin/documents/:loanId', async (req, res) => {
  try {
    const { loanId } = req.params;
    const [documents] = await pool.execute(
      'SELECT * FROM documents WHERE loanId = ? ORDER BY uploadedAt DESC',
      [loanId]
    );
    res.json({ documents });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/admin/loans/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { approvedBy } = req.body;

    await pool.execute(
      'UPDATE loans SET status = ?, approvedBy = ?, approvedAt = CURRENT_TIMESTAMP WHERE id = ?',
      ['approved', approvedBy, id]
    );

    res.json({ message: 'Loan approved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/admin/loans/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason, approvedBy } = req.body;

    await pool.execute(
      'UPDATE loans SET status = ?, rejectionReason = ?, approvedBy = ?, approvedAt = CURRENT_TIMESTAMP WHERE id = ?',
      ['rejected', rejectionReason, approvedBy, id]
    );

    res.json({ message: 'Loan rejected successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Upload document
app.post('/api/documents', async (req, res) => {
  try {
    const { loanId, type, fileName, fileData } = req.body;

    const id = uuidv4();
    await pool.execute(
      'INSERT INTO documents (id, loanId, type, fileName, fileData, status) VALUES (?, ?, ?, ?, ?, ?)',
      [id, loanId, type, fileName, fileData, 'pending']
    );

    res.status(201).json({ message: 'Document uploaded successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
