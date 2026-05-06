const mongoose = require("mongoose");

const ColumnSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        type: {
            type: String,
            enum: ["numeric", "date", "categorical", "text"],
            required: true,
        },
    },
    { _id: false }
);

const DatasetSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        rowCount: { type: Number, required: true },
        columns: { type: [ColumnSchema], required: true },
        rows: { type: Buffer, required: true },
        windStats: { type: mongoose.Schema.Types.Mixed },
        cleaningReport: { type: mongoose.Schema.Types.Mixed, required: true },
        charts: { type: [mongoose.Schema.Types.Mixed], required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Dataset", DatasetSchema);