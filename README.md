# Smart Shop Billing System

A web-based billing application for small shops. The owner logs in, verifies each customer with an **email OTP**, bills products with automatic **GST** and a **loyalty discount**, emails the invoice to the customer, and sees sales reports. Everything is stored in MySQL.

---

## Table of contents

1. [The problem](#the-problem)
2. [Features](#features)
3. [How it works](#how-it-works)
4. [Discount rules and bill calculation](#discount-rules-and-bill-calculation)
5. [Technology stack](#technology-stack)
6. [Project structure](#project-structure)
7. [Getting started](#getting-started)
8. [Environment variables](#environment-variables)
9. [Using the app](#using-the-app)
10. [API overview](#api-overview)
11. [Security](#security)
12. [Limitations and future work](#limitations-and-future-work)
13. [Troubleshooting](#troubleshooting)
14. [Author](#author)

---

## The problem

Many small shops still write bills by hand. This causes:

- Calculation and GST mistakes.
- Lost or damaged paper bills, so there is no proof of purchase.
- No customer records, so loyal customers are not rewarded fairly.
- Unverified customer details.
- Manual stock counting and no sales reports.
- No login protection on the billing system.

This project replaces the notebook with a simple, free, web-based system.

## Features

| Feature | Description |
|---|---|
| Secure owner login | Email and password. Passwords are stored hashed with bcrypt |
| Customer management | Add, search and edit customers. A customer who is not found can be added on the billing page |
| Email OTP verification | A 6-digit code is emailed to the customer. It expires in 5 minutes, works once, and allows 3 wrong attempts |
| Loyalty discount | Applied automatically from the customer's earlier bills |
| Product and stock management | Add, edit and delete products. Stock reduces after each bill. Low-stock warnings |
| GST billing | GST is calculated per product, on the discounted price |
| Invoice storage | Every bill and its items are saved in MySQL |
| Digital invoice | The invoice is emailed to the customer, and can be emailed again |
| Print bill | A clean print layout with no menu or buttons |
| Bill history | Search by bill number, name or mobile, and filter by date |
| Dashboard and reports | Sales, bills, GST collected, discount given, sales by day, top products and top customers |

## How it works

```
Owner logs in
      |
Enters the customer's mobile number
      |
      +-- Customer found      --> OTP is emailed to the customer
      +-- Customer not found  --> Add name and email on the same page, then OTP is emailed
      |
Owner enters the OTP  --> customer is verified, discount is shown
      |
Owner clicks products and sets quantities (stock is checked, totals update live)
      |
Generate bill --> saved in MySQL, stock reduced, invoice emailed to the customer
      |
View invoice / print / email again / see it in reports
```

The browser sends only the customer id and the product ids with quantities. The **server** loads the real prices, stock and discount from the database and calculates the totals itself, so prices cannot be changed from the browser. Saving the bill, its items and the stock reduction happen in one database transaction: if anything fails, nothing is saved.

## Discount rules and bill calculation

| Customer type | Earlier bills | Discount |
|---|---|---|
| New | 0 to 2 | 0% |
| Regular | 3 to 9 | 5% |
| Loyal | 10 or more | 10% |

Calculation order:

1. Subtotal = sum of (price x quantity)
2. Discount amount = subtotal x discount %
3. GST = (price x quantity after discount) x GST %, added up for every item
4. Grand total = subtotal - discount + GST

**Example:** a Regular customer buys one Notebook (price 40.00, GST 12%).
Discount = 2.00, taxable amount = 38.00, GST = 4.56, **total = 42.56**.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (no framework) |
| Backend | Node.js, Express |
| Database | MySQL (`mysql2`) |
| Security | bcryptjs, express-session |
| Email | Nodemailer with Gmail SMTP |
| Config | dotenv |
| Development | nodemon |

## Project structure

```
shopbill/
|-- server.js               Starts the Express server and connects the routes
|-- db.js                   MySQL connection pool
|-- mailer.js               Sends the OTP and invoice emails
|-- .env                    Secret settings (not uploaded to GitHub)
|-- .env.example            Example of the settings needed
|-- package.json
|
|-- database/
|   `-- schema.sql          Tables for the database
|
|-- middleware/
|   `-- auth.js             Blocks pages and APIs when not logged in
|
|-- routes/
|   |-- auth.js             Login, logout, current user
|   |-- customers.js        Customers: list, search, add, edit
|   |-- otp.js              Send and verify the email OTP
|   |-- products.js         Products and stock
|   |-- bills.js            Create, list and read bills, email an invoice again
|   `-- reports.js          Dashboard numbers and sales reports
|
|-- utils/
|   |-- discount.js         New / Regular / Loyal discount rule
|   |-- billCalc.js         Subtotal, discount, GST and total
|   `-- otpHelper.js        Create, hash and check OTPs
|
`-- public/                 Everything the browser opens
    |-- login.html          dashboard.html     new-bill.html    products.html
    |-- customers.html      bill-history.html  invoice.html     reports.html
    |-- css/                style.css  pages.css  print.css
    `-- js/                 common.js and one script per page
```

## Getting started

### Prerequisites

- Node.js 18 or newer
- MySQL 8 (XAMPP, MySQL Server or MySQL Workbench)
- A Gmail account for sending emails, with an **App Password** (see below)

### 1. Install

```bash
git clone <your-repository-url>
cd shopbill
npm install
```

### 2. Create the database

Run `database/schema.sql` in MySQL (phpMyAdmin **Import**, MySQL Workbench, or the command line):

```bash
mysql -u root -p < database/schema.sql
```

### 3. Create the owner account

Passwords must be hashed. Generate a hash for your password:

```bash
node -e "console.log(require('bcryptjs').hashSync('YourPassword', 10))"
```

Copy the whole output (about 60 characters, starting with `$2a$10$`), then run this in MySQL:

```sql
USE shop_billing;
INSERT INTO owners (shop_name, email, password_hash)
VALUES ('My Shop', 'owner@shop.com', 'PASTE_THE_HASH_HERE');
```

You log in with this email and the password you chose (not the hash).

### 4. Add some products (optional)

Products can also be added from the **Products** page in the app. For quick sample data:

```sql
USE shop_billing;
SET @owner = (SELECT id FROM owners ORDER BY id LIMIT 1);
INSERT INTO products (owner_id, name, price, gst_percent, stock, min_stock) VALUES
(@owner, 'Rice 1kg', 60.00, 5, 100, 10),
(@owner, 'Sugar 1kg', 45.00, 5, 80, 10),
(@owner, 'Notebook', 40.00, 12, 60, 10),
(@owner, 'Pen', 10.00, 12, 200, 20),
(@owner, 'Soap', 35.00, 18, 50, 10);
```

### 5. Create the `.env` file

Copy `.env.example` to `.env` and fill in your own values (see the table below).

### 6. Run

```bash
npm run dev      # restarts automatically when you save a file
# or
npm start
```

Open http://localhost:3000 and log in.

## Environment variables

| Name | Example | Meaning |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_USER` | `root` | MySQL user |
| `DB_PASS` | (empty or your password) | MySQL password |
| `DB_NAME` | `shop_billing` | Database name |
| `SESSION_SECRET` | a long random text | Signs the login cookie |
| `EMAIL_USER` | `yourshop@gmail.com` | The Gmail account that sends emails |
| `EMAIL_PASS` | 16-character App Password | Gmail App Password, **not** your normal password |
| `OTP_DEMO` | `false` | `true` shows the OTP on screen and skips real emails, for testing |

After editing `.env`, restart the server (type `rs` if you use nodemon).

### Gmail App Password

Gmail does not let programs use your normal password.

1. Sign in to the Gmail account you want to send from.
2. Turn on **2-Step Verification** with your mobile number (a passkey alone is not enough).
3. Open https://myaccount.google.com/apppasswords, name it `shopbill`, and click **Create**.
4. Copy the 16 characters into `EMAIL_PASS` (spaces do not matter). It is shown only once.

Use a separate Gmail account for the project, and never share the App Password or upload `.env`.

## Using the app

| Page | What you do there |
|---|---|
| **Login** | Sign in with the owner email and password |
| **Dashboard** | Today's sales, bills, customers, low-stock items, a 7-day chart and recent bills |
| **New bill** | Find or add a customer, verify with OTP, pick products and quantities, generate the bill |
| **Customers** | Search, add and edit customers, see their type and spending, verify with OTP |
| **Products** | Add, edit and delete products, and watch the low-stock labels |
| **Bill history** | Search by bill number, name or mobile, and filter by date |
| **Invoice** | View a bill, print it, or email it to the customer again |
| **Reports** | Pick a date range to see sales, GST, discounts, sales by day, top products and top customers |

## API overview

All routes except `POST /api/login` need a logged-in session.

| Area | Routes |
|---|---|
| Auth | `POST /api/login`, `POST /api/logout`, `GET /api/me` |
| Products | `GET /api/products`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` |
| Customers | `GET /api/customers`, `GET /api/customers/lookup/:mobile`, `POST /api/customers`, `PUT /api/customers/:id` |
| OTP | `POST /api/otp/send`, `POST /api/otp/verify` |
| Bills | `GET /api/bills`, `POST /api/bills`, `GET /api/bills/:id`, `POST /api/bills/:id/email` |
| Reports | `GET /api/reports/dashboard`, `GET /api/reports/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` |

## Security

- Passwords are hashed with bcrypt and never stored as plain text.
- OTPs are random, stored hashed, valid for 5 minutes, usable once, limited to 3 wrong attempts, and cannot be resent within 30 seconds.
- A bill can be saved only if the customer passed the OTP check in the same session.
- Pages and APIs are blocked unless the owner is logged in.
- SQL queries use placeholders (`?`) to prevent SQL injection.
- Prices and totals are calculated on the server, never trusted from the browser.
- Secrets are kept in `.env`, which is excluded from Git.

## Limitations and future work

- The OTP and the invoice are sent by **email only**. SMS needs a paid gateway and registration.
- Free Gmail sending has daily limits and is meant for small shops and demos.
- Logins are kept in the server's memory, so owners must log in again after a server restart.
- There is no limit on wrong login attempts yet.
- One owner account per database setup. Data is stored with an `owner_id`, which makes a multi-shop version possible later.
- Ideas for later: SMS OTP, payment methods, PDF invoices, product categories, a mobile app.

## Troubleshooting

| Problem | What to check |
|---|---|
| `argument handler must be a function` when the server starts | A route file in `routes/` is empty or missing `module.exports = router;` |
| A page is blank and has no sidebar | Its script file in `public/js/` is empty or cut off. Open the browser Console (F12) and look for a red error |
| `Invalid login` when sending email | Wrong `EMAIL_PASS`, or 2-Step Verification is off. Create a new App Password |
| "App passwords is not available for your account" | Use a normal personal `@gmail.com` account with 2-Step Verification turned on |
| `ER_ACCESS_DENIED_ERROR` | Wrong `DB_USER` or `DB_PASS` in `.env` |
| `ER_BAD_DB_ERROR` | The database does not exist. Run `database/schema.sql` |
| `ECONNREFUSED` | MySQL is not running |
| OTP email does not arrive | Check Spam, then the terminal for the error. For testing, set `OTP_DEMO=true` |

## Author

**Your Name** - Your District, Tamil Nadu
Course: Your Course Name

Built as a student project.