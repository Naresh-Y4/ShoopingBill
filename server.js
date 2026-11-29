require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const requireLogin = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const reportRoutes = require('./routes/reports');
const productRoutes = require('./routes/products');
const customerRoutes = require('./routes/customers');
const otpRoutes = require('./routes/otp');
const billRoutes = require('./routes/bills');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 }   // 4 hours
}));

// Block every page except login.html unless the owner is logged in
app.use((req, res, next) => {
  if (req.path.endsWith('.html') && req.path !== '/login.html') {
    return requireLogin(req, res, next);
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api', authRoutes);
app.use('/api/reports', requireLogin, reportRoutes);
app.use('/api/products', requireLogin, productRoutes);
app.use('/api/customers', requireLogin, customerRoutes);
app.use('/api/otp', requireLogin, otpRoutes);
app.use('/api/bills', requireLogin, billRoutes);

app.get('/', (req, res) => {
  res.redirect('/login.html');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server running at http://localhost:' + PORT);
});