# Job Board and Internships
## 1. Project overview
Job Board and Internships is a web application built with Node.js and Express. It allows users to browse, search, filter, sort, create, edit, and delete job vacancies and internship opportunities.

The project also includes a Net Salary Calculator retained from Assignment 1.

Student: Zhannur Bakyt
Student ID: 253750
Group: SE-2524
Variant: 19

## 2. Features

### Job иoard
- Display all available vacancies.
- Search vacancies by title, company, and city.
- Filter vacancies by employment type.
- Sort vacancies by title, salary, and deadline.
- View detailed vacancy information.
- Create new vacancies.
- Edit existing vacancies.
- Delete vacancies with confirmation.
- Store vacancy data in a JSON file.

### Net сalary сalculator
- Gross salary input and validation.
- Pension contribution calculation (10%).
- Medical insurance calculation (2%).
- Taxable income calculation.
- Income tax calculation (10%).
- Net salary calculation.
- Calculation history stored in JSON.
- Automated unit tests.
- About page with student and project information.
- Configurable tax rates and standard deduction in config.js.

### Additional features
- REST API for vacancies and salary calculations.
- Centralized error handling.
- Request logging middleware.
- EJS templates and reusable partials.
- Automated tests using Node.js test runner and Supertest.

## 3. Technologies
- Node.js
- Express 5
- EJS
- JavaScript
- HTML
- CSS
- Supertest
- JSON

## 3.1 Domain
Variant 19: Job Board and Internships.\
Main resource: Vacancy.
The application manages job vacancies and internship opportunities.
The A1 Net Salary Calculator is retained as an additional feature.

## 4. Installation and run instructions
1. Clone the repository:
git clone https://github.com/zhannurr-png/wt2-19v-bakyt.git
2. Navigate to the project directory:
cd wt2-19v-bakyt
3. Install dependencies:
npm install
4. Start the server:
npm start
5. Open the application:
http://localhost:3000

## 4.1 Environment Variables

| Variable | Description | Default |
|---|---|---|
| PORT | Server port | 3000 |

The server uses port 3000 if PORT isn't specified.

## 5. Application Pages

| Method | URL | Description |
|---|---|---|
| GET | `/` | Home page |
| GET | `/about` | Student and project information |
| GET | `/vacancies` | List of vacancies |
| GET | `/vacancies/new` | Create vacancy form |
| POST | `/vacancies` | Create a vacancy |
| GET | `/vacancies/:id` | Vacancy details |
| GET | `/vacancies/:id/edit` | Edit vacancy form |
| POST | `/vacancies/:id` | Update a vacancy |
| POST | `/vacancies/:id/delete` | Delete a vacancy |
| GET | `/calculator` | Net Salary Calculator |
| GET | `/calculator/calculate` | Calculate net salary |

## 6. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/vacancies` | Retrieve all vacancies |
| GET | `/api/vacancies/:id` | Retrieve one vacancy |
| GET | `/api/calculate` | Calculate net salary |

### `GET /api/vacancies`

Returns all vacancies in JSON format.

Supported query parameters:

- `q` — search by title, company, or city.
- `employment` — filter by employment type.
- `sort` — sort by `title`, `salaryFrom`, `salaryTo`, or `deadline`.
- `order` — sort order, `asc` or `desc`.

Example:

```
http://localhost:3000/api/vacancies?employment=internship
```

### `GET /api/vacancies/:id`

Returns information about a specific vacancy.

If the vacancy doesn't exist, the API returns **HTTP 404** with a JSON error response.

### `GET /api/calculate`

Calculates net salary using the A1 calculator.

Example:

```
http://localhost:3000/api/calculate?grossSalary=50000
```

Example response:

```json
{
  "grossSalary": 50000,
  "pension": 5000,
  "medInsurance": 1000,
  "standardDeduction": 0,
  "taxable_income": 44000,
  "incomeTax": 4400,
  "netSalary": 39600
}
```
## 7. Validation and Business Rules

The application validates vacancy information before saving it.

Main validation rules:

- Required fields can't be empty.
- Title, company, and city must meet length requirements.
- Employment type must be `full-time`, `part-time`, or `internship`.
- Salary values must be valid non-negative numbers.
- The deadline must be a valid future date.
- Remote work must be a boolean value.

Business rule: the maximum salary (`salaryTo`) can't be lower than the minimum salary (`salaryFrom`). If this rule is violated, the application returns a validation error with HTTP 400.

Invalid API query parameters are also rejected with HTTP 400.

## 8. Testing
Run automated tests:
npm test

The test suite includes:
- 6 salary calculator unit tests.
- 7 API integration tests.

## 9. Project structure

```
wt2-19v-bakyt/
├── controllers/
│   ├── calculator.controller.js
│   ├── pages.controller.js
│   └── vacancies.controller.js
├── data/
│   ├── history.json
│   └── vacancies.json
├── lib/
│   ├── calculator.js
│   ├── http-utils.js
│   ├── storage.js
│   └── validate.js
├── middlewares/
│   ├── error-handler.js
│   ├── load-vacancy.js
│   ├── logger.js
│   ├── not-found.js
│   └── validate.js
├── models/
│   └── vacancies.repository.js
├── public/
│   └── style.css
├── routes/
│   ├── api.routes.js
│   ├── calculator.routes.js
│   ├── pages.routes.js
│   └── vacancies.routes.js
├── services/
│   └── vacancies.service.js
├── tests/
│   ├── api.test.js
│   └── calculator.test.js
├── views/
│   ├── items/
│   │   ├── form.ejs
│   │   ├── list.ejs
│   │   └── show.ejs
│   ├── partials/
│   │   ├── footer.ejs
│   │   └── header.ejs
│   ├── about.ejs
│   ├── calculator.ejs
│   ├── error.ejs
│   └── home.ejs
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── app.js
├── config.js
├── package.json
├── package-lock.json
├── README.md
└── server.js
```
## 10. Screenshots
### Home page
![home page](screenshots/home-page.png)
### Vacancy sort.
![Vacancy sort page](screenshots/vacancy-sort.png)
### Vacancy list.
![Vacancy list](screenshots/vacancy-list.png)
### Vacancy details.
![details](screenshots/vacancy-details.png)
### Create vacancy forms.
![create](screenshots/create-vacancy-form.png)
### Edit vacancy form.
![edit](screenshots/edit-vacancy.png)
### API response
![API respomse](screenshots/api-response.png)
### Auto tests
![tests](screenshots/tests.png)

## 11. Decisions
- Express 5 is used to handle HTTP requests and application routing.
- The application follows the MVC architecture.
- Controllers handle incoming requests and responses.
- Middleware functions handle logging, validation, vacancy loading, and errors.
- Vacancy information is stored in `data/vacancies.json`.
- The salary calculator from Assignment 1 is reused without changing its calculation logic.