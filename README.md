# 🛒 Smart Shop Billing System

<<<<<<< HEAD
### A Web-Based Billing, Customer Verification & Loyalty Management System

\<p align="center">   \<strong>Automating shop billing with secure email OTP verification, intelligent loyalty discounts, inventory management and digital invoices.\</strong> \</p>
=======
**A Web-Based Billing, Customer Verification & Loyalty Management System**

Automating retail billing with secure email OTP verification, automatic loyalty discounts, inventory management and digital invoices.
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

---

## 📌 Project Overview

<<<<<<< HEAD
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
=======
The **Smart Shop Billing System** is a web-based application developed to simplify and automate billing operations for small and medium-sized retail shops.

Traditional shops often rely on handwritten bills and manual calculations, which can lead to billing errors, poor customer record management, inventory tracking difficulties and time-consuming business operations.

This project provides a centralized platform for managing customers, products, billing, inventory and sales reports.

Its key feature is **Email OTP-Based Customer Verification**, which verifies customers through a six-digit OTP sent to their registered email address. The system also identifies returning customers and automatically applies loyalty discounts based on their previous purchase history.

## 🎯 Problem Statement

Small retail shops face several challenges when using traditional billing methods:

- Manual calculations can result in billing and GST errors.
- Customer purchase history is difficult to maintain.
- Regular customers may not receive appropriate loyalty discounts.
- Customer email addresses are not verified.
- Product stock management is difficult.
- Retrieving previous bills is time-consuming.
- Sales performance is difficult to monitor.

## 💡 Proposed Solution

The Smart Shop Billing System provides a digital solution to these problems through:

- Secure shop owner authentication.
- Customer registration and management.
- Email OTP-based customer verification.
- Automatic loyalty discount calculation.
- Product and inventory management.
- GST-based billing calculations.
- Digital invoice generation and email delivery.
- Sales dashboards and reports.

---

## ✨ Key Features

### 1. Secure Owner Authentication
- Login using email and password.
- Password verification using bcrypt.
- Session-based authentication.
- Protected pages and API endpoints.

### 2. Customer Management
- Register new customers.
- Search existing customers using mobile numbers.
- Maintain customer information.
- Track customer purchase history.
- Identify customer loyalty categories.

### 3. Email OTP Verification
- Generate six-digit OTPs.
- Send OTPs to registered customer email addresses.
- Display masked email addresses for privacy.
- OTP expiration after five minutes.
- Maximum of three incorrect verification attempts.
- Store hashed OTP values.
- Require verification before bill generation.

### 4. Automatic Loyalty Discount

The system automatically identifies customer categories based on their previous completed bills.

| Customer Category | Previous Bills | Discount |
|---|---:|---:|
| New Customer | 0–2 | 0% |
| Regular Customer | 3–9 | 5% |
| Loyal Customer | 10 or more | 10% |

The applicable discount is calculated automatically during billing.

### 5. Product & Inventory Management
- Add, update and delete products.
- Maintain product prices and GST percentages.
- Monitor available stock quantities.
- Configure minimum stock levels.
- Automatically update stock after successful billing.

### 6. Smart Billing & GST Calculation
- Select products and quantities.
- Calculate individual product totals.
- Calculate subtotal.
- Apply loyalty discounts.
- Calculate GST.
- Generate unique bill numbers.
- Calculate the final payable amount.
- Store billing information in MySQL.

### 7. Digital Invoice Management
- Send digital invoices through email.
- Include customer and bill information.
- Display purchased products and quantities.
- Show subtotal, discount, GST and final amount.
- Resend previously generated invoices.

### 8. Dashboard & Sales Reports
- View daily sales.
- Monitor the number of bills generated.
- Track registered customers.
- Monitor low-stock products.
- View recent transactions.
- Analyse seven-day sales information.
- Generate date-range sales reports.
- Identify top-selling products and customers.

### 9. Bill History
- View previous transactions.
- Search bills by bill number, customer name or mobile number.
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
                Dashboard
                   |
                   v
          Enter Customer Mobile
                   |
                   v
           Search Customer
                   |
             +-----+-----+
             |           |
          Existing      New
             |           |
             |       Register
             |       Customer
             +-----+-----+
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

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Database Driver | MySQL2 |
| Authentication | bcryptjs, Express Session |
| Email Service | Nodemailer, Gmail SMTP |
| Environment Configuration | dotenv |
| Development Tool | Nodemon |
| Version Control | Git, GitHub |

---

## 🏗️ Project Structure

```text
ShoopingBill/
│
├── database/
│
├── middleware/
│
├── public/
│
├── routes/
│
├── utils/
│
├── .gitignore
├── README.md
├── db.js
├── mailer.js
├── package.json
├── package-lock.json
└── server.js
```

The project follows a modular architecture to separate frontend resources, backend routes, middleware, database connectivity and utility functions.

---

## ⚙️ Installation & Setup

### Prerequisites

Install the following before running the application:
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

- Node.js
- npm
- MySQL Server
<<<<<<< HEAD
- MySQL Workbench (recommended)
=======
- MySQL Workbench
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Naresh-Y4/ShoopingBill.git
```

<<<<<<< HEAD
### Step 2: Navigate to the Project Directory
=======
### Step 2: Navigate to the Project
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

```bash
cd ShoopingBill
```

### Step 3: Install Dependencies

```bash
npm install
```

<<<<<<< HEAD
### Step 4: Configure the MySQL Database

1. Start your MySQL server.
2. Create the database using the database setup files provided in the `database` folder.
3. Configure the database connection details in the environment file.
4. Ensure the required tables are created before starting the application.

### Step 5: Configure Environment Variables

Create a `.env` file in the root directory.
=======
### Step 4: Configure MySQL

1. Start your MySQL server.
2. Create the required database.
3. Execute the database setup SQL files.
4. Ensure all required tables are created.

### Step 5: Configure Environment Variables

Create a `.env` file in the project root directory.
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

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

<<<<<<< HEAD
**Important:**

- Replace the database credentials with your MySQL details.
- Use a Gmail App Password for email authentication, not your regular Gmail password.
- Set `SESSION_SECRET` to a strong random value.
- Keep `.env` private and never upload credentials to GitHub.
- `OTP_DEMO=true` enables the project's demo OTP mode; email delivery is skipped in this mode.
=======
**Note:**
- Replace the database credentials with your own MySQL configuration.
- Use a Gmail App Password for email authentication.
- Set a strong session secret.
- Never upload your `.env` file or credentials to GitHub.
- Set `OTP_DEMO=true` to use the project's demo OTP mode, if enabled in your configuration.
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

### Step 6: Start the Application

For normal execution:

```bash
npm start
```

<<<<<<< HEAD
For development with automatic server restart:
=======
For development:
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

```bash
npm run dev
```

<<<<<<< HEAD
### Step 7: Open in Browser

```text
http://localhost:3000
```

The application redirects to the owner login page.
=======
### Step 7: Open the Application

Open your browser and visit:

```text
http://localhost:3000
```
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d

---

## 🔐 Security Features

<<<<<<< HEAD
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
=======
- Password hashing using bcrypt.
- Session-based authentication.
- Protected application routes.
- Hashed OTP storage.
- OTP expiration and verification attempt restrictions.
- Parameterized MySQL queries.
- Environment variables for sensitive credentials.
- Masked customer email addresses.

## 📈 Benefits

- Reduces manual billing operations.
- Improves billing accuracy.
- Simplifies GST calculations.
- Encourages customer retention through loyalty discounts.
- Improves customer verification.
- Maintains organized inventory records.
- Simplifies bill retrieval.
- Provides useful sales insights.

---

## 🚀 Future Enhancements

- PDF invoice download and printing.
- Barcode and QR code product scanning.
- Multiple employee accounts.
- Role-based access control.
- Advanced sales analytics.
- Automated low-stock email notifications.
- Cloud deployment.
- Database backup and recovery.

---

## 👨‍💻 Developer

**Naresh Y**

Integrated M.Tech – Software Engineering  
Vellore Institute of Technology (VIT), Vellore

- GitHub: [Naresh-Y4](https://github.com/Naresh-Y4)
- Repository: [Smart Shop Billing System](https://github.com/Naresh-Y4/ShoopingBill)

**Smart Shop Billing System**

*Making Retail Billing Smarter, Simpler and More Reliable.*
>>>>>>> e0962cc3ad6d90f11c11677017aec005b00c855d
