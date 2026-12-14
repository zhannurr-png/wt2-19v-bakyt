const {PENSION_RATE, MEDICAL_INSURANCE_RATE, INCOME_TAX_RATE, STANDARD_DEDUCTION} = require("../config")

function calculateNetSalary(input){
    const grossSalary = input.grossSalary;
    const pension = grossSalary * PENSION_RATE
    const medInsurance = grossSalary * MEDICAL_INSURANCE_RATE
    const taxable_income = Math.max(0, grossSalary - pension - medInsurance - STANDARD_DEDUCTION)
    const incomeTax = taxable_income * INCOME_TAX_RATE
    const netSalary = grossSalary - pension - medInsurance - incomeTax
    return {grossSalary, pension, medInsurance, standardDeduction: STANDARD_DEDUCTION, taxable_income, incomeTax, netSalary}
}
module.exports = calculateNetSalary