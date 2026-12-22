const express = require("express")
const router = express.Router()
const pagesController = require("../controllers/pages.controller")
router.get("/", pagesController.getHomePage)
router.get("/about", pagesController.getAboutPage)

module.exports = router