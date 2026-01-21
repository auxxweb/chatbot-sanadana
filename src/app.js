const express = require("express");

const app = express();

// Global middlewares
app.use(express.json());

// Basic health check route
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Placeholder for future WhatsApp chatbot routes
// Example (to be implemented later):
// app.post("/webhook/whatsapp", (req, res) => { ... });

module.exports = app;

