function validateInput(input){
    const errors = {}
    const values = {}
    const grossSalary = input.grossSalary
    if (grossSalary === undefined || grossSalary === null || String(grossSalary).trim() === ""){
        errors.grossSalary = "Salary is required!"
    }
    else {
        const salary = Number(grossSalary)
        if (!Number.isFinite(salary)){
        errors.grossSalary = "Salary must be a valid number!"
        }
        else if (salary < 0){
        errors.grossSalary = "Salary can't be negative!"
        }
        else {values.grossSalary = salary}
    }
    return {ok: Object.keys(errors).length === 0,
        values,
        errors}
}
module.exports = {validateInput}