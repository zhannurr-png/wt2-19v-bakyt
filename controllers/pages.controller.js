function getHomePage(req, res) {
  res.render("home");
}

function getAboutPage(req, res) {
    res.render("about", {
        fullName: "Zhannur Bakyt",
        studentId: "253750",
        group: "SE-2524",
        variant: 19,
        project: "Job board and internships"
    });
}

module.exports = {getHomePage, getAboutPage};