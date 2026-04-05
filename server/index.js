import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import pkg from "pg";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const { Pool } = pkg;
const app = express();
const PORT = process.env.PORT || 3001;
/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= DATABASE ================= */

const isRender = !!process.env.DATABASE_URL;

const pool = new Pool(
  isRender
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: {
          rejectUnauthorized: false,
        },
      }
    : {
        user: "postgres",
        host: "localhost",
        database: "hellohopeapp",
        password: "Yami0403",
        port: 5432,
      }
);

pool.connect()
  .then(client => {
    client.release();
    console.log("✅ PostgreSQL connected");
  })
  .catch(err => {
  console.error("❌ PostgreSQL error:", err);
  console.log("⚠️ Running without DB for now");
});
/* ================= TEST ================= */
app.get("/test", (_req, res) => res.send("Backend OK"));

/* ================= SIGNUP ================= */
app.post("/signup", async (req, res) => {
  try {
    console.log("SIGNUP HIT");
    console.log("BODY:", req.body);

    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false });

    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, profile_completed)
       VALUES ($1,$2,$3,false)
       RETURNING user_id, name, email, profile_completed`,
      [name, email.toLowerCase(), hashed]
    );

    res.status(201).json({ success: true, ...result.rows[0] });
  } catch (err) {
    console.error("❌ Signup error:", err);
    res.status(500).json({ success: false });
  }
});

/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const adminEmail = "psychologist@gmail.com";
    const adminPassword = "hellohope123";

    if (
      email &&
      email.trim().toLowerCase() === adminEmail &&
      password === adminPassword
    ) {
      return res.json({
        success: true,
        role: "admin"
      });
    }

    const userRes = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email.toLowerCase()]
    );

    if (!userRes.rows.length)
      return res.status(401).json({ success: false });

    const user = userRes.rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ success: false });

    const adssRes = await pool.query(
      "SELECT 1 FROM assessments WHERE user_id=$1 LIMIT 1",
      [user.user_id]
    );

    res.json({
      success: true,
      role: "user",
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      profile_completed: user.profile_completed,
      adss_completed: adssRes.rows.length > 0,
    });

  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ success: false });
  }
});

/* ================= PROFILE COMPLETE ================= */
app.post("/profile/complete", async (req, res) => {
  try {
    console.log("Incoming profile data:", req.body);  // ✅ HERE

    const {
      user_id,
      nickname,
      ageRange,
      gender,
      yearOfStudy
    } = req.body;

    const parsedUserId = parseInt(user_id, 10);

    if (!parsedUserId || isNaN(parsedUserId)) {
      return res.status(400).json({ success: false });
    }

    const existingProfile = await pool.query(
      `SELECT 1 FROM profiles WHERE user_id = $1`,
      [parsedUserId]
    );

    if (existingProfile.rows.length > 0) {
      await pool.query(
        `UPDATE profiles SET
           nickname = $1,
           age_range = $2,
           gender = $3,
           year_of_study = $4
         WHERE user_id = $5`,
        [nickname, ageRange, gender, yearOfStudy, parsedUserId]
      );
    } else {
      await pool.query(
        `INSERT INTO profiles
         (user_id, nickname, age_range, gender, year_of_study)
         VALUES ($1, $2, $3, $4, $5)`,
        [parsedUserId, nickname, ageRange, gender, yearOfStudy]
      );
    }

    await pool.query(
      `UPDATE users
       SET profile_completed = true
       WHERE user_id = $1`,
      [parsedUserId]
    );

    console.log("✅ Profile saved to profiles table");

    res.json({
      success: true,
      profile_completed: true
    });

  } catch (err) {
    console.error("❌ Profile complete error:", err);
    res.status(500).json({ success: false });
  }
});

/* ================= ADSS STATUS ================= */
app.get("/adss/status/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    if (!userId || isNaN(userId))
      return res.json({ completed: false });

    const result = await pool.query(
      "SELECT 1 FROM assessments WHERE user_id=$1",
      [userId]
    );

    res.json({ completed: result.rows.length > 0 });
  } catch {
    res.json({ completed: false });
  }
});

/* ================= ADSS GET RESULT ================= */
app.get("/adss/get/:userId", async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    if (!userId || isNaN(userId))
      return res.status(400).json(null);

    const result = await pool.query(
      "SELECT * FROM assessments WHERE user_id=$1",
      [userId]
    );

    if (!result.rows.length)
      return res.json(null);

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Fetch ADSS error:", err);
    res.status(500).json(null);
  }
});

/* ================= ADSS SUBMIT ================= */
app.post("/adss/submit", async (req, res) => {
  try {
    const {
      user_id,
      userId,
      id,
      totalScore,
      total_score,
      severity,
      primaryConcern,
      primary_concern,
      stressScore,
      stress_score,
      anxietyScore,
      anxiety_score,
      depressionScore,
      depression_score,
      mindfulnessScore,
      mindfulness_score
    } = req.body;

    const rawUserId = user_id ?? userId ?? id;
    const parsedUserId = parseInt(rawUserId, 10);

    if (!parsedUserId || isNaN(parsedUserId))
      return res.status(400).json({ success: false });

    const finalTotal = totalScore ?? total_score ?? 0;
    const finalPrimary = primaryConcern ?? primary_concern ?? null;
    const finalStress = stressScore ?? stress_score ?? 0;
    const finalAnxiety = anxietyScore ?? anxiety_score ?? 0;
    const finalDepression = depressionScore ?? depression_score ?? 0;
    const finalMindfulness = mindfulnessScore ?? mindfulness_score ?? 0;

    await pool.query(
      `INSERT INTO assessments 
       (user_id, total_score, severity, primary_concern,
        stress_score, anxiety_score, depression_score, mindfulness_score)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (user_id)
       DO UPDATE SET
         total_score = EXCLUDED.total_score,
         severity = EXCLUDED.severity,
         primary_concern = EXCLUDED.primary_concern,
         stress_score = EXCLUDED.stress_score,
         anxiety_score = EXCLUDED.anxiety_score,
         depression_score = EXCLUDED.depression_score,
         mindfulness_score = EXCLUDED.mindfulness_score`,
      [
        parsedUserId,
        finalTotal,
        severity ?? "minimal",
        finalPrimary,
        finalStress,
        finalAnxiety,
        finalDepression,
        finalMindfulness
      ]
    );

    console.log("✅ ADSS saved successfully");

    // ✅ tell frontend it's completed
    res.json({ 
      success: true,
      adss_completed: true
    });

  } catch (err) {
    console.error("❌ ADSS submit error:", err);
    res.status(500).json({ success: false });
  }
});

/* ================= CHAT ================= */
const conversations = {};

app.post("/chat", async (req, res) => {
  try {
    console.log("📩 CHAT HIT:", req.body);
    console.log("🔑 API KEY EXISTS:", !!process.env.OPENROUTER_API_KEY);

    const { user_id, message } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, reply: "Message is required" });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      console.log("❌ OPENROUTER_API_KEY is missing");
      return res.json({ reply: "I’m here with you 💚" });
    }

    const id = user_id || "guest";

    conversations[id] ??= [
      {
        role: "system",
        content:
          "You are HelloHope, a warm and supportive mental wellness chatbot. Reply naturally, kindly, and briefly. Do not repeat the same sentence unless necessary."
      }
    ];

    conversations[id].push({
      role: "user",
      content: message
    });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://hellohope.app",   // REQUIRED
    "X-Title": "HelloHope App"                 // REQUIRED
  },
  body: JSON.stringify({
    model: "mistralai/mistral-7b-instruct",
    messages: conversations[id],
    temperature: 0.7,
    max_tokens: 120,
  }),
});

    const data = await response.json();

    console.log("OpenRouter status:", response.status);
    console.log("OpenRouter response:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.log("❌ OpenRouter request failed");
      return res.json({
        reply: `Chat service is busy right now (${response.status}). Please try again in a moment.`,
      });
    }

    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      "I’m here for you 💚";

    conversations[id].push({
      role: "assistant",
      content: reply
    });

    res.json({ reply });
  } catch (err) {
    console.error("❌ Chat error:", err);
    res.json({ reply: "I’m still here with you 💚" });
  }
});
/* ================= BOOK APPOINTMENT ================= */
app.post("/appointments/book", async (req, res) => {
  try {
    const { user_name, user_email, appointment_date, appointment_time } = req.body;

    if (!user_name || !user_email || !appointment_date || !appointment_time) {
      return res.status(400).json({ success: false });
    }

    await pool.query(
      `INSERT INTO appointments 
       (user_name, user_email, appointment_date, appointment_time)
       VALUES ($1, $2, $3, $4)`,
      [user_name, user_email, appointment_date, appointment_time]
    );

    console.log("✅ Appointment saved");

    res.json({ success: true });

  } catch (err) {
    console.error("❌ Appointment booking error:", err);
    res.status(500).json({ success: false });
  }
});


/* ================= GET ALL APPOINTMENTS (ADMIN) ================= */
app.get("/appointments/all", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
         id,
         user_name,
         user_email,
         appointment_date,
         appointment_time
       FROM appointments
       ORDER BY created_at DESC`
    );

    res.json(result.rows);

  } catch (err) {
    console.error("❌ Fetch appointments error:", err);
    res.status(500).json([]);
  }
});

/* ================= START ================= */
app.listen(PORT, "0.0.0.0", () =>
  console.log(`🚀 Backend running at http://0.0.0.0:${PORT}`)
);