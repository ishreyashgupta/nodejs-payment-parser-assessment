import express from "express";
import paymentRoutes from "./routes/paymentRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());

app.use("/payment-instructions", paymentRoutes);

// Global error handler
app.use(errorHandler);

export default app;
