# 💎 Suvarna Shilpi Jewellery Calculator

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green.svg?style=flat-square)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat-square&logo=react)
![Node](https://img.shields.io/badge/Node.js-18.x-339933?style=flat-square&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-6.x-47A248?style=flat-square&logo=mongodb)

A premium jewellery calculator with advanced karat and purity calculations, featuring a modern UI with forest green theme.

[Features](#✨-features) • [Quick Start](#🚀-quick-start) • [Tech Stack](#🛠️-tech-stack) • [API Documentation](#🔧-api-documentation) • [Deployment](#🚀-deployment)

</div>

---

> **Update (Dec 2026): quotations now live in Supabase**
>
> **Where data is stored:**
> - Quotations are saved in the shop's Supabase database, table `calc_quotations`. This is the same project as SSJ Orders, Suvarna Samruddhi Yojana and the SSJ Dashboard.
> - The `Backend/` Express + MongoDB server is **no longer used** and doesn't need to run. It is kept only for reference and for exporting old MongoDB quotations.
>
> **Login and permissions:**
> - Staff sign in with their shop user ID and password.
> - The owner turns on access per person in the SSJ Dashboard (https://ssj-admin.vercel.app/ → Staff → **SSJ Calculator**).
> - **Staff** can save, edit, delete to the recycle bin and restore.
> - **Admin** and the owner can also delete permanently and clean up the bin.
>
> **Recycle bin:** quotations deleted more than 7 days ago are removed automatically every night (pg_cron job `calc-purge-recycle-bin`).
>
> **Code:** `SSJ_Price_Calculator/src/lib/db.js` holds all data access, and `src/components/Login.jsx` the login screen. No environment variables are needed on Vercel.

## ✨ Features

### 💰 Advanced Calculations
- **Real-time Metal Value**: Calculate gold, silver, and platinum values with precise karat/purity adjustments
- **Multiple Metal Types**: Support for Gold (24K, 22K, 20K, 18K, 14K, 10K, 9K), Silver, and Platinum
- **Labour Calculations**: Percentage-based or per-gram labour charges
- **Comprehensive Cost Breakdown**: Metal value, labour, stone cost, hallmark charges, discounts, and GST

### 🎨 Modern UI
- **Forest Green Theme**: Clean white background with elegant forest green accents
- **Glass-morphism Effects**: Modern glass-like cards with subtle shadows
- **Responsive Design**: Fully responsive for desktop, tablet, and mobile devices
- **Interactive Elements**: Live summary updates, hover effects, and smooth transitions

### 📊 Quotation Management
- **Save & Edit**: Save quotations with customer and staff details
- **Quotation History**: View all saved quotations in a clean table format
- **Print Functionality**: Print quotations for customers
- **Staff Tracking**: Track which staff member created each quotation

### 🗑️ Recycle Bin System
- **Soft Delete**: Deleted quotations move to recycle bin (not permanently deleted)
- **7-Day Retention**: Records stay in recycle bin for 7 days
- **Restore Functionality**: Restore any deleted quotation
- **Auto Cleanup**: Automatic deletion of records older than 7 days

### 🔒 Security Features
- **Input Validation**: Server-side validation for all API requests
- **Rate Limiting**: Protection against API abuse
- **CORS Configuration**: Secure cross-origin resource sharing
- **Environment Variables**: Secure configuration management

---

## 🚀 Quick Start

### Prerequisites

- Node.js v18 or higher
- MongoDB v6 or higher
- npm or yarn package manager
- Git (for cloning)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/jewellery-calculator.git
cd jewellery-calculator
