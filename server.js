const express = require("express");
const http = require("http");
const app = require("./app.js"); // First app (v1)
require("dotenv").config();
const morgan = require("morgan");
const axios = require("axios");
// const sequelize = require("./src/config/db");
// const {
//   cacheMiddleware,
//   clearUserCache,
// } = require("./src_v2/middle_ware/catche");

// Create a parent Express app to mount both apps
const parentApp = express();

// Apply global middleware
// parentApp.use(express.json()); // Body parser for JSON
// parentApp.use(express.urlencoded({ extended: true })); // Body parser for URL-encoded data
// parentApp.use(require("cors")()); // Apply CORS globally

morgan.token("location", (req) => {
  return req.geoLocation
    ? `${req.geoLocation.city}, ${req.geoLocation.region}, ${req.geoLocation.country}`
    : "Unknown, Unknown, Unknown";
});
parentApp.use(express.json());
// parentApp.use(
//   morgan(
//     ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" ":location"'
//   )
// );
// const initializeDatabase = async () => {
//   try {
//     await sequelize.sync({ force: false });
//     console.log("✅ Database connected successfully");
//   } catch (error) {
//     console.error("❌ Database connection failed:", error);
//     process.exit(1);
//   }
// };
// initializeDatabase();
// parentApp.use((req, res, next) => {
//   if (req.method === "GET") {
//     return cacheMiddleware(req, res, next);
//   }
//   if (req.method === "POST") {
//     return clearUserCache(req, res, next);
//   }
//   if (req.method === "PATCH") {
//     return clearUserCache(req, res, next);
//   }
//   next();
// });

// Root route for the parent app
// Mount the apps on their respective endpoints
// parentApp.use("/api/v1", app); // Routes for app (v1)
// parentApp.use("/api/v2", appv2); // Routes for appv2 (v2)

parentApp.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Schoolbridge API",
    versions: {
      v1: "/api/v1",
      v2: "/api/v2",
    },
    documentation:
      process.env.API_DOCS_URL || "https://api.schoolbridge.com/docs",
    timestamp: new Date().toISOString(),
  });
});
// Verification endpoint (GET)
parentApp.get("/webhook", (req, res) => {
  console.log("Received a verification request.");

  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  console.log({ mode, token, challenge });
  res.status(200).send(challenge);

  // Replace 'YOUR_VERIFY_TOKEN' with the token you set in WhatsApp Developer Console
  const VERIFY_TOKEN = "12345";

  if (mode && token) {
    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      console.log("WEBHOOK_VERIFIED");
      res.status(200).send(challenge);
    } else {
      console.error("Verification failed. Tokens do not match.");
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400); // Bad Request if mode or token is missing
  }
});

// Message receipt endpoint (POST)
parentApp.post("/webhook", (req, res) => {
  console.log("Received a webhook event:", req.body);

  // Ensure there is data sent
  if (!req.body || !req.body.entry) {
    console.error("No entry data in request body");
    return res.sendStatus(400);
  }

  // Process each entry
  req.body.entry.forEach((entry) => {
    const webhookEvent = entry.changes[0];
    console.log(JSON.stringify(webhookEvent) + "webhookEvent");

    if (webhookEvent.field === "messages") {
      const value = webhookEvent.value;
      const messages = value.messages;
      const contacts = value.contacts;
      console.log(JSON.stringify(messages) + "message");
      console.log(JSON.stringify(contacts) + "contacts");

      if (messages) {
        messages.forEach((message) => {
          const senderId = message.from;
          const messageId = message.id;
          const timestamp = message.timestamp;
          const messageText = message.text?.body || "No text content";
          const messageType = message.type;

          console.log("Message Details:");
          console.log(`Sender ID: ${senderId}`);
          console.log(`Message ID: ${messageId}`);
          console.log(`Timestamp: ${new Date(timestamp * 1000).toISOString()}`);
          console.log(`Message Text: ${messageText}`);
          console.log(`Message Type: ${messageType}`);

          // Optionally, get contact name
          const contactName = value.contacts[0]?.profile?.name || "Unknown";
          console.log(`Contact Name: ${contactName}`);
        });
      }
    }
  });

  // Acknowledge the webhook request
  res.sendStatus(200);
});

// Reusable function to send WhatsApp message
async function sendWhatsAppMessage(to, messageBody) {
  const phoneNumberId = "787750534424292"; // Replace with your phone number ID
  const accessToken =
    "EAAL55gKpU4sBPtFAbj5QlxrKN4JdiEZCkAz65AhZBDOZCGsVo7l1l6ItEqXQ1ZAVJcn8dgG0hMmGeSUZBHmHoqEAIzmeuxYQ8qvhjay8ZBX11WYjtvU5wVZBzZCdwfnv4aRB8oylXSFYp5YQQyNl7MKnDfvh7BVclqnZBP8ZAapZCQRY6ZBt79uykoBjNPW72wZBzDJyv5KzsJHHClce9CnLFZCB0ZC8qsmSocrNS7M6qaGhEdUXgZDZD"; // Replace with your access token
  const apiUrl = `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`;

  try {
    const response = await axios.post(
      apiUrl,
      {
        messaging_product: "whatsapp",
        to: to,
        type: "text",
        text: {
          body: messageBody,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    console.log("Message sent successfully:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "Error sending message:",
      error.response?.data || error.message
    );
    throw error; // Re-throw to handle upstream if needed
  }
}
async function sendWhatsAppMessagee(to, messageBody, templateOptions = null) {
  const phoneNumberId = "787750534424292"; // Replace with your phone number ID
  const accessToken =
    "EAAL55gKpU4sBPtFAbj5QlxrKN4JdiEZCkAz65AhZBDOZCGsVo7l1l6ItEqXQ1ZAVJcn8dgG0hMmGeSUZBHmHoqEAIzmeuxYQ8qvhjay8ZBX11WYjtvU5wVZBzZCdwfnv4aRB8oylXSFYp5YQQyNl7MKnDfvh7BVclqnZBP8ZAapZCQRY6ZBt79uykoBjNPW72wZBzDJyv5KzsJHHClce9CnLFZCB0ZC8qsmSocrNS7M6qaGhEdUXgZDZD"; // Replace with your access token
  const apiUrl = `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`;

  let payload = {
    messaging_product: 'whatsapp',
    to: to,
    recipient_type: 'individual',
  };

  if (templateOptions) {
    // Template mode
    payload.type = 'template';
    payload.template = {
      name: templateOptions.name,
      language: templateOptions.language || { code: 'en_US' },  // Fixed: Ensure it's an object
      components: templateOptions.components || [],
    };
  } else {
    // Plain text fallback
    payload.type = 'text';
    payload.text = { body: messageBody };
  }

  try {
    const response = await axios.post(apiUrl, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    console.log('API Response (Success):', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('API Error:', JSON.stringify(error.response?.data, null, 2));
    throw error;
  }
}

// // Reusable function to send WhatsApp message (now supports templates with buttons)
// async function sendWhatsAppMessagee(to, messageBody, templateOptions = null) {
//   const phoneNumberId = "787750534424292"; // Replace with your phone number ID
//   const accessToken =
//     "EAAL55gKpU4sBPtFAbj5QlxrKN4JdiEZCkAz65AhZBDOZCGsVo7l1l6ItEqXQ1ZAVJcn8dgG0hMmGeSUZBHmHoqEAIzmeuxYQ8qvhjay8ZBX11WYjtvU5wVZBzZCdwfnv4aRB8oylXSFYp5YQQyNl7MKnDfvh7BVclqnZBP8ZAapZCQRY6ZBt79uykoBjNPW72wZBzDJyv5KzsJHHClce9CnLFZCB0ZC8qsmSocrNS7M6qaGhEdUXgZDZD"; // Replace with your access token
//   const apiUrl = `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`;

//   let payload = {
//     messaging_product: "whatsapp",
//     to: to,
//     recipient_type: "individual", // Required for templates
//   };

//   if (templateOptions) {
//     // Send interactive template with buttons
//     payload.type = "template";
//     payload.template = {
//       name: templateOptions.name, // e.g., 'hello_prompt'
//       language: {
//         code: templateOptions.language || "en_US",
//       },
//       components: templateOptions.components || [], // Array of button components
//     };
//   } else {
//     // Fallback to plain text
//     payload.type = "text";
//     payload.text = { body: messageBody };
//   }

//   try {
//     const response = await axios.post(apiUrl, payload, {
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${accessToken}`,
//       },
//     });
//     console.log("Message sent successfully:", response.data);
//     return response.data;
//   } catch (error) {
//     console.error(
//       "Error sending message:",
//       error.response?.data || error.message
//     );
//     throw error;
//   }
// }
 sendWhatsAppMessagee("2349160920358", null, {
  name: "hello_world",  // Exact match to your template name
  language: { code: "en_US" },  // Fixed: Use { code: "en_US" } object
  components: [

        {
      type: "Custom",
      sub_type: "quick_reply",
      index: "0",
      parameters: [{ type: "payload", payload: "pricing_info" }],
    },
  ]  // Empty array for no buttons/variables
});

// sendWhatsAppMessage("2349160920358","coming home")
// sendWhatsAppMessagee("2349160920358", null, {
//   name: "hello_world", // Your approved template name
//   language: "English (US)",
//   components: [
//     // Button 1: Quick reply for "Pricing"
//     // {
//     //   type: "button",
//     //   sub_type: "quick_reply",
//     //   index: "0",
//     //   parameters: [{ type: "payload", payload: "pricing_info" }],
//     // },
//     // // Button 2: Quick reply for "Support"
//     // {
//     //   type: "button",
//     //   sub_type: "quick_reply",
//     //   index: "1",
//     //   parameters: [{ type: "payload", payload: "get_support" }],
//     // },
//     // Button 3: Call-to-action URL (if your template supports it)
//     // {
//     //     type: 'button',
//     //     sub_type: 'url', // Or 'phone_number'
//     //     index: '2',
//     //     parameters: [{ type: 'url', url: 'https://yourwebsite.com' }]
//     // }
//   ],
// });
// Create a single HTTP server
const PORT = process.env.PORT || 4000;
const server = http.createServer(parentApp);

// Start the server
server.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
