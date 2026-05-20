# ExpenseTracker - Smart Money Management

A full-stack expense tracking application built with the MERN stack, featuring beautiful analytics, AI-powered insights, budget management, and a modern responsive UI.

## ✨ Features

### Core Features
- **User Authentication** – Register, login, JWT-based persistent sessions
- **Expense Management** – Add, edit, delete transactions with categories
- **Income Tracking** – Track both income and expenses
- **Dashboard** – Real-time financial overview with summary cards
- **Advanced Filters** – Filter by category, type, date range, and search
- **CSV Export** – Download transaction data as CSV
- **PDF Reports** – Generate printable expense reports

### Charts & Analytics
- **Category Pie Chart** – Visual breakdown of spending by category
- **Monthly Bar Chart** – Income vs expense comparison over 6 months
- **AI Spending Insights** – Automated spending analysis and suggestions
- **Budget Management** – Set monthly limits with progress tracking

### User Experience
- **Dark Mode** – Toggle between light and dark themes
- **Responsive Design** – Mobile-first, works on all screen sizes
- **Loading Skeletons** – Smooth loading states
- **Toast Notifications** – Real-time feedback for all actions
- **Modern UI** – Glassmorphism cards, gradients, animations

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose, JWT, bcryptjs |
| **Database** | MongoDB |
| **Deployment** | Vercel (frontend), Render (backend) |

## 📁 Project Structure

```
expense-tracker/
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/         # Recharts components
│   │   │   ├── layout/         # Navbar, DashboardLayout
│   │   │   ├── transactions/   # TransactionForm, TransactionList, FilterBar
│   │   │   └── ui/             # SummaryCard, LoadingSkeleton, EmptyState
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # Landing, Login, Register, Dashboard, Analytics, Settings
│   │   ├── services/           # API client (Axios)
│   │   └── utils/              # Formatters, export utilities
│   └── ...
├── server/                     # Express backend
│   ├── config/                 # Database connection
│   ├── controllers/            # Route handlers
│   ├── middleware/              # Auth, error handling
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # API routes
│   └── server.js               # Entry point
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

**1. Clone the repository**
```bash
git clone <your-repo-url>
cd expense-tracker
```

**2. Install backend dependencies**
```bash
cd server
npm install
```

**3. Install frontend dependencies**
```bash
cd ../client
npm install
```

**4. Set up environment variables**

Create `server/.env`:
```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/expense-tracker
JWT_SECRET=your-super-secret-key
PORT=5000
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

**5. Run the application**

Start the backend:
```bash
cd server
npm run dev
```

Start the frontend (new terminal):
```bash
cd client
npm run dev
```

The app will be available at `http://localhost:5173`

## 📡 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get user profile (protected) |

### Expenses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get transactions (with filters) |
| POST | `/api/expenses` | Create transaction |
| PUT | `/api/expenses/:id` | Update transaction |
| DELETE | `/api/expenses/:id` | Delete transaction |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary` | Get financial summary |
| GET | `/api/analytics/monthly` | Get monthly income/expense data |
| GET | `/api/analytics/categories` | Get category breakdown |
| GET | `/api/analytics/insights` | Get AI spending insights |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budget` | Get all budgets |
| POST | `/api/budget` | Set/create budget |
| DELETE | `/api/budget/:id` | Delete budget |

## 🌐 Deployment

### Frontend (Vercel)
```bash
cd client
npm run build
vercel --prod
```

Set environment variable `VITE_API_URL` to your backend URL.

### Backend (Render)
1. Create a new Web Service on Render
2. Set root directory to `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables (MONGO_URI, JWT_SECRET, CLIENT_URL)

## 🧪 Sample Data

The API returns aggregate data based on your actual transactions. Add transactions through the dashboard to see charts and insights populate.

## 🎨 Design Highlights

- **Glassmorphism** – Frosted glass card effects with backdrop blur
- **Gradients** – Vibrant gradient backgrounds on summary cards
- **Smooth Animations** – Framer Motion powered transitions
- **Dark Mode** – Seamless theme switching with system preference detection
- **Responsive** – Mobile-first design with adaptive layouts
- **Typography** – Clean Inter font family throughout

## 🔒 Security

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with 30-day expiry
- Rate limiting on API routes
- Helmet security headers
- MongoDB injection sanitization
- Input validation on all endpoints

## 🚧 Future Improvements

- Multi-currency support
- Recurring transaction auto-creation
- Email reports and alerts
- Mobile app (React Native)
- Team/shared budgets
- Investment tracking
- Bank API integration (Plaid/ICICI/HDFC)
- Export to Excel (.xlsx)

## 📄 License

MIT

---

Built with ❤️ using React, Node.js, and MongoDB
