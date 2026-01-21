require("dotenv").config();

const express = require("express");
const webhookRoutes = require("./routes/webhook");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Routes
app.use("/webhook", webhookRoutes);

// Fallback to avoid crashes on unexpected paths
app.use((req, res) => {
  res.status(404).json({ status: "not_found" });
});

app.listen(PORT, () => {
  console.log(`WhatsApp chatbot server running on port ${PORT}`);
});

