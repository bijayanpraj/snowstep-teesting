import app from "./index.js";

let port = Number(process.env.PORT) || 8000;
let server = app.listen(port, () => {
  console.log(`Snowstep API listening on port ${port}`);
});

export default server;
