
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import productRoutes from "./routes/productRoutes.js";
import pricingRoutes from "./routes/pricingRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();

// Security and middleware
app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json());

// Health check API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Digital Heroes API is running"
    });
});

// Product API
app.use("/api/products", productRoutes);

// Pricing API
app.use("/api/pricing", pricingRoutes);

//Order API
app.use("/api/orders", orderRoutes);

//Admin Api
app.use("/api/admin", adminRoutes);

export default app;
