const mongoose = require("mongoose");

const dietChartSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    dosha: {
        type: String,
        enum: ["Vata", "Pitta", "Kapha", "Mixed"],
        required: true
    },

    bmi: {
        type: Number,
        required: true
    },

    bmr: {
        type: Number,
        default: null
    },

    calories: {
        type: Number,
        default: null
    },

    healthGoal: {
        type: String,
        required: true
    },

    dietaryPreference: {
        type: String,
        required: true
    },

    activityLevel: {
        type: String,
        required: true
    },

    meals: [
        {
            time: String,
            title: String,
            icon: String,
            food: String
        }
    ],

    recommended: [String],

    limit: [String],

    tip: {
        type: String
    },

    goalTip: {
        type: String
    }

}, { timestamps: true });

module.exports = mongoose.model("DietChart", dietChartSchema);