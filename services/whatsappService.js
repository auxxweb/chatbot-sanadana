const axios = require("axios");

const BASE_URL = "https://graph.facebook.com/v19.0";
const phoneNumberId = process.env.PHONE_NUMBER_ID;
const accessToken = process.env.ACCESS_TOKEN;

if (!phoneNumberId || !accessToken) {
  console.warn("PHONE_NUMBER_ID or ACCESS_TOKEN is not set. WhatsApp sends will fail.");
}

async function sendTextMessage(to, text) {
  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: text }
  };
  return sendMessage(payload);
}

async function sendButtonMessage(to, bodyText, buttonsArray = []) {
  const formattedButtons = buttonsArray.map((btn) => ({
    type: "reply",
    reply: {
      id: btn.id,
      title: btn.title
    }
  }));

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: bodyText },
      action: { buttons: formattedButtons }
    }
  };
  return sendMessage(payload);
}

async function sendMessage(payload) {
  try {
    const url = `${BASE_URL}/${phoneNumberId}/messages`;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`
    };

    const response = await axios.post(url, payload, { headers });
    console.log("WhatsApp API response", response.data);
    return response.data;
  } catch (err) {
    const errorData = err.response?.data || err.message;
    console.error("WhatsApp API error", errorData);
  }
}

module.exports = {
  sendTextMessage,
  sendButtonMessage
};

