// Load environment variables first
import dotenv from "dotenv";

dotenv.config();

// Import Express application
import app from "./app.js";

// Get server port
const PORT = process.env.PORT || 5000;

// Start backend server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});