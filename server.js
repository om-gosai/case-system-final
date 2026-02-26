const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const jwt = require("jsonwebtoken");

dotenv.config();

const Case = require("./models/Case");
const auth = require("./middleware/auth");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

/* LOGIN */
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ username }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    return res.json({ token });
  }

  res.status(401).json({ message: "Invalid Credentials" });
});

/* GET CASES (pagination + search + latest first) */
app.get("/api/cases", auth, async (req, res) => {
  const { page = 1, search = "" } = req.query;
  const limit = 5;

  const query = {
    $or: [
      { caseNo: { $regex: search, $options: "i" } },
      { name: { $regex: search, $options: "i" } },
      { village: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ],
  };

  const total = await Case.countDocuments(query);
  const cases = await Case.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ cases, total });
});

/* ADD CASE */
app.post("/api/cases", auth, async (req, res) => {
  const newCase = await Case.create(req.body);
  res.json(newCase);
});

/* UPDATE */
app.put("/api/cases/:id", auth, async (req, res) => {
  const updated = await Case.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated);
});

/* DELETE */
app.delete("/api/cases/:id", auth, async (req, res) => {
  await Case.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

// app.get("/", (req, res) => {
//   res.sendFile(__dirname + "/public/login.html");
// });

// app.listen(process.env.PORT, () =>
//   console.log("Server running on port " + process.env.PORT),
// );

const path = require("path");

// Serve static files from public folder
app.use(express.static(path.join(__dirname, "public")));

// Root route → open login page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
