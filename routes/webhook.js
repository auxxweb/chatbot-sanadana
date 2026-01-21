const express = require("express");
const mainMenuFlow = require("../flows/mainMenu");
const hairFlow = require("../flows/hairFlow");
const pilesFlow = require("../flows/pilesFlow");
const sessionStore = require("../services/sessionStore");
const whatsappService = require("../services/whatsappService");

const router = express.Router();

const GREETINGS = ["hi", "hello", "start"];

// GET /webhook - Meta verification
router.get("/", (req, res) => {
  const verifyToken = process.env.VERIFY_TOKEN;
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === verifyToken) {
    console.log("Webhook verified");
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

// POST /webhook - Incoming messages
router.post("/", async (req, res) => {
  // Example payloads (text / button reply):
  // Text:
  // { "entry":[{"changes":[{"value":{"messages":[{"from":"<phone>","type":"text","text":{"body":"hi"}}]}]}]} }
  // Button reply:
  // { "entry":[{"changes":[{"value":{"messages":[{"from":"<phone>","type":"interactive","interactive":{"type":"button_reply","button_reply":{"id":"hair","title":"Hair Problems"}}}]}]}]} }
  try {
    const change = req.body?.entry?.[0]?.changes?.[0]?.value;
    const message = change?.messages?.[0];

    // Ignore non-message events
    if (!message) {
      return res.sendStatus(200);
    }

    const from = message.from; // sender phone
    const msgType = message.type;
    let text = "";
    let buttonId = null;

    if (msgType === "text") {
      text = (message.text?.body || "").trim();
    } else if (msgType === "interactive") {
      const interactive = message.interactive;
      if (interactive?.type === "button_reply") {
        buttonId = interactive.button_reply.id;
        text = interactive.button_reply.title;
      } else if (interactive?.type === "list_reply") {
        buttonId = interactive.list_reply.id;
        text = interactive.list_reply.title;
      }
    } else {
      return res.sendStatus(200);
    }

    console.log("Incoming message", { from, text, buttonId, type: msgType });
    await handleIncomingMessage(from, text, buttonId);

    return res.sendStatus(200);
  } catch (err) {
    console.error("Error handling webhook", err);
    return res.sendStatus(500);
  }
});

async function handleIncomingMessage(userId, text, buttonId) {
  const session = sessionStore.getSession(userId);
  const normalized = (text || "").toLowerCase();

  // Stage-specific handling
  switch (session.stage) {
    case "WAITING_ADDRESS": {
      if (!text || text.length < 10) {
        return whatsappService.sendTextMessage(
          userId,
          "Please provide a valid delivery address (at least 10 characters)."
        );
      }
      sessionStore.updateSession(userId, { address: text, stage: "WAITING_PHONE" });
      return whatsappService.sendTextMessage(
        userId,
        "Got it! Please share your phone number for COD."
      );
    }
    case "WAITING_PHONE": {
      if (!isValidPhone(text)) {
        return whatsappService.sendTextMessage(
          userId,
          "Please provide a valid phone number (digits only, 7-15 characters)."
        );
      }
      sessionStore.updateSession(userId, { phone: text, stage: "CONFIRMED" });
      await sendOrderConfirmation(userId);
      sessionStore.resetSession(userId);
      return;
    }
    default:
      break;
  }

  // Greeting or fresh user triggers main menu
  if (!session.lastInteraction || GREETINGS.includes(normalized)) {
    sessionStore.updateSession(userId, { stage: "IDLE" });
    return sendMainMenu(userId);
  }

  // Route based on button replies or keywords
  switch (buttonId || normalized) {
    case "hair":
      sessionStore.updateSession(userId, { selectedProduct: "Hair Care Kit", stage: "IDLE" });
      return sendHairFlow(userId);
    case "piles":
      sessionStore.updateSession(userId, { selectedProduct: "Digestion Relief Pack", stage: "IDLE" });
      return sendPilesFlow(userId);
    case "catalog":
      return whatsappService.sendTextMessage(
        userId,
        "Catalog preview:\n1) Hair Care Kit - ₹499\n2) Digestion Relief Pack - ₹459\nReply 'hair' or 'piles' to explore, or tap buttons."
      );
    case "hair_order":
      sessionStore.updateSession(userId, { selectedProduct: "Hair Care Kit", stage: "WAITING_ADDRESS" });
      return whatsappService.sendTextMessage(
        userId,
        "Great choice! Please share your delivery address."
      );
    case "piles_order":
      sessionStore.updateSession(userId, { selectedProduct: "Digestion Relief Pack", stage: "WAITING_ADDRESS" });
      return whatsappService.sendTextMessage(
        userId,
        "Noted. Please share your delivery address."
      );
    case "main_menu":
      sessionStore.updateSession(userId, { stage: "IDLE" });
      return sendMainMenu(userId);
    default:
      // Fallback: show menu to keep flow predictable
      return sendMainMenu(userId);
  }
}

function isValidPhone(value = "") {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

async function sendMainMenu(userId) {
  const { bodyText, buttons } = mainMenuFlow();
  return whatsappService.sendButtonMessage(userId, bodyText, buttons);
}

async function sendHairFlow(userId) {
  const { bodyText, buttons } = hairFlow();
  return whatsappService.sendButtonMessage(userId, bodyText, buttons);
}

async function sendPilesFlow(userId) {
  const { bodyText, buttons } = pilesFlow();
  return whatsappService.sendButtonMessage(userId, bodyText, buttons);
}

async function sendOrderConfirmation(userId) {
  const session = sessionStore.getSession(userId);
  const summary = [
    "Order confirmed (COD).",
    `Product: ${session.selectedProduct || "Not specified"}`,
    `Address: ${session.address || "Not provided"}`,
    `Phone: ${session.phone || "Not provided"}`,
    "We will process your order shortly. Thank you!"
  ].join("\n");

  await whatsappService.sendTextMessage(userId, summary);
  return whatsappService.sendTextMessage(
    userId,
    "Need anything else? Type 'hi' anytime to see the menu."
  );
}

module.exports = router;

