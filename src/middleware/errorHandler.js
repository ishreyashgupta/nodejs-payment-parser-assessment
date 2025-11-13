export default function errorHandler(err, req, res, next) {
  console.error("❌ Internal Server Error:", err);
  res.status(500).json({
    status: "failed",
    status_reason: "Internal server error",
    status_code: "SV01",
  });
}
