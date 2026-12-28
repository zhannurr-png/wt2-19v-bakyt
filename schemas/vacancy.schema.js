const vacancySchema = {
  title: {type: "string", required: true, min: 3, max: 100 },
  company: {type: "string", required: true, min: 2, max: 100 },
  city: {type: "string", required: true, min: 2, max: 100 },
  employment: {type: "string", required: true, enum: ["full-time", "part-time", "internship"] },
  salaryFrom: {type: "number", required: true, min: 0, max: 1000000000 },
  salaryTo: {type: "number", required: true, min: 0, max: 1000000000 },
  salaryCurrency: {type: "string", enum: ["KZT", "EUR"] },
  remote: {type: "string", required: true, enum: ["true", "false"] },
  deadline: {type: "date", required: true },
  maxApplications:{ type: "integer", min: 1, max: 10000 }
}

module.exports = vacancySchema