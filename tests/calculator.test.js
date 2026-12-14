const test = require("node:test")
const assert = require("node:assert")
const calculateNetSalary = require("../lib/calculator")
const { STANDARD_DEDUCTION } = require("../config")

function checkResult(result, expected) {
    const fields = ["grossSalary",
        "pension",
        "medInsurance",
        "standardDeduction",
        "taxable_income",
        "incomeTax",
        "netSalary"]

    for (const field of fields) {
        assert.ok(Math.abs(result[field] - expected[field]) < 0.000001,
        `${field}: expected ${expected[field]}, got ${result[field]}`)
    }
}

test("Calculate salary for 100000 KZT", () => {
    const result = calculateNetSalary({grossSalary: 100000})
    checkResult(result, {grossSalary: 100000,
        pension: 10000,
        medInsurance: 2000,
        standardDeduction: STANDARD_DEDUCTION,
        taxable_income: 88000,
        incomeTax: 8800,
        netSalary: 79200
    })
})

test("Calculate salary for 150000 KZT", () => {
    const result = calculateNetSalary({grossSalary:150000})
    checkResult(result, {grossSalary: 150000,
        pension: 15000,
        medInsurance: 3000,
        standardDeduction: STANDARD_DEDUCTION,
        taxable_income: 132000,
        incomeTax: 13200,
        netSalary: 118800
    })
})

test("Calculate salary for zero", () => {
    const result = calculateNetSalary({grossSalary:0})
    checkResult(result, {
        grossSalary: 0,
        pension: 0,
        medInsurance: 0,
        standardDeduction: STANDARD_DEDUCTION,
        taxable_income: 0,
        incomeTax: 0,
        netSalary: 0
    })
})

test("Calculate salary for 0.01 KZT", () => {
    const result = calculateNetSalary({grossSalary:0.01})
    checkResult(result, {
        grossSalary: 0.01,
        pension: 0.001,
        medInsurance: 0.0002,
        standardDeduction: STANDARD_DEDUCTION,
        taxable_income: 0.0088,
        incomeTax: 0.00088,
        netSalary: 0.00792
    })
})

test("Calculate salary for 1 KZT", () => {
    const result = calculateNetSalary({grossSalary:1})
    checkResult(result, {
        grossSalary: 1,
        pension: 0.1,
        medInsurance: 0.02,
        standardDeduction: STANDARD_DEDUCTION,
        taxable_income: 0.88,
        incomeTax: 0.088,
        netSalary: 0.792
    })
})

test("Calculate salary for 1000000 KZT", () => {
    const result = calculateNetSalary({grossSalary:1000000})
    checkResult(result, {
        grossSalary: 1000000,
        pension: 100000,
        medInsurance: 20000,
        standardDeduction: STANDARD_DEDUCTION,
        taxable_income: 880000,
        incomeTax: 88000,
        netSalary: 792000
    })
})