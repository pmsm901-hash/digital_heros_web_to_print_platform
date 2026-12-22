import express from "express";
import supabase from "../config/supabase.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

router.use(adminAuth);

// GET /api/admin/orders
// Get all customer orders
router.get("/orders", async (req, res) => {
    try {
        const { data: orders, error } = await supabase
            .from("orders")
            .select(`
                id,
                customer_id,
                customer_name,
                customer_email,
                customer_phone,
                delivery_address,
                delivery_city,
                delivery_state,
                delivery_pincode,
                total_amount,
                tax_amount,
                payment_status,
                order_status,
                created_at
            `)
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        console.error("Admin orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch all orders."
        });
    }
});

// GET /api/admin/stats
// Get dashboard statistics
router.get("/stats", async (req, res) => {
    try {
        const { data: orders, error } = await supabase
            .from("orders")
            .select("id, total_amount, payment_status, order_status");

        if (error) {
            throw error;
        }

        const totalOrders = orders.length;

        const pendingOrders = orders.filter(
            order => order.order_status === "pending"
        ).length;

        const completedOrders = orders.filter(
            order => ["completed", "delivered"].includes(
                (order.order_status || "").toLowerCase()
            )
        ).length;

        const totalRevenue = orders
            .filter(order =>
                (order.payment_status || "").toLowerCase() === "paid"
            )
            .reduce(
                (total, order) =>
                    total + Number(order.total_amount || 0),
                0
            );

        return res.status(200).json({
            success: true,
            stats: {
                totalOrders,
                pendingOrders,
                completedOrders,
                totalRevenue
            }
        });
    } catch (error) {
        console.error("Admin stats error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics."
        });
    }
});

// PUT /api/admin/orders/:id/status
// Update an order's status
router.put("/orders/:id/status", async (req, res) => {
    try {
        const orderId = req.params.id;
        const { status } = req.body;

        const allowedStatuses = [
            "quote",
            "pending",
            "processing",
            "shipped",
            "delivered",
            "completed",
            "cancelled"
        ];

        if (!/^[0-9]+$/.test(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        if (
            typeof status !== "string" ||
            !allowedStatuses.includes(status.toLowerCase())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const { data: order, error } = await supabase
            .from("orders")
            .update({
                order_status: status.toLowerCase()
            })
            .eq("id", orderId)
            .select(`
                id,
                order_status,
                payment_status,
                total_amount
            `)
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order
        });
    } catch (error) {
        console.error("Admin status update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update order status."
        });
    }
});

// GET /api/admin/orders/:id - Get individual order details
router.get("/orders/:id", async (req, res) => {
    try {
        const orderId = req.params.id;

        if (!/^[0-9]+$/.test(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const { data: order, error: orderError } = await supabase
            .from("orders")
            .select("*")
            .eq("id", orderId)
            .maybeSingle();

        if (orderError) throw orderError;

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const { data: items, error: itemsError } = await supabase
            .from("order_items")
            .select("id, product_id, quantity, unit_price, configuration")
            .eq("order_id", orderId);

        if (itemsError) throw itemsError;

        const productIds = [
            ...new Set((items || []).map(item => item.product_id).filter(Boolean))
        ];

        let products = [];

        if (productIds.length > 0) {
            const { data, error } = await supabase
                .from("products")
                .select("id, name, slug")
                .in("id", productIds);

            if (error) throw error;
            products = data || [];
        }

        const orderItems = (items || []).map(item => ({
            ...item,
            product: products.find(
                product => product.id === item.product_id
            ) || null
        }));

        return res.status(200).json({
            success: true,
            order: {
                ...order,
                items: orderItems
            }
        });

    } catch (error) {
        console.error("Admin order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch order details."
        });
    }
});

export default router;