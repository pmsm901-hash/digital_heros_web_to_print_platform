# Digital Heroes – Web-to-Print Platform

## 1. Project Overview

**Digital Heroes** is a web-to-print application that allows customers to browse printing products, customize product configurations, calculate prices, place orders, and manage their orders online.

The platform also provides an admin panel for managing orders and monitoring customer purchases.

The project is developed using Next.js, React, Node.js, Express.js, and Supabase.

## 2. Technology Stack

### Frontend
- Next.js 16
- React 19
- JavaScript
- Tailwind CSS
- CSS
- Fabric.js 7
- Lucide React

### Backend
- Node.js
- Express.js
- REST APIs
- Supabase JavaScript Client

### Database and Authentication
- Supabase Authentication
- Supabase PostgreSQL Database
- Role-based access using user profiles

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman / PowerShell
- Supabase Dashboard
- npm

## 3. Project Folder Structure

digital_heros/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── dashboard/
│   │   │   ├── designer/
│   │   │   ├── login/
│   │   │   ├── products/
│   │   │   ├── register/
│   │   │   ├── globals.css
│   │   │   └── layout.js
│   │   │
│   │   ├── components/
│   │   └── lib/
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── supabase.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── pricingRoutes.js
│   │   └── productRoutes.js
│   │
│   ├── app.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md


*Note: This is the main project structure; individual files and folders may change during development.*

## 4. Implemented Features

### Phase 1 – Project Setup

- Created the Digital Heroes project.
- Set up the Next.js frontend.
- Set up the Node.js and Express backend.
- Configured the frontend and backend development environments.
- Connected the application with Supabase.
- Configured API communication between frontend and backend.

### Phase 2 – User Authentication

- Customer registration.
- Customer login.
- Supabase Authentication integration.
- User session management.
- Access token handling.
- User profile management.
- Authentication-protected API requests.

### Phase 3 – Product Management

- Product listing page.
- Product details page.
- Product information display.
- Product configuration options.
- Product size selection.
- Material selection.
- Orientation selection.
- Quantity selection.
- Dynamic product details using product slugs.
- Backend product API integration.

### Phase 4 – Pricing, Cart and Orders

#### Dynamic Pricing
- Backend-based price calculation.
- Quantity-based pricing.
- Volume discount calculation.
- Subtotal calculation.
- Discount calculation.
- Tax calculation.
- Final order total calculation.

#### Shopping Cart
- Add products to cart.
- Store product configurations.
- Update product quantities.
- Remove products.
- Display cart totals.
- Store cart information using browser local storage.

#### Checkout and Order Management
- Customer checkout form.
- Customer delivery information.
- Supabase authentication verification.
- Backend order creation API.
- Order item storage in the database.
- Server-side price calculation.
- Order number generation.
- Order confirmation screen.
- Pending payment status.
- Customer order history and order details.

### Phase 5 – Online Product Designer

Implemented an interactive product designer using Fabric.js.

#### Designer Features
- Initialize the design canvas.
- Add custom text.
- Move text elements.
- Resize text elements.
- Rotate text elements.
- Upload images.
- Add images to the canvas.
- Change element colors.
- Select canvas objects.
- Delete selected elements.
- Save designs.
- Restore saved designs.

The designer allows customers to create and customize their designs before proceeding with the ordering workflow.

## 5. Customer Login

Customers can register and log in using Supabase Authentication.

Customer functionality includes:

- Create a customer account.
- Log in to the application.
- Access customer dashboard.
- Browse products.
- Customize products.
- Manage shopping cart.
- Place orders.
- View order information.

## 6. Admin Login and Dashboard

Digital Heroes includes an admin login and administration area.

### Admin Authentication
- Admin account authentication using Supabase.
- Admin role maintained in the `profiles` database table.
- Role-based admin access.
- Authenticated requests to admin APIs.

### Admin Dashboard
- Access the admin dashboard.
- View customer orders.
- Retrieve order information.
- Monitor order status.
- View payment status.
- Access order details through the admin APIs.

**Important:** The admin role must be assigned to the appropriate user profile in Supabase. A normal customer account should not automatically receive admin access.

## 7. Database Structure

The application uses Supabase PostgreSQL.

Main database tables used in the project include:

| Table | Purpose |
|---|---|
| `auth.users` | User authentication |
| `profiles` | User profile and role information |
| `products` | Product information |
| `volume_discounts` | Quantity-based discounts |
| `orders` | Customer order information |
| `order_items` | Individual products in orders |

### Orders Table

Important fields include:

- `id`
- `customer_id`
- `total_amount`
- `tax_amount`
- `payment_status`
- `order_status`
- `customer_name`
- `customer_phone`
- `customer_email`
- `delivery_address`
- `delivery_city`
- `delivery_state`
- `delivery_pincode`
- `created_at`

## 8. Backend API Structure

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend status |
| GET | `/api/products` | Retrieve products |
| GET | `/api/products/:id` | Retrieve product details |
| POST | `/api/pricing/quote` | Calculate product pricing |
| POST | `/api/orders` | Create customer order |
| GET | `/api/orders` | Retrieve customer orders |
| GET | `/api/orders/:id` | Retrieve a specific customer order |
| Admin APIs | `/api/admin/*` | Admin order management |

All protected APIs require the appropriate authentication and authorization.

## 9. Environment Configuration

### Frontend – `client/.env.local`

env
NEXT_PUBLIC_API_URL=http://localhost:5000


### Backend – `server/.env`

env
PORT=5000
FRONTEND_URL=http://localhost:3000

SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

JWT_SECRET=your_jwt_secret

TAX_RATE=18



## 10. How to Run the Project

### Step 1 – Start Backend

Open PowerShell:

powershell
npm install
npm run dev


Backend runs at:

text
http://localhost:5000


Health check:

text
http://localhost:5000/api/health


### Step 2 – Start Frontend

Open another PowerShell terminal:

powershell
npm install
npm run dev


Frontend runs at:

text
http://localhost:3000


## 11. Current Development Status

| Phase | Module | Status |
|---|---|---|
| Phase 1 | Project Setup | Completed |
| Phase 2 | User Authentication | Implemented |
| Phase 3 | Product Management | Implemented |
| Phase 4 | Pricing, Cart and Orders | Implemented |
| Phase 5 | Online Product Designer | Basic features working |
| Phase 6 | Payment Gateway Integration | Upcoming |
| Phase 7 | Proof Management | Upcoming |
| Phase 8 | Customer Dashboard Enhancements | Upcoming |
| Phase 9 | Admin and Production Enhancements | Upcoming |
| Phase 10 | Print File Generation | Upcoming |
| Phase 11 | Testing and Deployment | Upcoming |

## 12. Upcoming Development

### Phase 6 – Payment Gateway
- Razorpay integration.
- Payment order creation.
- Secure payment verification.
- Payment success and failure handling.
- Update payment status.
- Store transaction details.

### Phase 7 – Proof Management
- Design proof versions.
- Customer revision requests.
- Design approval.
- Proof history.

### Phase 8 – Customer Dashboard
- Order history.
- Saved designs.
- Invoice downloads.
- Reorder functionality.

### Phase 9 – Admin and Production Management
- Customer management.
- Advanced order management.
- Production pipeline.
- Order tracking.
- Reports and analytics.

### Phase 10 – Print File Generation
- PDF generation.
- PNG export.
- CSV data merge.
- Production-ready downloads.

### Phase 11 – Testing and Deployment
- Frontend testing.
- Backend API testing.
- Database testing.
- Authentication testing.
- GitHub repository management.
- Supabase production configuration.
- Frontend deployment.
- Backend deployment.

## 13. Project Objective

The main objective of Digital Heroes is to develop a complete online printing platform where customers can select printing products, customize designs, calculate prices, place orders, and track their orders.

The platform also provides administrators with tools to manage orders and support the printing production workflow.

---

**Project Name:** Digital Heroes  
**Project Type:** Web-to-Print E-commerce Application  
**Frontend:** Next.js and React  
**Backend:** Node.js and Express.js  
**Database:** Supabase PostgreSQL  
**Designer:** Fabric.js  
**Development Progress:** Up to Phase 5