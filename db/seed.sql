INSERT INTO companies (name, city, website) 
VALUES
('Astana Tech Solutions', 'Astana', 'https://astanatech.example'),
('Digital Future KZ', 'Almaty', 'https://digitalfuture.example'),
('Code Masters', 'Astana', 'https://codemasters.example'),
('Smart Systems', 'Shymkent', 'https://smartsystems.example'),
('Global IT Group', 'Almaty', 'https://globalit.example');

INSERT INTO vacancies (company_id, title, city, employment, salary_from, salary_to, salary_currency, remote, deadline, max_applications)
VALUES
((SELECT id FROM companies WHERE name = 'Astana Tech Solutions'),
    'Junior Backend Developer', 'Astana', 'full-time', 250000, 400000, 'KZT', false, '2027-06-30', 50),
((SELECT id FROM companies WHERE name = 'Astana Tech Solutions'),
    'Frontend Developer Intern', 'Astana', 'internship', 100000, 150000, 'KZT', true, '2027-05-30', 30),
((SELECT id FROM companies WHERE name = 'Digital Future KZ'),
    'Python Developer', 'Almaty', 'full-time', 300000, 500000, 'KZT', true, '2027-07-15', 50),
((SELECT id FROM companies WHERE name = 'Digital Future KZ'),
    'UI/UX Designer', 'Almaty', 'part-time', 150000, 250000, 'KZT', true, '2027-05-20', 30),
((SELECT id FROM companies WHERE name = 'Code Masters'),
    'Java Developer', 'Astana', 'full-time', 350000, 600000, 'KZT', false, '2027-08-01', 50),
((SELECT id FROM companies WHERE name = 'Code Masters'),
    'Software Engineering Intern', 'Astana', 'internship', 800, 1200, 'EUR', false, '2027-06-15', 25),
((SELECT id FROM companies WHERE name = 'Smart Systems'),
    'QA Engineer', 'Shymkent', 'full-time', 200000, 350000, 'KZT', true, '2027-07-01', 40),
((SELECT id FROM companies WHERE name = 'Smart Systems'),
    'Technical Support Specialist', 'Shymkent', 'part-time', 120000, 180000, 'KZT', false, '2027-05-25', 30),
((SELECT id FROM companies WHERE name = 'Global IT Group'),
    'Go Developer Intern', 'Almaty', 'internship', 900, 1400, 'EUR', true, '2027-06-20', 1),
((SELECT id FROM companies WHERE name = 'Global IT Group'),
    'Data Analyst', 'Almaty', 'full-time', 280000, 450000, 'KZT', true, '2027-08-15', 50);

INSERT INTO applications (vacancy_id, candidate_email, status)
VALUES
((SELECT id FROM vacancies WHERE title = 'Junior Backend Developer'), 'zhannur.bakyt.253750@example.com', 'submitted'),
((SELECT id FROM vacancies WHERE title = 'Python Developer'), 'student1@example.com', 'reviewing'),
((SELECT id FROM vacancies WHERE title = 'Java Developer'), 'student2@example.com', 'accepted'),
((SELECT id FROM vacancies WHERE title = 'QA Engineer'), 'student3@example.com', 'submitted'),
((SELECT id FROM vacancies WHERE title = 'Go Developer Intern'), 'student4@example.com', 'rejected');

UPDATE vacancies v
SET applications_count = (SELECT COUNT(*) FROM applications a WHERE a.vacancy_id = v.id);