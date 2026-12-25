const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true
        },
        sku: {
            type: String,
            required: true,
            unique: true,
            uppercase: true
        },
        category: {
            type: String,
            required: true
        },
        description: {
            type: String,
            default: ""
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        costPrice: {
            type: Number,
            required: true,
            min: 0
        },
        stock: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        unit: {
            type: String,
            default: "pcs"
        },
        imageUrl: {
            type: String,
            default: ""
        },
        isActive: {
            type: Boolean,
            default: true
        },
        version: {
            type: Number,
            default: 1
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);