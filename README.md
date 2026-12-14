# Net salary calculator
## 1. Project overview
Net salary сalculator is a web application that calculates an employee's net monthly salary after deductions.

Student: Zhannur Bakyt
Student ID: 253750
Group: SE-2524
Variant: 19

## 2. Features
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

## 3. Technologies
- Node.js
- JavaScript
- HTML
- CSS
- JSON

## 3.1 Domain
Variant 19: Job Board and Internships.\
A1 calculator: Net salary (simplified educational model).

## 4. Installation and run instructions
1. Clone the repository:
git clone https://github.com/zhannurr-png/job-board-platform.git wt2-19v-bakyt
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

The server uses port 3000 if PORT is not specified.

## 5. API endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Displays the main application page |
| GET | `/style.css` | Serves the stylesheet |
| POST | `/calculate` | Processes the salary calculation form |
| GET | `/api/calculate` | Calculates salary using query parameters |
| GET | `/api/history?limit=10` | Retrieves calculation history |
| DELETE | `/api/history` | Deletes all calculation history |
| GET | `/about` | Displays project and student information |

### GET /api/calculate
Request:
http://localhost:3000/api/calculate?grossSalary=50000

Response:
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
### POST /calculate
Processes the salary calculation form submitted using application/x-www-form-urlencoded.

The server validates the submitted data, performs the calculation, saves the result to the history file, and displays an HTML result page.

### GET /api/history
Returns previously saved calculations, including their IDs, input values, results, and timestamps.\
Returns calculation history in newest-first order.\
The limit parameter accepts values from 1 to 100.\
The default limit is 20.\
Request:
http://localhost:3000/api/history?limit=10

### DELETE /api/history
Deletes all saved calculation records.

Response:
204 No Content

### GET /about
Displays the student's name, student ID, group, assignment variant, project domain, and project title.

## 6. Testing
Run automated tests:
npm test
## 7. Project structure

```text
wt2-19v-bakyt/
├── data/
│   └── history.json
├── lib/
│   ├── calculator.js
│   ├── http-utils.js
│   ├── storage.js
│   └── validate.js
├── public/
│   ├── index.html
│   └── style.css
├── screenshots/
│   ├── image.png
│   ├── image-1.png
│   ├── image-2.png
│   ├── image-3.png
│   ├── image-4.png
│   └── image-6.png
├── tests/
│   └── calculator.test.js
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── config.js
├── package-lock.json
├── package.json
├── README.md
└── server.js
```
## 8. Screenshots
### Main application
![Main form](screenshots/image.png)
### Salary calculation result
![Calculation result](screenshots/image-1.png)
### Calculation history
![Calc history](screenshots/image-2.png)
### Automated tests
![test](screenshots/image-3.png)
### API validation
![api](screenshots/image-4.png)
### Successful API request
![API request](screenshots/image-6.png)

## 9. Decisions
- The salary calculation is implemented as a pure function in a separate module.
- Validation is performed on both the client and server sides.
- Calculation history is stored in a JSON file using asynchronous file operations.
- All salary rates and the standard deduction are centralized in config.js.
- The built-in Node.js HTTP module was used without Express, as required by A1.