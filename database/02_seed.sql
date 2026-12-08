USE ai_freelance_db;

-- 1. USERS (20 records: 10 freelancers, 10 clients/admins/managers)
INSERT INTO users (full_name, email, role) VALUES
('Kasun Perera', 'kasun.perera@example.com', 'freelancer'),
('Nethmi Silva', 'nethmi.silva@example.com', 'freelancer'),
('Tharindu Jayasuriya', 'tharindu.j@example.com', 'freelancer'),
('Dilani Fernando', 'dilani.f@example.com', 'freelancer'),
('Kavindu Wickrama', 'kavindu.w@example.com', 'freelancer'),
('Ayesha Rajapaksha', 'ayesha.r@example.com', 'freelancer'),
('Roshan Senanayake', 'roshan@lankatech.lk', 'client'),
('Hiruni De Silva', 'hiruni@healthai.lk', 'client'),
('Manoj Gunasekara', 'manoj@finvision.lk', 'client'),
('Sachini Abeywardena', 'sachini@agrosmart.lk', 'client'),
('Nuwan Bandara', 'nuwan.admin@aifreelance.lk', 'admin'),
('Malini Karunaratne', 'malini.admin@aifreelance.lk', 'admin'),
('Dinesh Rathnayake', 'dinesh.mgr@aifreelance.lk', 'manager'),
('Amaya Wijesinghe', 'amaya.mgr@aifreelance.lk', 'manager'),
('Sahan Madushanka', 'sahan.m@example.com', 'freelancer'),
('Ishara Peiris', 'ishara.p@example.com', 'freelancer'),
('chamika Mendis', 'chamika.m@example.com', 'freelancer'),
('Thilina Samarasinghe', 'thilina.s@example.com', 'freelancer'),
('Naduni Jayawardena', 'naduni@edumind.lk', 'client'),
('Ravindu De Alwis', 'ravindu@retailpulse.lk', 'client');

-- 2. FREELANCERS (10 records -> users 1..6 and 15..18)
INSERT INTO freelancers (user_id, bio, hourly_rate, avg_rating) VALUES
(1, 'Machine Learning & predictive analytics specialist with 4+ years experience.', 35.00, 4.80),
(2, 'NLP engineer focusing on chatbots, Sinhala/English text processing, and LLMs.', 40.00, 4.90),
(3, 'Computer Vision developer experienced in object detection and medical imaging.', 42.00, 4.65),
(4, 'Generative AI & RAG pipeline builder using modern vector databases.', 45.00, 4.85),
(5, 'Data Analyst & BI specialist creating forecasting and dashboard solutions.', 30.00, 4.50),
(6, 'Deep Learning engineer working on speech, time-series, and neural networks.', 38.00, 4.70),
(15, 'Applied ML engineer building classification and recommendation pipelines.', 34.00, 4.60),
(16, 'Conversational AI and document intelligence specialist.', 39.00, 4.75),
(17, 'Computer Vision engineer focused on industrial QA and edge inference.', 41.00, 4.55),
(18, 'Data pipeline and statistical modeling consultant.', 36.00, 4.65);

-- 3. CLIENTS (10 records -> users 7..14 and 19..20)
INSERT INTO clients (user_id, organization_name, industry) VALUES
(7, 'LankaTech Solutions', 'Enterprise Software'),
(8, 'HealthAI Diagnostics', 'Healthcare'),
(9, 'FinVision Capital', 'Financial Services'),
(10, 'AgroSmart Lanka', 'Agriculture & IoT'),
(11, 'Platform Operations Desk', 'Platform Administration'),
(12, 'Trust & Compliance Team', 'Platform Governance'),
(13, 'Growth & Strategy Unit', 'Executive Analytics'),
(14, 'Revenue & Partnerships', 'Business Operations'),
(19, 'EduMind Learning', 'EdTech'),
(20, 'RetailPulse Commerce', 'Retail & E-Commerce');

-- 4. AI_SKILLS (10 records)
INSERT INTO ai_skills (skill_name, category) VALUES
('Scikit-Learn & Regression', 'Machine Learning'),
('XGBoost & Time Series', 'Machine Learning'),
('PyTorch Neural Networks', 'Deep Learning'),
('Transformers & BERT', 'NLP'),
('Large Language Models & RAG', 'Generative AI'),
('Prompt Engineering & Agents', 'Generative AI'),
('OpenCV & YOLOv8', 'Computer Vision'),
('OCR & Document Vision', 'Computer Vision'),
('SQL & Exploratory Data Analysis', 'Data Analytics'),
('PowerBI & Predictive Forecasting', 'Data Analytics');

-- 5. FREELANCER_SKILLS (14 records)
INSERT INTO freelancer_skills (freelancer_id, skill_id, proficiency_level) VALUES
(1, 1, 'Expert'),
(1, 2, 'Expert'),
(1, 9, 'Intermediate'),
(2, 4, 'Expert'),
(2, 5, 'Intermediate'),
(3, 7, 'Expert'),
(3, 8, 'Expert'),
(4, 5, 'Expert'),
(4, 6, 'Expert'),
(5, 9, 'Expert'),
(5, 10, 'Expert'),
(6, 3, 'Expert'),
(6, 2, 'Intermediate'),
(6, 7, 'Intermediate');

-- 6. AI_SERVICES (10 records)
INSERT INTO ai_services (freelancer_id, title, description, base_price) VALUES
(1, 'Customer Churn Prediction Model', 'End-to-end ML churn model with feature engineering and evaluation report.', 1200.00),
(1, 'Sales Forecasting Pipeline', 'Time-series forecasting model for monthly revenue projections.', 1000.00),
(2, 'Multilingual Customer Support Bot', 'Intent classification and automated response system for support teams.', 1500.00),
(2, 'Sentiment & Feedback Analyzer', 'Automated sentiment pipeline for product reviews and surveys.', 850.00),
(3, 'Defect Detection Vision System', 'Real-time visual inspection model for manufacturing lines.', 1800.00),
(3, 'Invoice & Receipt OCR Extractor', 'Automated text extraction pipeline from scanned documents.', 950.00),
(4, 'Enterprise Knowledge RAG Assistant', 'Document Q&A assistant grounded in company SOPs and PDFs.', 2000.00),
(5, 'Executive KPI & Revenue Dashboard', 'Interactive analytics and forecasting dashboard for leadership.', 900.00),
(6, 'ECG & Signal Anomaly Classifier', 'Deep learning sequence classifier for biomedical signals.', 1600.00),
(6, 'Crop Yield Deep Learning Model', 'Multi-variable neural network for seasonal yield estimation.', 1300.00);

-- 7. PROJECTS (10 records)
INSERT INTO projects (client_id, title, description, budget, status) VALUES
(1, 'Fraud Transaction Risk Scorer', 'Build a real-time ML model to flag suspicious card transactions.', 2500.00, 'Assigned'),
(1, 'Automated Ticket Routing NLP', 'Classify incoming support tickets by urgency and department.', 1600.00, 'Open'),
(2, 'X-Ray Lung Nodule Screening', 'Computer vision prototype to assist radiologists with screening.', 3200.00, 'In Progress'),
(2, 'Clinical Notes Summarizer', 'Summarize unstructured doctor notes into structured fields.', 1800.00, 'Open'),
(3, 'Portfolio Volatility Forecaster', 'Forecast asset volatility using historical financial series.', 2200.00, 'Completed'),
(3, 'Financial Report RAG Copilot', 'Ask questions across quarterly reports with source citations.', 2800.00, 'Assigned'),
(4, 'Pest Detection Drone Image Model', 'Detect crop pests from aerial field imagery.', 2100.00, 'Open'),
(4, 'Soil Moisture & Rainfall Predictor', 'Predict irrigation needs based on weather and sensor data.', 1400.00, 'Completed'),
(1, 'Churn Retention Campaign Optimizer', 'Identify at-risk accounts and rank retention actions.', 1750.00, 'Open'),
(2, 'Patient Readmission Risk Model', 'Predict 30-day readmission risk from historical records.', 2400.00, 'Open');

-- 8. PROJECT_SKILLS (14 records)
INSERT INTO project_skills (project_id, skill_id) VALUES
(1, 1),
(1, 2),
(2, 4),
(3, 3),
(3, 7),
(4, 4),
(4, 5),
(5, 2),
(5, 10),
(6, 5),
(6, 6),
(7, 7),
(8, 9),
(10, 1);

-- 9. PROPOSALS (11 records)
INSERT INTO proposals (project_id, freelancer_id, proposed_amount, estimated_days, cover_letter, status) VALUES
(1, 1, 2400.00, 21, 'Experienced in imbalanced classification and fraud risk scoring.', 'Accepted'),
(1, 5, 2300.00, 25, 'Can deliver strong feature analysis and risk scoring.', 'Rejected'),
(2, 2, 1550.00, 14, 'Built similar NLP ticket classifiers using transformer models.', 'Pending'),
(3, 3, 3100.00, 30, 'Strong background in medical imaging and detection pipelines.', 'Accepted'),
(4, 2, 1750.00, 18, 'Can build accurate clinical text summarization workflows.', 'Pending'),
(4, 4, 1800.00, 16, 'Experienced in controlled LLM summarization with low hallucination.', 'Pending'),
(5, 1, 2100.00, 20, 'Delivered financial time-series models previously.', 'Accepted'),
(6, 4, 2700.00, 24, 'Specialize in citation-backed RAG architectures.', 'Accepted'),
(7, 3, 2050.00, 22, 'Experienced with aerial imagery and object detection.', 'Pending'),
(8, 5, 1350.00, 15, 'Strong data analytics and weather forecasting background.', 'Accepted'),
(9, 1, 1700.00, 14, 'Can build churn scoring and actionable ranking.', 'Pending');

-- 10. ASSIGNMENTS (10 records: 5 accepted proposals + 5 additional historical/milestone assignments)
INSERT INTO assignments (project_id, proposal_id, freelancer_id, agreed_amount) VALUES
(1, 1, 1, 2400.00),
(3, 4, 3, 3100.00),
(5, 7, 1, 2100.00),
(6, 8, 4, 2700.00),
(8, 10, 5, 1350.00),
(2, 3, 2, 1550.00),
(4, 5, 2, 1750.00),
(7, 9, 3, 2050.00),
(9, 11, 1, 1700.00),
(10, 2, 5, 2300.00);

-- 11. PAYMENTS (10 records across assignments)
INSERT INTO payments (assignment_id, amount, payment_status, paid_at) VALUES
(1, 1200.00, 'Completed', '2026-11-05 10:15:00'),
(1, 1200.00, 'Pending', NULL),
(2, 1550.00, 'Completed', '2026-11-08 14:30:00'),
(2, 1550.00, 'Pending', NULL),
(3, 1050.00, 'Completed', '2026-10-15 09:00:00'),
(3, 1050.00, 'Completed', '2026-11-01 16:45:00'),
(4, 1350.00, 'Completed', '2026-11-12 11:20:00'),
(4, 1350.00, 'Pending', NULL),
(5, 675.00, 'Completed', '2026-10-20 13:10:00'),
(5, 675.00, 'Completed', '2026-11-03 15:00:00');

-- 12. REVIEWS (10 records)
INSERT INTO reviews (assignment_id, reviewer_user_id, rating, comment) VALUES
(3, 9, 5, 'Accurate volatility model and clear documentation.'),
(3, 1, 5, 'Clear requirements and timely milestone approvals.'),
(5, 10, 5, 'Insightful forecasting and smooth communication.'),
(5, 5, 4, 'Well-defined dataset and practical agricultural use case.'),
(1, 7, 5, 'Strong early results on fraud detection metrics.'),
(1, 1, 5, 'Helpful feedback during model tuning.'),
(2, 8, 5, 'Great technical depth in vision model setup.'),
(2, 3, 4, 'Good collaboration with clinical team.'),
(4, 9, 5, 'High-quality RAG prototype with clear citations.'),
(4, 4, 5, 'Clear goals and prompt responses.');