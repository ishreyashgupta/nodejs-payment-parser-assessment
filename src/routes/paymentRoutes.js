import express from "express";
import { processPaymentInstruction } from "../controllers/paymentController.js";

const router = express.Router();

router.post("/", processPaymentInstruction);

export default router;
