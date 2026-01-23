## WhatsApp Chatbot Backend (Express + WhatsApp Cloud API v19)

- Production-ready Node.js backend using the official Meta WhatsApp Cloud API.
- Handles webhook verification, text messages, interactive buttons, and a COD order flow with in-memory sessions.

### Tech stack
- Node.js, Express
- Axios
- dotenv
- In-memory session store (no DB)

### Project structure
```
whatsapp-chatbot
├── index.js
├── routes/
│   └── webhook.js
├── services/
│   ├── sessionStore.js
│   └── whatsappService.js
├── flows/
│   ├── mainMenu.js
│   ├── hairFlow.js
│   └── pilesFlow.js
└── package.json
```

### Environment variables
Create a `.env` file in the project root:
```
PORT=3000
PHONE_NUMBER_ID=your_phone_number_id
ACCESS_TOKEN=your_access_token
VERIFY_TOKEN=your_verify_token
```

### Run locally
```
npm install
npm run dev  # or: npm start
```

### Webhook setup (Meta)
- **Callback URL must be:** `https://<your-domain>/webhook` (must include `/webhook` at the end)
- Verify token must match `VERIFY_TOKEN` from your `.env` file
- Subscribe to `messages` events in Meta dashboard

### Notes
- Buttons: interactive reply buttons (Hair Problems, Piles / Digestion, View Catalog).
- Order flow: collects address, phone, then sends COD confirmation. Session is in-memory; reset on process restart.

