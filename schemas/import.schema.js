const vacancySchema = require("./vacancy.schema")

const importSchema = {
  slug: { type: "string", required: true, max: 300 },
  salaryFrom: vacancySchema.salaryFrom,
  salaryTo: vacancySchema.salaryTo,
  salaryCurrency: vacancySchema.salaryCurrency,
  deadline: vacancySchema.deadline
}

module.exports = importSchema