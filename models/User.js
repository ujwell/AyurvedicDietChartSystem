const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    age: {
        type: Number,
        min: 1,
        max: 120,
        default: null
    },

    gender: {
        type: String,
        enum: ["Male", "Female", "Other", "Not specified"],
        default: "Not specified"
    },

    height: {
        type: Number,
        min: 1,
        default: null
    },

    weight: {
        type: Number,
        min: 1,
        default: null
    },

    activityLevel: {
        type: String,
        enum: ["Sedentary", "Light", "Moderate", "Active"],
        default: "Sedentary"
    },

    dietaryPreference: {
        type: String,
        enum: ["Vegetarian", "Non-vegetarian", "Vegan"],
        default: "Vegetarian"
    },

    healthGoal: {
        type: String,
        enum: ["Weight Loss", "Weight Gain", "Maintenance"],
        default: "Maintenance"
    },

    bmi: {
        type: Number,
        default: null
    },

     dosha: {
        type: String,
        enum: ["Vata", "Pitta", "Kapha", "Mixed"],
        default: null
    },

    doshaScores: {
        vata: {
            type: Number,
            default: 0
        },
        pitta: {
            type: Number,
            default: 0
        },
        kapha: {
            type: Number,
            default: 0
        }
    },

    doshaAssessedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);