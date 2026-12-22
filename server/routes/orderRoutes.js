
import express from "express";
import supabase from "../config/supabase.js";

const router = express.Router();

// Allowed product configuration options
const sizeMultipliers = {
    Small: 1,
    Medium: 1.5,
    Large: 2.25
};

const materialMultipliers = {
    Standard: 1,
    Vinyl: 1.4,
    Premium: 1.8
};

const allowedOrientations = ["Portrait", "Landscape", "Square"];

// POST /api/orders
// Create an order for an authenticated customer
router.post("/", async (req, res) => {
    let createdOrderId = null;

    try {
        // 1. Verify the Supabase access token
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in before placing an order"
            });
        }

        const accessToken = authHeader.split(" ")[1];

        const { data: authData, error: authError } =
            await supabase.auth.getUser(accessToken);

        if (authError || !authData.user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired login session"
            });
        }

        const user = authData.user;

        // 2. Check whether the customer has a profile
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("id")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
            throw profileError;
        }

        if (!profile) {
            return res.status(400).json({
                success: false,
                message: "Customer profile not found. Please contact support."
            });
        }

        // 3. Read and validate customer details
        const {
            name,
            phone,
            address,
            city,
            state,
            pincode,
            items
        } = req.body;

        if (
            !name?.trim() ||
            !phone?.trim() ||
            !address?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !pincode?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all delivery details"
            });
        }

        if (!/^[0-9]{10}$/.test(phone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit phone number"
            });
        }

        if (!/^[0-9]{6}$/.test(pincode.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 6-digit pincode"
            });
        }

        if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty or contains too many items"
            });
        }

        // 4. Recalculate all prices using database values
        const orderItems = [];
        let subtotal = 0;
        let totalDiscount = 0;
        let totalTax = 0;

        const taxRate = Number(process.env.TAX_RATE ?? 18);

        if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
            throw new Error("Invalid TAX_RATE configuration");
        }

        for (const item of items) {
            const productId = Number(item.productId);
            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(productId) ||
                productId < 1 ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 10000 ||
                !sizeMultipliers[item.size] ||
                !materialMultipliers[item.material] ||
                !allowedOrientations.includes(item.orientation)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product configuration in cart"
                });
            }

            // Get the current product price from the database
            const { data: product, error: productError } = await supabase
                .from("products")
                .select("id, name, base_price")
                .eq("id", productId)
                .eq("is_active", true)
                .single();

            if (productError || !product) {
                return res.status(400).json({
                    success: false,
                    message: "One of the selected products is unavailable"
                });
            }

            const unitPrice =
                Number(product.base_price) *
                sizeMultipliers[item.size] *
                materialMultipliers[item.material];

            const itemSubtotal = unitPrice * quantity;

            // Find the highest eligible volume discount
            const { data: discount, error: discountError } = await supabase
                .from("volume_discounts")
                .select("discount_percentage")
                .eq("product_id", product.id)
                .lte("minimum_quantity", quantity)
                .order("minimum_quantity", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (discountError) {
                throw discountError;
            }

            const discountPercentage =
                Number(discount?.discount_percentage || 0);

            const discountAmount =
                itemSubtotal * discountPercentage / 100;

            const taxableAmount = itemSubtotal - discountAmount;
            const itemTax = taxableAmount * taxRate / 100;
            const itemTotal = taxableAmount + itemTax;

            subtotal += itemSubtotal;
            totalDiscount += discountAmount;
            totalTax += itemTax;

            orderItems.push({
                product_id: product.id,
                quantity,
                unit_price: Number(unitPrice.toFixed(2)),
                configuration: {
                    product_name: product.name,
                    size: item.size,
                    material: item.material,
                    orientation: item.orientation,
                    discount_percentage: discountPercentage,
                    discount_amount: Number(discountAmount.toFixed(2)),
                    tax_amount: Number(itemTax.toFixed(2)),
                    total: Number(itemTotal.toFixed(2))
                }
            });
        }

        // 5. Calculate final order total
        const finalTotal = subtotal - totalDiscount + totalTax;

        // 6. Save the order
        const { data: order, error: orderError } = await supabase
            .from("orders")
            .insert({
                customer_id: user.id,
                total_amount: Number(finalTotal.toFixed(2)),
                tax_amount: Number(totalTax.toFixed(2)),
                payment_status: "pending",
                order_status: "pending",
                customer_name: name.trim(),
                customer_phone: phone.trim(),
                customer_email: user.email || "",
                delivery_address: address.trim(),
                delivery_city: city.trim(),
                delivery_state: state.trim(),
                delivery_pincode: pincode.trim()
            })
            .select("id, total_amount, tax_amount, payment_status, order_status, created_at")
            .single();

        if (orderError) {
            throw orderError;
        }

        createdOrderId = order.id;

        // 7. Save the order items
        const itemsToInsert = orderItems.map((item) => ({
            ...item,
            order_id: order.id
        }));

        const { error: itemsError } = await supabase
            .from("order_items")
            .insert(itemsToInsert);

        if (itemsError) {
            throw itemsError;
        }

        // 8. Return successful order response
        return res.status(201).json({
            success: true,
            message: "Order created successfully",
            order: {
                id: order.id,
                subtotal: Number(subtotal.toFixed(2)),
                discount: Number(totalDiscount.toFixed(2)),
                tax: Number(totalTax.toFixed(2)),
                total: Number(finalTotal.toFixed(2)),
                paymentStatus: order.payment_status,
                orderStatus: order.order_status,
                createdAt: order.created_at
            }
        });

    } 
   catch (error) {
    console.error("ORDER CREATION FAILED:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
    });

    if (createdOrderId !== null) {
        const { error: cleanupError } = await supabase
            .from("orders")
            .delete()
            .eq("id", createdOrderId);

        if (cleanupError) {
            console.error("ORDER CLEANUP FAILED:", cleanupError);
        }
    }

    return res.status(500).json({
        success: false,
        message: "Unable to create your order. Please try again.",
        debug: process.env.NODE_ENV !== "production"
            ? error.message
            : undefined
    });
}
});



// GET /api/orders
// Get all orders for the logged-in customer
router.get("/", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in to view your orders"
            });
        }

        const accessToken = authHeader.split(" ")[1];

        const { data: authData, error: authError } =
            await supabase.auth.getUser(accessToken);

        if (authError || !authData.user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired login session"
            });
        }

        const user = authData.user;

        const { data: orders, error } = await supabase
            .from("orders")
            .select(`
                id,
                total_amount,
                tax_amount,
                payment_status,
                order_status,
                created_at
            `)
            .eq("customer_id", user.id)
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
        console.error("FETCH ORDERS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your orders"
        });
    }
});


// GET /api/orders/:id
// Get details of one order belonging to the logged-in customer
router.get("/:id", async (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in to view order details"
            });
        }

        const accessToken = authHeader.split(" ")[1];

        const { data: authData, error: authError } =
            await supabase.auth.getUser(accessToken);

        if (authError || !authData.user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired login session"
            });
        }

        const orderId = Number(req.params.id);

        if (!Number.isSafeInteger(orderId) || orderId < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid order number"
            });
        }

        const { data: order, error: orderError } = await supabase
            .from("orders")
            .select("*")
            .eq("id", orderId)
            .eq("customer_id", authData.user.id)
            .maybeSingle();

        if (orderError) {
            throw orderError;
        }

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const { data: items, error: itemsError } = await supabase
            .from("order_items")
            .select(`
                id,
                product_id,
                quantity,
                unit_price,
                configuration
            `)
            .eq("order_id", order.id);

        if (itemsError) {
            throw itemsError;
        }

        return res.status(200).json({
            success: true,
            order: {
                ...order,
                items
            }
        });

    } catch (error) {
        console.error("FETCH ORDER DETAILS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch order details"
        });
    }
});


export default router;

