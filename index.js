require("dotenv").config();

const express = require("express");
const axios = require("axios");
const webhookRoutes = require("./routes/webhook");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

// Test route to send a manual message via WhatsApp Cloud API v19
app.get("/send-test", async (req, res) => {
  try {
    await axios.post(
      `https://graph.facebook.com/v19.0/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: "919497577660", // Your personal number
        type: "text",
        text: { body: "Hello from Sanadana Herbals 👋" }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.send("Test message sent");
  } catch (err) {
    console.error("Error sending test message", err.response?.data || err.message);
    res.status(500).send("Failed to send test message");
  }
});

// Webhook routes
app.use("/webhook", webhookRoutes);

// Fallback to avoid crashes on unexpected paths
app.use((req, res) => {
  res.status(404).json({ status: "not_found" });
});

app.listen(PORT, () => {
  console.log(`WhatsApp chatbot server running on port ${PORT}`);
});

