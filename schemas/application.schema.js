const applicationSchema = {
  candidateEmail: {type: "string", required: true, max: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/}
}

module.exports = applicationSchema