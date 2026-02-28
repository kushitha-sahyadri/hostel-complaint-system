const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

router.post("/register", async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });
const gmailRegex = /^[a-zA-Z0-9._%+-]{3,}@(gmail\.com)$/;

if (!gmailRegex.test(req.body.email)) {
  return res.status(400).json({ message: "Only Gmail addresses allowed" });
}
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      role: req.body.role
    });

    await user.save();

    res.status(201).json({ message: "User Registered Successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user)
      return res.status(400).json({ message: "User not found" });

    const validPassword = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (!validPassword)
      return res.status(400).json({ message: "Invalid password" });

    res.json({ role: user.role, name: user.name });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;


