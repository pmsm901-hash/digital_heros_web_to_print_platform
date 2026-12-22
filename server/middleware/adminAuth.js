import supabase from "../config/supabase.js";

export default async function adminAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please log in to continue."
            });
        }

        const accessToken = authHeader.split(" ")[1];

        const { data: authData, error: authError } =
            await supabase.auth.getUser(accessToken);

        if (authError || !authData.user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired login session."
            });
        }

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("id, role")
            .eq("id", authData.user.id)
            .maybeSingle();

        if (profileError) {
            throw profileError;
        }

        if (!profile || profile.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access is required."
            });
        }

        req.adminUser = authData.user;

        next();
    } catch (error) {
        console.error("Admin authentication error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify admin access."
        });
    }
}