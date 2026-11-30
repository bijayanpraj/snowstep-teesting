
import dotenv from "dotenv";
dotenv.config();

import app from "./index.js";

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Snowstep server running on port ${PORT}`);
});
