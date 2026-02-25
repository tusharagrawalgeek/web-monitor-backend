require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const checkRoutes = require("./routes/check");
const linkRoutes = require("./routes/links");
const statusRoutes = require("./routes/status");
const historyRoutes = require("./routes/history");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/links", linkRoutes);
app.use("/api/status", statusRoutes);
app.use("/api/check", checkRoutes);
app.use("/api/history", historyRoutes);const PORT = process.env.PORT || 5000;
console.log(process.env.MONGO_URI)
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error("MongoDB connection error:", err));


  app.get("/test-changing", (req, res) => {
    res.send(`
      <html>
        <body>
          <h1>Test Page</h1>
          <p>Time: ${new Date().toISOString()}</p>
        </body>
      </html>
    `);
  });