# 🛒 Smart Shop Billing System

### A Web-Based Billing, Customer Verification & Loyalty Management System

\<p align="center">   \<strong>Automating shop billing with secure email OTP verification, intelligent loyalty discounts, inventory management and digital invoices.\</strong> \</p>

---

## 📌 Project Overview

The **Smart Shop Billing System** is a web-based application designed to simplify and automate billing operations for small and medium-sized retail shops.

Traditional shops often depend on manual billing methods, which can lead to calculation errors, difficulty tracking customer purchases, inventory management problems and poor record maintenance.

This system provides a centralized platform where shop owners can manage products, customers, billing operations, stock and sales reports.

One of its key features is **Email OTP-based Customer Verification**. Before generating a bill, the shop owner verifies the customer's registered email using a six-digit OTP. The system also identifies returning customers and automatically applies loyalty discounts based on their previous purchase history.

The application uses Node.js, Express.js and MySQL to provide a structured and reliable billing solution.

## 🎯 Problem Statement

Many small retail shops still use handwritten bills or basic calculators for daily transactions. These methods create several challenges:

- Manual calculation can result in billing and GST errors.
- Customer purchase history is difficult to maintain.
- Regular customers may not receive consistent loyalty discounts.
- Customer email addresses are not verified.
- Product stock levels are difficult to monitor.
- Maintaining and retrieving previous bills is time-consuming.
- Shop owners lack a centralized view of sales performance.

## 💡 Proposed Solution

The Smart Shop Billing System addresses these challenges through an integrated digital platform.

It provides secure owner authentication, customer registration, email OTP verification, automatic loyalty discounts, GST calculations, inventory tracking, digital invoices and sales reporting.

The system reduces repetitive manual work and helps shop owners maintain organized business records.

## ✨ Key Features

### 1. Secure Owner Authentication

- Owner login using email and password.
- Password verification using bcrypt.
- Session-based authentication.
- Protected pages and API endpoints.
- Owner logout functionality.

### 2. Customer Management

- Register new customers with name, mobile number and email.
- Search existing customers using their mobile number.
- View customer purchase count and total spending.
- Identify customer loyalty categories.
- Update customer details.

### 3. Email OTP Verification

- Generate a six-digit OTP for customer verification.
- Send OTP to the customer's registered email.
- Display a masked email address for privacy.
- OTP validity of five minutes.
- Maximum of three incorrect verification attempts.
- Prevent immediate repeated OTP requests.
- Store hashed OTP values instead of plain-text OTPs.
- Require successful verification before bill generation.

### 4. Automatic Loyalty Discount

The system determines the customer's category based on previous completed bills.

| Customer Category | Previous Bills | Discount |
| ----------------- | -------------: | -------: |
| New Customer      |            0–2 |       0% |
| Regular Customer  |            3–9 |       5% |
| Loyal Customer    |     10 or more |      10% |

Discounts are calculated automatically during billing.

### 5. Product & Inventory Management

- Add new products.
- Update product details.
- Delete products when permitted.
- Maintain product prices and GST percentages.
- Track available stock quantities.
- Configure minimum stock levels.
- Automatically reduce stock after successful billing.

### 6. Smart Billing & GST Calculation

- Select products and quantities.
- Calculate individual product totals.
- Calculate subtotal.
- Apply customer loyalty discounts.
- Calculate GST on discounted product values.
- Generate a unique bill number.
- Calculate the final payable amount.
- Save billing details and individual bill items in MySQL.

### 7. Digital Invoice via Email

- Automatically send invoices to verified customer email addresses.
- Include shop name and bill number.
- Display product names, quantities and prices.
- Include subtotal, discount, GST and grand total.
- Resend previously generated invoices.

### 8. Dashboard & Sales Reports

- Display today's total sales.
- Show the number of bills generated today.
- Display registered customer count.
- Monitor low-stock products.
- View recent billing transactions.
- Track sales over the last seven days.
- Generate date-range sales reports.
- View top-selling products and top customers.

### 9. Bill History Management

- View previously generated bills.
- Search bills using bill number, customer name or mobile number.
- Filter bills using date ranges.
- View individual bill details.
- Resend digital invoices.

---

## 🔄 Application Workflow

```text
             START
               |
               v
        Owner Login
               |
               v
        Dashboard Access
               |
               v
       Enter Customer Mobile
               |
               v
       Search Customer in DB
               |
        +------+------+
        |             |
      Found         Not Found
        |             |
        |        Register Customer
        |             |
        +------+------+
               |
               v
       Send Email OTP
               |
               v
       Verify 6-Digit OTP
               |
               v
       Identify Customer Type
               |
               v
       Apply Loyalty Discount
               |
               v
       Select Products & Quantity
               |
               v
       Calculate GST & Total
               |
               v
        Save Bill in MySQL
               |
               v
        Update Product Stock
               |
               v
       Send Digital Invoice
               |
               v
              END
```

## 🛠️ Technology Stack

| Category                  | Technologies              |
| ------------------------- | ------------------------- |
| Frontend                  | HTML5, CSS3, JavaScript   |
| Backend                   | Node.js, Express.js       |
| Database                  | MySQL                     |
| Database Driver           | MySQL2                    |
| Authentication            | bcryptjs, Express Session |
| Email Services            | Nodemailer, Gmail SMTP    |
| Environment Configuration | dotenv                    |
| Development Tool          | Nodemon                   |
| Version Control           | Git & GitHub              |

## 🏗️ Project Architecture

The application follows a modular backend structure that separates routing, authentication, database connectivity, utility functions and frontend resources.

```text
ShoopingBill/
│
├── database/
│   └── Database-related files
│
├── middleware/
│   └── auth.js
│
├── public/
│   └── Frontend HTML, CSS and JavaScript
│
├── routes/
│   ├── auth.js
│   ├── bills.js
│   ├── customers.js
│   ├── otp.js
│   ├── products.js
│   └── reports.js
│
├── utils/
│   ├── billCalc.js
│   ├── discount.js
│   └── otpHelper.js
│
├── db.js
├── mailer.js
├── server.js
├── package.json
├── package-lock.json
└── .gitignore
```

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MySQL Server
- MySQL Workbench (recommended)
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Naresh-Y4/ShoopingBill.git
```

### Step 2: Navigate to the Project Directory

```bash
cd ShoopingBill
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure the MySQL Database

1. Start your MySQL server.
2. Create the database using the database setup files provided in the `database` folder.
3. Configure the database connection details in the environment file.
4. Ensure the required tables are created before starting the application.

### Step 5: Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=your_database_name

SESSION_SECRET=your_random_session_secret

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

OTP_DEMO=false
```

**Important:**

- Replace the database credentials with your MySQL details.
- Use a Gmail App Password for email authentication, not your regular Gmail password.
- Set `SESSION_SECRET` to a strong random value.
- Keep `.env` private and never upload credentials to GitHub.
- `OTP_DEMO=true` enables the project's demo OTP mode; email delivery is skipped in this mode.

### Step 6: Start the Application

For normal execution:

```bash
npm start
```

For development with automatic server restart:

```bash
npm run dev
```

### Step 7: Open in Browser

```text
http://localhost:3000
```

The application redirects to the owner login page.

---

## 🔐 Security Features

- Password verification using bcrypt.
- Session-based owner authentication.
- Protected application pages and API routes.
- Hashed OTP storage.
- OTP expiration and attempt restrictions.
- Parameterized MySQL queries.
- Environment variables for sensitive configuration.
- Customer email masking during OTP verification.

## 📊 Expected Benefits

- Reduces manual billing work.
- Improves billing accuracy.
- Simplifies GST calculations.
- Encourages customer retention through loyalty discounts.
- Improves customer email verification.
- Helps maintain accurate inventory records.
- Makes previous bills easier to retrieve.
- Provides useful sales insights for shop owners.

## 🚀 Future Enhancements

- PDF invoice download and printing.
- Barcode and QR code product scanning.
- Multiple employee accounts with role-based access.
- Advanced sales analytics and visual charts.
- Automated low-stock email notifications.
- Cloud deployment and online database integration.
- Backup and restore functionality.

## 👨‍💻 Developer

**Naresh Y**

Integrated M.Tech – Software Engineering
Vellore Institute of Technology (VIT), Vellore

**GitHub:** [Naresh-Y4](https://github.com/Naresh-Y4)

**Project Repository:** [Smart Shop Billing System](https://github.com/Naresh-Y4/ShoopingBill)

---

## 📄 License

This project is licensed under the MIT License if the repository's license file specifies MIT. Otherwise, refer to the repository's existing license terms.

---

\<p align="center">
&#x20; \<strong>Smart Shop Billing System\</strong>\<br>
&#x20; Making Retail Billing Smarter, Simpler and More Reliable.
\</p>
