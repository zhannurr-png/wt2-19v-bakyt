# Job Board and Internships
## 1. Project overview
Job Board and Internships is a web application built with Node.js and Express. Vacancies, companies and applications are stored in PostgreSQL. It allows users to browse, search, filter, sort, create, edit, and delete job vacancies and internship opportunities.

The project also includes a Net Salary Calculator retained from Assignment 1.

Student: Zhannur Bakyt
Student ID: 253750
Group: SE-2524
Variant: 19

## 2. Features
 
### Job board
- Display all available vacancies.
- Search vacancies by title, company, and city.
- Filter vacancies by employment type.
- Sort vacancies by title, salary, and deadline.
- View detailed vacancy information.
- Create new vacancies.
- Edit existing vacancies.
- Delete vacancies with confirmation.
- Store companies, vacancies and applications in PostgreSQL.
- Apply to a vacancy in one database transaction.
- Report of applications by company.
- Show EUR salaries in KZT with ExchangeRate-API.
- Search and import vacancies from Arbeitnow.
 
### Net salary calculator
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
- PostgreSQL 16+ with pg (node-postgres)
- dotenv
- Postman

## 3.1 Domain
Variant 19: Job Board and Internships.\
Main resource: Vacancy.
The application manages job vacancies and internship opportunities.
The A1 Net Salary Calculator is retained as an additional feature.

## 3.2 Database design (ER diagram)
 
![ER diagram](docs/erd-jobapp.png)

### Relationships
 
- **1:N** - one company publishes many vacancies (`vacancies.company_id`).
- **1:N** - one vacancy receives many applications (`applications.vacancy_id`).
- **M:N** - candidates and vacancies are connected through `applications`. One candidate can apply to many vacancies, and one vacancy can have many candidates. A candidate is identified by `candidate_email`, so there is no separate table.


### ON DELETE choices
 
| Foreign key | ON DELETE | Reason |
|---|---|---|
| `vacancies.company_id` | RESTRICT | A company can't be deleted while it has vacancies. |
| `applications.vacancy_id` | RESTRICT | Applications of candidates must not be lost when a vacancy is deleted. The API answers 409. |
 
 
### Constraints and indexes
 
- **CHECK**: allowed values of `employment`, `salary_currency` and `status`; `salary_from >= 0`; `salary_to >= salary_from`; `max_applications > 0`; `applications_count` is between 0 and `max_applications`.
- **UNIQUE**: company `name`; vacancy (`company_id`, `title`, `city`); application (`vacancy_id`, `candidate_email`).
- **Indexes**: both foreign keys and `vacancies.title`.
 

## 4. Installation and run instructions
1. Clone the repository:
git clone https://github.com/zhannurr-png/wt2-19v-bakyt.git
2. Navigate to the project directory:
cd wt2-19v-bakyt
3. Install dependencies:
npm install
4. Create an empty PostgreSQL database (version 16 or newer):
createdb job_board
5. Create the `.env` file and write your PostgreSQL user and password in `DATABASE_URL`:
cp .env.example .env
6. Create the tables and add the seed data (this command also resets the existing data):
npm run db:setup
7. Start the server:
npm start
8. Open the application:
http://localhost:3000

## 4.1 Environment Variables
 
| Variable | Description | Default |
|---|---|---|
| PORT | Server port | 3000 |
| DATABASE_URL | PostgreSQL connection string | required |
| EXCHANGE_RATE_BASE_URL | Base URL of ExchangeRate-API | https://open.er-api.com/v6 |
| ARBEITNOW_BASE_URL | Base URL of Arbeitnow | https://www.arbeitnow.com/api |
| EXTERNAL_TIMEOUT_MS | Timeout of external requests in milliseconds | 5000 |
 
Both external APIs work without a key.
 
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
| GET | `/api/vacancies` | List with search, filter, sorting and pages |
| GET | `/api/vacancies/:id` | One vacancy with its applications |
| POST | `/api/vacancies` | Create a vacancy |
| PUT | `/api/vacancies/:id` | Update a vacancy |
| DELETE | `/api/vacancies/:id` | Delete a vacancy |
| POST | `/api/vacancies/import` | Create a vacancy from an Arbeitnow job |
| GET | `/api/vacancies/:id/applications` | Applications of a vacancy |
| POST | `/api/vacancies/:id/applications` | Apply to a vacancy |
| GET | `/api/reports/applications-by-company` | Report, optional `from` and `to` |
| GET | `/api/external/rates` | Exchange rate to KZT: `currency`, optional `amount` |
| GET | `/api/external/jobs` | Search in the latest Arbeitnow jobs: `q` |
| GET | `/api/calculate` | Calculate net salary |


### `GET /api/vacancies`
 
Supported query parameters:
 
- `q` - search by title, company, or city.
- `employment` - `full-time`, `part-time`, or `internship`.
- `sort` - `title`, `salaryFrom`, `salaryTo`, or `deadline`.
- `order` - `asc` or `desc` (used together with `sort`).
- `page` - page number, default 1.
- `limit` - from 1 to 50, default 10.
 
Example:
 
```
http://localhost:3000/api/vacancies?q=developer&sort=salaryFrom&order=desc&page=1&limit=5
```
 
The response has the form `{ "data": [...], "meta": { "page": 1, "limit": 5, "total": 5 } }`.

### `GET /api/vacancies/:id`
 
The vacancy, its company and its applications are read by one JOIN query. With `?include=external` a vacancy in EUR also gets its salary in KZT.
 
### Request bodies
 
`POST /api/vacancies` and `PUT /api/vacancies/:id` (`salaryCurrency` and `maxApplications` are optional):
 
```json
{
  "title": "Node.js Developer",
  "company": "Code Masters",
  "city": "Astana",
  "employment": "full-time",
  "salaryFrom": 300000,
  "salaryTo": 500000,
  "salaryCurrency": "KZT",
  "remote": true,
  "deadline": "2027-12-31",
  "maxApplications": 50
}
```
 
`POST /api/vacancies/:id/applications`:
 
```json
{ "candidateEmail": "student@example.com" }
```
 
`POST /api/vacancies/import` (the slug comes from `/api/external/jobs`):
 
```json
{ "slug": "job-slug", "salaryFrom": 3000, "salaryTo": 4000, "salaryCurrency": "EUR", "deadline": "2027-12-31" }
```

### Error codes
 
| HTTP | When |
|---|---|
| 400 | Invalid data, id or query parameter (PostgreSQL codes 22P02, 23514, 23503) |
| 404 | The record or the external item doesn't exist |
| 409 | Duplicate (23505), deleting a record with related records (23503 or 23001), no free places or the deadline has passed |
| 502 | The external API is unavailable or returned invalid data |
| 504 | The external API didn't answer in time |
 
The raw database message is written only to the server log.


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

## 6.1 Transaction
 
`POST /api/vacancies/:id/applications` changes two tables in one transaction:
 
1. `BEGIN` starts the transaction, `SELECT ... FOR UPDATE` locks the vacancy, so parallel requests wait.
2. A row is added to `applications`.
3. `applications_count` in `vacancies` is increased, but only while it is lower than `max_applications`.
4. `COMMIT` saves both changes.
 
If step 3 changes no rows, there are no free places. The transaction ends with `ROLLBACK`, the application from step 2 isn't saved, and the API answers 409. The seed vacancy "Go Developer Intern" has no free places and shows this case.
 
## 6.2 Report
 
`GET /api/reports/applications-by-company` shows how many vacancies, applications and accepted candidates each company has.
 
```sql
SELECT c.name AS company,
       COUNT(DISTINCT v.id)::int AS vacancies,
       COUNT(a.id)::int AS applications,
       COUNT(a.id) FILTER (WHERE a.status = 'accepted')::int AS accepted
FROM companies c
LEFT JOIN vacancies v ON v.company_id = c.id
LEFT JOIN applications a ON a.vacancy_id = v.id
     AND ($1::date IS NULL OR a.created_at >= $1::date)
     AND ($2::date IS NULL OR a.created_at < $2::date + 1)
GROUP BY c.id, c.name
ORDER BY applications DESC, c.name;
```
 
`LEFT JOIN` keeps companies without vacancies or applications. The dates are in `ON`, because in `WHERE` they would remove these companies.
 
## 6.3 External APIs
 
| API | Used for | Returned fields |
|---|---|---|
| ExchangeRate-API | Salary in KZT on the details page and with `?include=external` | `currency`, `rateToKzt`, `updatedAt`, `amount`, `amountKzt` (computed) |
| Arbeitnow Job Board API | Search and import of vacancies | `slug`, `title`, `company`, `city`, `employment` (computed), `remote`, `url`, `daysAgo` (computed) |
 
- Requests are sent only from the server, with a timeout of 5 seconds.
- Successful responses are cached in memory: rates for 1 hour, jobs for 10 minutes. The `X-Cache` header shows `MISS` or `HIT`.
- Arbeitnow provides no salary and no deadline, so they are sent in the import request.
- If the exchange rate is unavailable, the vacancy page still works and shows a short message.
 
[Rates By Exchange Rate API](https://www.exchangerate-api.com)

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
 
The tests need the database from `npm run db:setup`. External APIs are replaced by a local server, so the internet isn't needed.
 
The test suite has 32 tests:
- 6 salary calculator unit tests.
- 13 vacancies and calculator API tests.
- 4 applications and transaction tests.
- 3 report tests.
- 6 external API tests.

### Postman
 
1. Import both files from `postman/` and select the environment "Job Board and Internships - A3 Local".
2. Start the application: `npm start`.
3. In a second terminal start a copy with a wrong external API address. It is used only for the 502 test:
```
PORT=3001 EXCHANGE_RATE_BASE_URL=http://wrong-host.invalid npm start
```
4. Run the whole collection from top to bottom.
 

## 9. Project structure
 
```
wt2-19v-bakyt/
├── controllers/    requests and responses (pages and JSON API)
├── data/           calculator history (A1) and old vacancy data (A2)
├── db/             schema.sql, seed.sql, pool.js, setup.js, transaction.js
├── docs/           ER diagram
├── lib/            calculator, cache, requests to external APIs
├── middlewares/    logging, validation, vacancy loading, errors
├── models/         repositories with SQL queries
├── postman/        collection and environment
├── public/         styles
├── routes/         page and API routes
├── schemas/        validation rules
├── screenshots/
├── services/       business rules and external API clients
├── tests/          automated tests
├── views/          EJS templates
├── app.js
├── config.js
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
![API response](screenshots/api-response.png)
### Salary in KZT
![Salary in KZT](screenshots/salary-in-kzt.png)
### Postman run
![Postman run](screenshots/postman-run.png)
### Auto tests
![tests](screenshots/tests-3as.png)

## 11. Decisions
- Express 5 is used to handle HTTP requests and application routing.
- The application follows the MVC architecture.
- Controllers handle incoming requests and responses.
- Middleware functions handle logging, validation, vacancy loading, and errors.
- `pg` with parameterized queries is used instead of Sequelize, so the SQL with JOIN, `FOR UPDATE` and `GROUP BY` stays visible.
- In A2 the repository could only read and save the whole JSON file. Search, sorting and CRUD moved from the service to SQL queries in the repository, but the service functions kept their names.
- `applications_count` makes the limit check simple. The transaction and the CHECK constraint keep it correct.
- The salary calculator from Assignment 1 is reused without changing its calculation logic.