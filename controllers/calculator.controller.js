const calculateNetSalary = require("../lib/calculator")

function getCalculatorPage(req, res) {
    res.render("calculator", {result: null, error: null})
}

function calculateSalary(req, res, next) {
    const grossSalary = Number(req.query.grossSalary)
    if (
        req.query.grossSalary === undefined || req.query.grossSalary.trim() === "" || !Number.isFinite(grossSalary) || grossSalary < 0
    ){
        return res.status(400).render("calculator", {result: null, error: "Please enter a valid salary."})
    }
    try {
        const result = calculateNetSalary({ grossSalary })
        res.render("calculator", {result, error: null})
    } catch (error) {
        next(error)
    }
}

function calculateSalaryAPI(req, res) {
    const grossSalary = Number(req.query.grossSalary)
    if (
        req.query.grossSalary === undefined || req.query.grossSalary.trim() === "" || !Number.isFinite(grossSalary) || grossSalary < 0
    ){ 
        return res.status(400).json({error: "ValidationError", message: "Please provide a valid grossSalary."})
    }
    const result = calculateNetSalary({ grossSalary })
    res.json(result)
}

module.exports = {getCalculatorPage, calculateSalary, calculateSalaryAPI};