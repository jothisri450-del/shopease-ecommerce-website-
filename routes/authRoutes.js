
const express = require("express");
const router = express.Router();

const {
    loginUser,
    logoutUser,
    checkAuth,
    registerUser
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/check", checkAuth);

module.exports = router;
