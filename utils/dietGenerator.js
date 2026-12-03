function generateDietChart(user) {

    // Validate required profile information
    if (
        !Number.isFinite(user.age) ||
        user.age < 18 ||
        !Number.isFinite(user.height) ||
        user.height <= 0 ||
        !Number.isFinite(user.weight) ||
        user.weight <= 0 ||
        !user.dosha
    ) {
        throw new Error("Complete your profile and Dosha assessment first.");
    }

    // =============================
    // CALCULATE BMR
    // =============================

    const { age, gender, height, weight } = user;

    let bmr = null;

    if (gender === "Male") {

        bmr = (10 * weight) +
              (6.25 * height) -
              (5 * age) + 5;

    } else if (gender === "Female") {

        bmr = (10 * weight) +
              (6.25 * height) -
              (5 * age) - 161;

    }

    // =============================
    // ACTIVITY MULTIPLIER
    // =============================

    const activityFactors = {
        Sedentary: 1.2,
        Light: 1.375,
        Moderate: 1.55,
        Active: 1.725
    };

    const activityFactor =
        activityFactors[user.activityLevel] || 1.2;

    let calories = bmr === null
        ? null
        : bmr * activityFactor;

    // =============================
    // HEALTH GOAL
    // =============================

    if (calories !== null) {

        if (user.healthGoal === "Weight Loss") {
            calories -= 300;
        }

        if (user.healthGoal === "Weight Gain") {
            calories += 300;
        }

        // Avoid displaying very low calorie targets
        if (calories < 1500) {
            calories = null;
        } else {
            calories = Math.round(calories);
        }
    }

    // =============================
    // DOSHA BASED RECOMMENDATIONS
    // =============================

    const doshaPlans = {

        Vata: {
            breakfast: "Warm oatmeal with banana and almonds",
            midMorning: "Stewed apple",
            lunch: "Rice, moong dal and cooked vegetables",
            snack: "Dates and soaked almonds",
            dinner: "Warm vegetable khichdi",
            recommended: [
                "Cooked vegetables",
                "Rice",
                "Oats",
                "Sweet potatoes",
                "Almonds"
            ],
            limit: [
                "Excessively dry foods",
                "Highly processed snacks",
                "Excess caffeine"
            ],
            tip: "Traditionally, Vata diets emphasize warm meals and regular eating times."
        },

        Pitta: {
            breakfast: "Oats with banana and sweet fruits",
            midMorning: "Coconut water",
            lunch: "Rice, moong dal and seasonal vegetables",
            snack: "Cucumber and roasted makhana",
            dinner: "Vegetable khichdi with steamed vegetables",
            recommended: [
                "Cucumber",
                "Coconut",
                "Sweet fruits",
                "Rice",
                "Leafy vegetables"
            ],
            limit: [
                "Excessively spicy foods",
                "Deep-fried foods",
                "Excess caffeine"
            ],
            tip: "Traditionally, Pitta diets emphasize mild flavors and cooling foods."
        },

        Kapha: {
            breakfast: "Vegetable poha",
            midMorning: "Apple or pear",
            lunch: "Multigrain roti, dal and vegetables",
            snack: "Roasted chana",
            dinner: "Vegetable soup with lentils",
            recommended: [
                "Leafy vegetables",
                "Barley",
                "Millets",
                "Lentils",
                "Ginger"
            ],
            limit: [
                "Excess sweets",
                "Deep-fried foods",
                "Highly processed snacks"
            ],
            tip: "Traditionally, Kapha diets emphasize lighter meals and regular physical activity."
        },

        Mixed: {
            breakfast: "Oats with seasonal fruits",
            midMorning: "Fresh fruit",
            lunch: "Roti, dal and seasonal vegetables",
            snack: "Roasted chana and nuts",
            dinner: "Vegetable khichdi",
            recommended: [
                "Whole grains",
                "Seasonal fruits",
                "Vegetables",
                "Lentils",
                "Nuts"
            ],
            limit: [
                "Excess sugar",
                "Deep-fried foods",
                "Highly processed foods"
            ],
            tip: "Focus on balanced meals, variety and regular eating habits."
        }
    };

    const plan = doshaPlans[user.dosha] || doshaPlans.Mixed;

    // =============================
    // DIETARY PREFERENCE
    // =============================

    let proteinSource;

    if (user.dietaryPreference === "Non-vegetarian") {

        proteinSource = "Eggs or grilled chicken";

    } else if (user.dietaryPreference === "Vegan") {

        proteinSource = "Tofu or chickpeas";

    } else {

        proteinSource = "Paneer or lentils";

    }

    // =============================
    // HEALTH GOAL SUGGESTIONS
    // =============================

    let goalTip;

    if (user.healthGoal === "Weight Gain") {

        goalTip = "Include additional nutritious snacks and adequate protein.";

    } else if (user.healthGoal === "Weight Loss") {

        goalTip = "Focus on balanced portions, fiber and adequate protein.";

    } else {

        goalTip = "Maintain balanced meals and consistent eating habits.";

    }

    // =============================
    // DAILY MEAL SCHEDULE
    // =============================

    const meals = [
        {
            time: "6:30 AM",
            title: "Early Morning",
            icon: "💧",
            food: "A glass of water"
        },
        {
            time: "8:00 AM",
            title: "Breakfast",
            icon: "🥣",
            food: plan.breakfast
        },
        {
            time: "11:00 AM",
            title: "Mid-Morning",
            icon: "🍎",
            food: plan.midMorning
        },
        {
            time: "1:30 PM",
            title: "Lunch",
            icon: "🍛",
            food: plan.lunch + " with " + proteinSource
        },
        {
            time: "5:00 PM",
            title: "Evening Snack",
            icon: "🥜",
            food: plan.snack
        },
        {
            time: "8:00 PM",
            title: "Dinner",
            icon: "🥗",
            food: plan.dinner
        }
    ];

    return {
        bmr: bmr === null ? null : Math.round(bmr),
        calories,
        bmi: Number(
            (weight / Math.pow(height / 100, 2)).toFixed(2)
        ),
        dosha: user.dosha,
        healthGoal: user.healthGoal,
        dietaryPreference: user.dietaryPreference,
        meals,
        recommended: plan.recommended,
        limit: plan.limit,
        tip: plan.tip,
        goalTip
    };

}

module.exports = generateDietChart;