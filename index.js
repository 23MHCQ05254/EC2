const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const path = require("path");

const app = express();

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));


/* ----------------- MongoDB Connection ----------------- */
mongoose.connect("mongodb://localhost:27017/devopscse")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* ----------------- User Schema (Merged Here) ----------------- */
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  password: { type: String, required: true }
});

const User = mongoose.model("User", userSchema);

/* ----------------- App Config ----------------- */
app.set("view engine", "pug");
app.use(express.urlencoded({ extended: true }));

/* ----------------- Routes ----------------- */
app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.get("/login", (req, res) => {
  res.render("login");
});

/* ----------------- Register ----------------- */
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = new User({
    username,
    password: hashedPassword
  });

  await user.save();
  res.redirect("/login");
});

/* ----------------- Login ----------------- */
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) return res.send("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.send("Invalid password");

  res.render("dashboard", { username });
});

/* ----------------- Server ----------------- */
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
