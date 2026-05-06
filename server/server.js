require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const datasetsRouter = require("./routes/datasets");

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json({ limit: "20mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/datasets", datasetsRouter);

const PORT = process.env.PORT || 5000;
const MONGODB_URI =
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/csv_visualizer"
    ;
mongoose
    .connect(MONGODB_URI)
    .then(() => {
        app.listen(PORT, () => {
            console.log(`API listening on
         http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to connect to MongoDB: ", err.message);
        process.exit(1);
    });