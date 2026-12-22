
import express from "express";
import supabase from "../config/supabase.js";

const router = express.Router();

// GET: Fetch all active products
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("products")
            .select(`
                *,
                product_categories (
                    name,
                    slug
                )
            `)
            .eq("is_active", true)
            .order("id", { ascending: true });

        if (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }

        res.status(200).json({
            success: true,
            products: data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// GET: Fetch one product using its ID
router.get("/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("products")
            .select("*")
            .eq("id", req.params.id)
            .single();

        if (error) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product: data
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

export default router;
