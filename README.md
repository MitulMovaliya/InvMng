# InvMng - Inventory Management System

A comprehensive inventory management system with POS, real-time stock tracking, sales analytics, and purchase management built with Next.js and Express.js.

## 🚀 Features

- **User Authentication & Authorization** - Role-based access control (Owner, Stock Manager, Cashier)
- **Dashboard Analytics** - Real-time business insights and metrics
- **Product Management** - Full CRUD operations for products and categories
- **Point of Sale (POS)** - Quick and efficient sales processing
- **Sales Management** - Track and manage all sales transactions
- **Purchase Management** - Record and monitor inventory purchases
- **Staff Management** - Manage team members and permissions
- **Low Stock Alerts** - Automated inventory warnings
- **Responsive Design** - Works seamlessly on desktop and mobile

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn package manager

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/MitulMovaliya/inventory-management.git
cd inventory-management
```

### 2. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env file with your configuration
# Required variables:
# - DATABASE_URL (PostgreSQL connection string)
# - JWT_SECRET (generate with: openssl rand -base64 32)
# - FRONTEND_URL (your frontend URL)

# Run Prisma migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Build the application
npm run build

# Start the server
npm start
```

### 3. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your configuration
# Required variables:
# - NEXT_PUBLIC_API_URL (backend API URL)
# - NEXT_PUBLIC_BASE_URL (frontend URL)

# Build the application
npm run build

# Start the application
npm start
```

## 🔧 Development Mode

### Backend (Development)

```bash
cd server
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend (Development)

```bash
cd client
npm run dev
```

The frontend will run on `http://localhost:6060`

## 📦 Production Deployment

### Environment Variables

#### Backend (.env)

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
NEXT_PUBLIC_BASE_URL=https://your-frontend-domain.com
```

### Database Setup

1. Create a PostgreSQL database
2. Update `DATABASE_URL` in backend `.env`
3. Run migrations:

```bash
cd server
npx prisma migrate deploy
```

### Build and Deploy

#### Backend

```bash
cd server
npm run build
npm start
```

#### Frontend

```bash
cd client
npm run build
npm start
```

### Deployment Platforms

#### Recommended Platforms:

**Backend:**

- Railway
- Render
- Heroku
- DigitalOcean App Platform
- AWS EC2/Elastic Beanstalk

**Frontend:**

- Vercel (recommended for Next.js)
- Netlify
- Railway
- Render

**Database:**

- Supabase
- Railway
- Neon
- ElephantSQL
- AWS RDS

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Helmet.js security headers
- Rate limiting
- CORS protection
- Input validation with Zod
- SQL injection prevention with Prisma ORM

## 📊 Tech Stack

### Frontend

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS 4
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

### Backend

- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT
- **Security:** Helmet, CORS, Rate Limiting
- **Logging:** Winston, Morgan
- **Validation:** Zod

## 👥 User Roles & Permissions

### Owner

- Full access to all features
- Manage staff members
- View all analytics
- Configure settings

### Stock Manager

- Manage products and categories
- Process purchases
- View inventory analytics
- Cannot manage staff

### Cashier

- Process sales (POS)
- View sales history
- Cannot manage inventory or staff

## 🔑 Default Credentials

After running migrations, create your first user (Owner) through the sign-up page.

## 📝 API Documentation

API endpoints are available at:

- Health Check: `GET /health`
- Authentication: `/api/auth/*`
- Products: `/api/products/*`
- Categories: `/api/categories/*`
- Sales: `/api/sales/*`
- Purchases: `/api/purchases/*`
- Users: `/api/users/*`
- Analytics: `/api/analytics/*`
- Settings: `/api/settings/*`

## 🐛 Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists

### Port Already in Use

- Backend: Change PORT in `.env`
- Frontend: Use `-p` flag: `npm run dev -- -p 3001`

### CORS Errors

- Verify FRONTEND_URL in backend `.env`
- Check NEXT_PUBLIC_API_URL in frontend `.env.local`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Mitul Movaliya**

- GitHub: [@MitulMovaliya](https://github.com/MitulMovaliya)

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- All contributors and users of this project

---

Made with ❤️ by Mitul Movaliya
