import "dotenv/config";
import express from "express";
import { contactHandler } from "./contact.js";

const app = express();
const PORT = process.env.PORT ?? 3001;

// Raised from the 100kb default to fit the base64-encoded garage photos
app.use(express.json({ limit: "5mb" }));

app.post("/api/contact", contactHandler);

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
