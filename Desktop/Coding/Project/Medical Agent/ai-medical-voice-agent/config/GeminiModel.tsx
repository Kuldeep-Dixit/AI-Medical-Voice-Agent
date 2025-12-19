import { GoogleGenerativeAI } from "@google/generative-ai";

export const gemini = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY as string
);

// import { GoogleGenerativeAI } from "@google/generative-ai";

// if (!process.env.GEMINI_API_KEY) {
//   console.warn("GEMINI_API_KEY missing — check .env.local and restart the server");
// }

// export const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
