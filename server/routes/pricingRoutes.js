
import express from "express";
import supabase from "../config/supabase.js";

const router = express.Router();

// Allowed size price multipliers
const sizeMultipliers = {
    Small: 1,
    Medium: 1.5,
    Large: 2.25
};

// Allowed material price multipliers
const materialMultipliers = {
    Standard: 1,
    Vinyl: 1.4,
    Premium: 1.8
};

// POST: Calculate product price
router.post("/quote", async (req, res) => {
    try {
        const { productId, size, material, orientation, quantity } = req.body;

        // Validate input
        if (
            !Number.isInteger(Number(productId)) ||
            !sizeMultipliers[size] ||
            !materialMultipliers[material] ||
            !["Portrait", "Landscape", "Square"].includes(orientation) ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 1 ||
            Number(quantity) > 10000
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product configuration"
            });
        }

        // Get product from database
        const { data: product, error } = await supabase
            .from("products")
            .select("id, name, base_price")
            .eq("id", Number(productId))
            .eq("is_active", true)
            .single();

        if (error || !product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const qty = Number(quantity);

        // Calculate base price
        const unitPrice =
            Number(product.base_price) *
            sizeMultipliers[size] *
            materialMultipliers[material];

        const subtotal = unitPrice * qty;

        // Find the highest eligible volume discount
        const { data: discount, error: discountError } = await supabase
            .from("volume_discounts")
            .select("discount_percentage, minimum_quantity")
            .eq("product_id", product.id)
            .lte("minimum_quantity", qty)
            .order("minimum_quantity", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (discountError) {
            throw discountError;
        }

        const discountPercentage =
            Number(discount?.discount_percentage || 0);

        const discountAmount =
            subtotal * discountPercentage / 100;

        const taxableAmount = subtotal - discountAmount;

        // Tax rate is configured in server/.env
        const taxRate = Number(process.env.TAX_RATE ?? 18);

        if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) {
            throw new Error("Invalid TAX_RATE configuration");
        }

        const taxAmount = taxableAmount * taxRate / 100;
        const total = taxableAmount + taxAmount;

        res.json({
            success: true,
            quote: {
                productName: product.name,
                quantity: qty,
                unitPrice: Number(unitPrice.toFixed(2)),
                subtotal: Number(subtotal.toFixed(2)),
                discountPercentage,
                discountAmount: Number(discountAmount.toFixed(2)),
                taxableAmount: Number(taxableAmount.toFixed(2)),
                taxRate,
                taxAmount: Number(taxAmount.toFixed(2)),
                total: Number(total.toFixed(2))
            }
        });

    } catch (error) {
        console.error("Pricing error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to calculate product price"
        });
    }
});

export default router;
