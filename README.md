
# CaterPro – Catering Service Management Platform

CaterPro is a full-stack catering service management platform that connects customers with catering managers. Customers can explore catering packages, book events, track booking progress, and make secure online payments. Managers can manage packages, bookings, events, and revenue, while administrators control users, categories, packages, and transactions.

## Main Features

### Customer
- Register and log in using email or Google.
- Browse and search catering packages.
- Filter packages by category and price.
- Sort and paginate package results.
- View package details, menus, and manager information.
- Book catering packages for events.
- Track booking status and cancel pending bookings.
- View payment history.
- Pay for completed bookings through Stripe.
- Update personal profile information.

### Catering Manager
- View dashboard statistics and analytics.
- Create, update, and delete catering packages.
- Manage package menus and additional information.
- View and manage booking requests.
- Accept or reject booking requests.
- Track event progress.
- Monitor completed bookings awaiting payment.
- View received revenue and payment history.
- Update personal and business profile information.

### Administrator
- View platform statistics and analytics.
- Manage customers and catering managers.
- Manage catering packages and approvals.
- Create, update, and delete categories.
- Monitor all bookings.
- Monitor payment transactions.

### Additional Features
- CaterPro AI Assistant powered by Gemini.
- AI package recommendations based on available database packages.
- Role-based access control.
- Responsive dashboard and navigation.
- Loading, error, and success notifications.
- Stripe payment integration.

## Technologies Used

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Motion
- Lucide React
- Better Auth
- Sonner

### Backend
- Node.js
- Express.js
- MongoDB
- Stripe
- Google Gemini API

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Torikul45/caterpro-client.git
cd caterpro-client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the client root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_CLIENT_URL=http://localhost:3000

BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_secret

MONGODB_URI=your_mongodb_connection_string

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 4. Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Backend Setup

The backend is maintained in the `caterpro-server` directory.

Navigate to the server directory:

```bash
git clone https://github.com/Torikul45/caterpro-server.git
cd caterpro-server
npm install
```

Create a `.env` file and configure the required server environment variables:

```env
PORT=
CLIENT_URL=
MONGODB_URI=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

GEMINI_API_KEY=

```

Add the actual credentials locally. Never commit secret keys or credentials to Git.

Start the backend:

```bash
npm start
```

The backend API runs on the configured port.

## Available Client Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

## Authentication and Authorization

CaterPro uses Better Auth with MongoDB and Google authentication in the Next.js client application. The backend verifies JWT tokens using the Client application's Better Auth JWKS endpoint.

The platform provides three user roles:

- Customer
- Manager
- Admin

Role-based authorization protects dashboard pages and backend API endpoints.

## Payment System

Stripe Checkout is used for online payments.

- Payments are available after booking completion.
- The backend calculates the payable amount.
- Duplicate payments are prevented.
- Stripe webhook verifies payment events.
- Payment history is available to customers and managers.
- Administrators can monitor transactions.

## AI Assistant

CaterPro includes an AI assistant powered by Google Gemini. It recommends catering packages using actual available package information from the database.

The Gemini API key is stored on the backend and is not exposed to the frontend.

## Project Structure

```text
Assignment-10/
├── caterpro-client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   ├── .env.local
│   └── README.md
│
└── caterpro-server/
    ├── config/
    ├── middleware/
    ├── routes/
    ├── .env
    ├── index.js
    └── package.json
```

## Project Information

**Project Name:** CaterPro

**Project Type:** Catering Service Management Platform

**Frontend:** Next.js

**Backend:** Node.js and Express.js

**Database:** MongoDB

**Payment Gateway:** Stripe

**Authentication:** Better Auth on the Next.js client; JWT verification on the backend

**AI Integration:** Google Gemini

**Live Demo:** https://caterpro-client-cyan.vercel.app
