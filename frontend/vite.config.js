import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(() => {
  if (process.env.VERCEL && !process.env.VITE_API_URL) {
    throw new Error(
      "VITE_API_URL must be set in Vercel to the deployed Snowstep backend URL."
    );
  }

  return {
    plugins: [react()],
  };
});
