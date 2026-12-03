const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const User = require("./models/User");
const DietChart = require("./models/DietChart");
const path = require("path");
const generateDietChart = require("./utils/dietGenerator");
const generateWeeklyMealPlan = require("./utils/weeklyMealPlanner");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const app = express();
// Basic Security
app.use(
    helmet({
        contentSecurityPolicy: false,
        strictTransportSecurity: false
    })
);

// Login Rate Limiting
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: "Too many login attempts. Please try again after 15 minutes.",
    standardHeaders: true,
    legacyHeaders: false
});

app.post("/login", loginLimiter);
const PORT = process.env.PORT || 3000;

// =============================
// VIEW ENGINE
// =============================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// =============================
// STATIC FILES
// =============================

app.use(express.static(path.join(__dirname, "public")));

// =============================
// FORM DATA
// =============================

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// =============================
// SESSION CONFIGURATION
// =============================

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// =============================
// AUTHENTICATION MIDDLEWARE
// =============================

function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/login");
    }

    next();
}

// =============================
// ADMIN AUTHENTICATION
// =============================

async function requireAdmin(req, res, next) {

    try {

        if (!req.session.userId) {
            return res.redirect("/login");
        }

        const user = await User.findById(
            req.session.userId
        ).select("name role");

        if (!user) {
            return res.redirect("/login");
        }

        if (user.role !== "admin") {
            return res.status(403).send(
                "Access Denied! Admin privileges required."
            );
        }

        req.admin = user;

        next();

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

}

// =============================
// HOMEPAGE
// =============================

app.get("/", (req, res) => {
    res.render("index");
});

// =============================
// REGISTRATION PAGE
// =============================

app.get("/register", (req, res) => {
    res.render("register");
});

// =============================
// REGISTRATION BACKEND
// =============================

app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).send("Please enter valid details.");
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).send("Invalid password length.");
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).send("Email already registered!");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.redirect("/login");

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).send("Email already registered!");
        }

        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// LOGIN PAGE
// =============================

app.get("/login", (req, res) => {
    res.render("login");
});

// =============================
// LOGIN BACKEND
// =============================

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).send("Invalid login details.");
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).send("Invalid email or password!");
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).send("Invalid email or password!");
        }

        req.session.regenerate((error) => {

            if (error) {
                console.error(error);
                return res.status(500).render("500");
            }

            req.session.userId = user._id.toString();
            req.session.userName = user.name;

            req.session.save((error) => {

                if (error) {
                    console.error(error);
                    return res.status(500).render("500");
                }

                if (user.role === "admin") {
                    return res.redirect("/admin/dashboard");
                }

                return res.redirect("/dashboard");
            });
        });

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// DASHBOARD
// =============================

app.get("/dashboard", requireLogin, async (req, res) => {
    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        const savedChartCount = await DietChart.countDocuments({ userId: user._id });

        const profileComplete = Number.isInteger(user.age) &&
            user.age >= 18 && user.age <= 120 &&
            user.height >= 50 && user.height <= 250 &&
            user.weight >= 10 && user.weight <= 350 &&
            Boolean(user.activityLevel && user.dietaryPreference && user.healthGoal);
        const bmiComplete = Number.isFinite(user.bmi) && user.bmi > 0;
        const doshaComplete = ["Vata", "Pitta", "Kapha", "Mixed"].includes(user.dosha);
        const progress = 25 * (1 + Number(profileComplete) + Number(bmiComplete) + Number(doshaComplete));
        const dietReady = profileComplete && doshaComplete;
        const diet = dietReady ? generateDietChart(user) : null;
        const nextStep = !profileComplete
            ? { url: "/profile", label: "Complete Your Profile", message: "Add your health details to personalize your meals." }
            : !bmiComplete
            ? { url: "/bmi", label: "Calculate BMI", message: "Calculate your body mass index." }
            : !doshaComplete
            ? { url: "/dosha", label: "Discover Your Dosha", message: "Complete your traditional Dosha assessment." }
            : { url: "/diet-chart", label: "View Your Diet Plan", message: "Your profile is ready for personalized meal suggestions." };

        res.render("dashboard", {
            name: user.name,
            user: user,
            savedChartCount,
            profileComplete,
            bmiComplete,
            doshaComplete,
            progress,
            dietReady,
            dailyCalories: diet?.calories ?? null,
            wellnessTip: diet?.tip || "Stay hydrated, eat balanced meals and maintain a consistent daily routine.",
            nextStep
        });

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// PROFILE PAGE
// =============================

app.get("/profile", requireLogin, async (req, res) => {
    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        res.render("profile", {
    user: user,
    name: user.name,
    success: req.query.success === "1"
});

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// UPDATE PROFILE
// =============================

app.post("/profile", requireLogin, async (req, res) => {
    try {

        const {
            name,
            age,
            gender,
            height,
            weight,
            activityLevel,
            dietaryPreference,
            healthGoal
        } = req.body;

        const numericAge = Number(age);
        const numericHeight = Number(height);
        const numericWeight = Number(weight);

        if (
            !Number.isInteger(numericAge) ||
            numericAge < 18 ||
            numericAge > 120 ||
            !Number.isFinite(numericHeight) ||
            numericHeight < 50 ||
            numericHeight > 250 ||
            !Number.isFinite(numericWeight) ||
            numericWeight < 10 ||
            numericWeight > 350
        ) {
            return res.status(400).send("Please enter valid profile details.");
        }

        const bmi = Number(
            (
                numericWeight /
                Math.pow(numericHeight / 100, 2)
            ).toFixed(2)
        );

        const updatedData = {
            age: numericAge,
            gender,
            height: numericHeight,
            weight: numericWeight,
            activityLevel,
            dietaryPreference,
            healthGoal,
            bmi
        };

        if (typeof name === "string" && name.trim()) {
            updatedData.name = name.trim();
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.session.userId,
            updatedData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.redirect("/login");
        }

        req.session.userName = updatedUser.name;

        res.redirect("/profile?success=1");

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// BMI CALCULATOR PAGE
// =============================

app.get("/bmi", requireLogin, async (req, res) => {
    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        res.render("bmi", {
            user: user,
            name: user.name
        });

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// CALCULATE AND SAVE BMI
// =============================

app.post("/bmi", requireLogin, async (req, res) => {
    try {

        const height = Number(req.body.height);
        const weight = Number(req.body.weight);

        if (
            !Number.isFinite(height) ||
            !Number.isFinite(weight) ||
            height < 50 ||
            height > 250 ||
            weight < 10 ||
            weight > 350
        ) {
            return res.status(400).send("Invalid height or weight.");
        }

        const bmi = Number(
            (
                weight /
                Math.pow(height / 100, 2)
            ).toFixed(2)
        );

        const user = await User.findByIdAndUpdate(
            req.session.userId,
            {
                height,
                weight,
                bmi
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.redirect("/login");
        }

        res.redirect("/bmi");

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// LOGOUT
// =============================

app.post("/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error(error);
            return res.status(500).render("500");
        }

        res.clearCookie("connect.sid");
        res.redirect("/login");
    });
});

// =============================
// DOSHA ASSESSMENT PAGE
// =============================

app.get("/dosha", requireLogin, async (req, res) => {
    try {
        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        res.render("dosha", {
            user: user,
            name: user.name
        });

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// CALCULATE DOSHA RESULT
// =============================

app.post("/dosha", requireLogin, async (req, res) => {
    try {

        const scores = {
            vata: 0,
            pitta: 0,
            kapha: 0
        };

        // Calculate scores from 10 questions
        for (let i = 1; i <= 10; i++) {

            const answer = req.body["q" + i];

            if (!["vata", "pitta", "kapha"].includes(answer)) {
                return res.status(400).send(
                    "Please answer all questions."
                );
            }

            scores[answer]++;
        }

        // Find the highest score
        const highestScore = Math.max(
            scores.vata,
            scores.pitta,
            scores.kapha
        );

        const dominantDoshas = Object.keys(scores).filter(
            key => scores[key] === highestScore
        );

        let dosha;

        if (dominantDoshas.length > 1) {
            dosha = "Mixed";
        } else {
            dosha =
                dominantDoshas[0].charAt(0).toUpperCase() +
                dominantDoshas[0].slice(1);
        }

        // Save result in MongoDB
        const updatedUser = await User.findByIdAndUpdate(
            req.session.userId,
            {
                dosha: dosha,
                doshaScores: scores,
                doshaAssessedAt: new Date()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.redirect("/login");
        }

        res.redirect("/dosha");

    } catch (error) {
        console.error(error);
        res.status(500).render("500");
    }
});

// =============================
// PERSONALIZED DIET CHART
// =============================

app.get("/diet-chart", requireLogin, async (req, res) => {

    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        let diet = null;
        let message = null;

        if (!user.age || !user.height || !user.weight) {

            message = "Please complete your profile before generating a diet chart.";

        } else if (!user.dosha) {

            message = "Please complete your Dosha Assessment first.";

        } else {

            diet = generateDietChart(user);

        }

        res.render("diet-chart", {
            user: user,
            name: user.name,
            diet: diet,
            message: message
        });

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});

// =============================
// SAVE DIET CHART
// =============================

app.post("/diet-chart/save", requireLogin, async (req, res) => {

    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        if (!user.age || !user.height || !user.weight || !user.dosha) {
            return res.redirect("/diet-chart");
        }

        const diet = generateDietChart(user);

        const savedChart = new DietChart({

            userId: user._id,
            dosha: diet.dosha,
            bmi: diet.bmi,
            bmr: diet.bmr,
            calories: diet.calories,
            healthGoal: diet.healthGoal,
            dietaryPreference: diet.dietaryPreference,
            activityLevel: user.activityLevel,
            meals: diet.meals,
            recommended: diet.recommended,
            limit: diet.limit,
            tip: diet.tip,
            goalTip: diet.goalTip

        });

        await savedChart.save();

        res.redirect("/saved-charts?success=1");

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});


// =============================
// DISPLAY SAVED DIET CHARTS
// =============================

app.get("/saved-charts", requireLogin, async (req, res) => {

    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        const charts = await DietChart.find({
            userId: user._id
        }).sort({ createdAt: -1 });

        res.render("saved-charts", {

            user: user,
            name: user.name,
            charts: charts,
            success: req.query.success === "1",
            deleted: req.query.deleted === "1"

        });

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});


// =============================
// VIEW INDIVIDUAL SAVED CHART
// =============================

app.get("/saved-charts/:id", requireLogin, async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send("Invalid chart ID.");
        }

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        const chart = await DietChart.findOne({

            _id: req.params.id,
            userId: user._id

        });

        if (!chart) {
            return res.status(404).render("404");
        }

        res.render("diet-chart", {

            user: user,
            name: user.name,
            diet: chart,
            message: null,
            isSavedChart: true

        });

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});


// =============================
// DELETE SAVED DIET CHART
// =============================

app.post("/saved-charts/:id/delete", requireLogin, async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send("Invalid chart ID.");
        }

        const chart = await DietChart.findOneAndDelete({

            _id: req.params.id,
            userId: req.session.userId

        });

        if (!chart) {
            return res.status(404).render("404");
        }

        res.redirect("/saved-charts?deleted=1");

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});

// =============================
// WEEKLY MEAL PLANNER
// =============================

app.get("/meal-planner", requireLogin, async (req, res) => {

    try {

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.redirect("/login");
        }

        let plan = null;
        let message = null;

        if (!user.age || !user.height || !user.weight) {

            message = "Please complete your profile first.";

        } else if (user.age < 18) {

            message = "This meal planner is designed for adults.";

        } else if (!user.dosha) {

            message = "Please complete your Dosha Assessment first.";

        } else {

            plan = generateWeeklyMealPlan(user);

        }

        res.render("meal-planner", {

            user: user,
            name: user.name,
            plan: plan,
            message: message

        });

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});

// =============================
// ADMIN DASHBOARD
// =============================

app.get("/admin/dashboard", requireAdmin, async (req, res) => {

    try {

        const [
            totalUsers,
            totalCharts,
            vataUsers,
            pittaUsers,
            kaphaUsers,
            mixedUsers,
            assessedUsers,
            users
        ] = await Promise.all([

            User.countDocuments(),

            DietChart.countDocuments(),

            User.countDocuments({ dosha: "Vata" }),

            User.countDocuments({ dosha: "Pitta" }),

            User.countDocuments({ dosha: "Kapha" }),

            User.countDocuments({ dosha: "Mixed" }),

            User.countDocuments({
                dosha: {
                    $in: ["Vata", "Pitta", "Kapha", "Mixed"]
                }
            }),

            User.find()
                .select("name email role dosha createdAt")
                .sort({ createdAt: -1 })
                .limit(100)

        ]);

        res.render("admin-dashboard", {

            admin: req.admin,

            stats: {
                totalUsers,
                totalCharts,
                vataUsers,
                pittaUsers,
                kaphaUsers,
                mixedUsers,
                assessedUsers
            },

            users: users

        });

    } catch (error) {

        console.error(error);

        res.status(500).render("500");

    }

});

// =============================
// CUSTOM ERROR HANDLING
// =============================

// Unmatched routes must come after all application routes.
app.use((req, res) => {
    res.status(404).render("404");
});

// Express error middleware must have four parameters.
app.use((error, req, res, next) => {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    const status = error.status || error.statusCode;

    if (Number.isInteger(status) && status >= 400 && status < 500) {
        if (status === 404) {
            return res.status(404).render("404");
        }
        return res.status(status).send("Request could not be processed.");
    }

    res.status(500).render("500", (renderError, html) => {
        if (renderError) {
            console.error(renderError);
            return res.status(500).send("Something went wrong. Please try again later.");
        }
        res.send(html);
    });
});

// =============================
// MONGODB CONNECTION
// =============================

mongoose.connect(process.env.MONGO_URI)
    .then(() => {

        console.log("MongoDB connected successfully!");

        console.log("Database Name:", mongoose.connection.name);
        console.log("Database Host:", mongoose.connection.host);
        console.log("Database Port:", mongoose.connection.port);

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error);
    });