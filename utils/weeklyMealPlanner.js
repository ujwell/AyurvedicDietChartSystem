const generateDietChart = require("./dietGenerator");

function generateWeeklyMealPlan(user) {

    const diet = generateDietChart(user);

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    // =============================
    // DOSHA BASED WEEKLY MEALS
    // =============================

    const mealOptions = {

        Vata: {

            breakfast: [
                "Warm oatmeal with banana",
                "Vegetable upma",
                "Warm daliya with dates",
                "Moong dal chilla",
                "Sweet potato and oats",
                "Vegetable poha",
                "Warm rice porridge"
            ],

            lunch: [
                "Rice, moong dal and vegetables",
                "Roti and pumpkin curry",
                "Vegetable khichdi",
                "Rice and cooked spinach",
                "Sweet potato and dal",
                "Vegetable pulao",
                "Roti and mixed vegetables"
            ],

            dinner: [
                "Warm vegetable khichdi",
                "Carrot and lentil soup",
                "Rice and cooked vegetables",
                "Moong dal soup",
                "Vegetable daliya",
                "Pumpkin soup and roti",
                "Soft rice with dal"
            ]

        },

        Pitta: {

            breakfast: [
                "Oats with banana",
                "Vegetable poha",
                "Oatmeal with sweet fruits",
                "Idli with coconut chutney",
                "Mild vegetable upma",
                "Banana and oat smoothie",
                "Moong dal chilla"
            ],

            lunch: [
                "Rice, moong dal and vegetables",
                "Roti and bottle gourd curry",
                "Rice and chickpeas",
                "Rice and mild vegetable curry",
                "Roti and seasonal vegetables",
                "Vegetable pulao",
                "Rice and lentils"
            ],

            dinner: [
                "Vegetable khichdi",
                "Mild lentil soup",
                "Vegetable pulao",
                "Vegetable daliya",
                "Moong dal khichdi",
                "Roti and cooked vegetables",
                "Vegetable soup with lentils"
            ]

        },

        Kapha: {

            breakfast: [
                "Vegetable poha",
                "Moong dal chilla",
                "Vegetable oats",
                "Millet upma",
                "Sprouted moong",
                "Vegetable daliya",
                "Besan chilla"
            ],

            lunch: [
                "Multigrain roti and dal",
                "Millet and vegetable curry",
                "Barley and lentils",
                "Roti and chickpeas",
                "Brown rice and vegetables",
                "Millet khichdi",
                "Roti and spinach dal"
            ],

            dinner: [
                "Vegetable and lentil soup",
                "Moong dal soup",
                "Cooked vegetables and roti",
                "Vegetable millet khichdi",
                "Spinach and lentil soup",
                "Mixed vegetable soup",
                "Light vegetable daliya"
            ]

        },

        Mixed: {

            breakfast: [
                "Oats with seasonal fruits",
                "Vegetable poha",
                "Moong dal chilla",
                "Vegetable upma",
                "Idli with coconut chutney",
                "Vegetable daliya",
                "Besan chilla"
            ],

            lunch: [
                "Roti, dal and vegetables",
                "Rice and chickpeas",
                "Vegetable khichdi",
                "Rice and lentils",
                "Roti and spinach",
                "Vegetable pulao",
                "Millet and vegetable curry"
            ],

            dinner: [
                "Vegetable khichdi",
                "Lentil soup and roti",
                "Vegetable daliya",
                "Rice and cooked vegetables",
                "Moong dal soup",
                "Vegetable pulao",
                "Roti and mixed vegetables"
            ]

        }

    };

    // =============================
    // SELECT DOSHA
    // =============================

    const selectedMeals =
        mealOptions[user.dosha] || mealOptions.Mixed;

    // =============================
    // DIETARY PREFERENCES
    // =============================

    const proteinOptions = {

        "Vegetarian": [
            "Paneer",
            "Lentils",
            "Chickpeas",
            "Curd",
            "Paneer",
            "Kidney beans",
            "Moong dal"
        ],

        "Non-vegetarian": [
            "Boiled eggs",
            "Grilled chicken",
            "Cooked fish",
            "Egg curry",
            "Grilled chicken",
            "Cooked fish",
            "Boiled eggs"
        ],

        "Vegan": [
            "Tofu",
            "Chickpeas",
            "Lentils",
            "Soy chunks",
            "Kidney beans",
            "Tofu",
            "Moong dal"
        ]

    };

    const proteins =
        proteinOptions[user.dietaryPreference] ||
        proteinOptions.Vegetarian;

    // =============================
    // FRUITS AND SNACKS
    // =============================

    const fruits = {

        Vata: [
            "Banana",
            "Stewed apple",
            "Ripe mango",
            "Dates",
            "Ripe pear",
            "Papaya",
            "Banana"
        ],

        Pitta: [
            "Coconut water",
            "Sweet grapes",
            "Pear",
            "Watermelon",
            "Sweet apple",
            "Pomegranate",
            "Coconut water"
        ],

        Kapha: [
            "Apple",
            "Pear",
            "Pomegranate",
            "Guava",
            "Apple",
            "Pear",
            "Guava"
        ],

        Mixed: [
            "Apple",
            "Banana",
            "Papaya",
            "Pear",
            "Guava",
            "Pomegranate",
            "Seasonal fruit"
        ]

    };

    const snacks = [

        "Roasted makhana",
        "Soaked almonds",
        "Roasted chana",
        "Mixed nuts",
        "Fruit bowl",
        "Roasted makhana",
        "Pumpkin seeds"

    ];

    const selectedFruits =
        fruits[user.dosha] || fruits.Mixed;

    // =============================
    // GENERATE SEVEN DAY PLAN
    // =============================

    const weeklyPlan = days.map((day, index) => {

        return {

            day: day,

            calories: diet.calories,

            meals: [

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
                    food: selectedMeals.breakfast[index]
                },

                {
                    time: "11:00 AM",
                    title: "Mid-Morning",
                    icon: "🍎",
                    food: selectedFruits[index]
                },

                {
                    time: "1:30 PM",
                    title: "Lunch",
                    icon: "🍛",
                    food: selectedMeals.lunch[index] +
                          " with " + proteins[index]
                },

                {
                    time: "5:00 PM",
                    title: "Evening Snack",
                    icon: "🥜",
                    food: snacks[index]
                },

                {
                    time: "8:00 PM",
                    title: "Dinner",
                    icon: "🥗",
                    food: selectedMeals.dinner[index]
                }

            ]

        };

    });

    // =============================
    // RETURN WEEKLY PLAN
    // =============================

    return {

        dosha: diet.dosha,
        bmi: diet.bmi,
        bmr: diet.bmr,
        calories: diet.calories,
        healthGoal: diet.healthGoal,
        dietaryPreference: diet.dietaryPreference,
        activityLevel: user.activityLevel,
        weeklyPlan: weeklyPlan,
        tip: diet.tip,
        goalTip: diet.goalTip

    };

}

module.exports = generateWeeklyMealPlan;