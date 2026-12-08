USE ai_freelance_db;

DELIMITER //

-- ==========================================
-- 1. TRIGGERS (2)
-- ==========================================

-- Trigger 1: When a project assignment is created, mark project as 'Assigned'
CREATE TRIGGER trg_after_assignment_insert
AFTER INSERT ON assignments
FOR EACH ROW
BEGIN
    UPDATE projects
    SET status = 'Assigned'
    WHERE project_id = NEW.project_id
      AND status = 'Open';
END //

-- Trigger 2: When a new review is inserted, recalculate freelancer's average rating
CREATE TRIGGER trg_after_review_insert
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    DECLARE v_freelancer_id INT;
    DECLARE v_new_avg DECIMAL(3,2);

    SELECT freelancer_id INTO v_freelancer_id
    FROM assignments
    WHERE assignment_id = NEW.assignment_id
    LIMIT 1;

    IF v_freelancer_id IS NOT NULL THEN
        SELECT COALESCE(ROUND(AVG(r.rating), 2), 0.00)
        INTO v_new_avg
        FROM reviews r
        JOIN assignments a ON r.assignment_id = a.assignment_id
        JOIN users u ON r.reviewer_user_id = u.user_id
        WHERE a.freelancer_id = v_freelancer_id
          AND u.role = 'client';

        UPDATE freelancers
        SET avg_rating = v_new_avg
        WHERE freelancer_id = v_freelancer_id;
    END IF;
END //

-- ==========================================
-- 2. USER DEFINED FUNCTIONS (2)
-- ==========================================

-- UDF 1: Calculate platform service fee (e.g., 10% default fee)
CREATE FUNCTION fn_calculate_platform_fee(p_amount DECIMAL(10,2), p_fee_rate DECIMAL(5,4))
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN ROUND(p_amount * p_fee_rate, 2);
END //

-- UDF 2: Calculate total completed payment for an assignment
CREATE FUNCTION fn_assignment_paid_amount(p_assignment_id INT)
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN
    DECLARE v_total_paid DECIMAL(10,2);

    SELECT COALESCE(SUM(amount), 0.00)
    INTO v_total_paid
    FROM payments
    WHERE assignment_id = p_assignment_id
      AND payment_status = 'Completed';

    RETURN v_total_paid;
END //

-- ==========================================
-- 3. VIEWS (2)
-- ==========================================

-- View 1: Freelancer Project & Earnings Summary
CREATE VIEW vw_freelancer_project_summary AS
SELECT
    f.freelancer_id,
    u.full_name AS freelancer_name,
    f.hourly_rate,
    f.avg_rating,
    COUNT(DISTINCT a.assignment_id) AS total_assignments,
    COALESCE(SUM(a.agreed_amount), 0.00) AS total_contract_value,
    COALESCE(SUM(fn_assignment_paid_amount(a.assignment_id)), 0.00) AS total_paid_amount
FROM freelancers f
JOIN users u ON f.user_id = u.user_id
LEFT JOIN assignments a ON f.freelancer_id = a.freelancer_id
GROUP BY f.freelancer_id, u.full_name, f.hourly_rate, f.avg_rating;

-- View 2: Project Payment Summary
CREATE VIEW vw_project_payment_summary AS
SELECT
    p.project_id,
    p.title AS project_title,
    p.status AS project_status,
    c.organization_name AS client_organization,
    p.budget AS project_budget,
    COALESCE(a.agreed_amount, 0.00) AS agreed_amount,
    COALESCE(fn_assignment_paid_amount(a.assignment_id), 0.00) AS amount_paid,
    CASE
        WHEN a.assignment_id IS NULL THEN p.budget
        ELSE GREATEST(a.agreed_amount - fn_assignment_paid_amount(a.assignment_id), 0.00)
    END AS outstanding_balance
FROM projects p
JOIN clients c ON p.client_id = c.client_id
LEFT JOIN assignments a ON p.project_id = a.project_id;

-- ==========================================
-- 4. STORED PROCEDURES (2)
-- ==========================================

-- Stored Procedure 1: Register a new AI project with an optional required skill
CREATE PROCEDURE sp_create_project(
    IN p_client_id INT,
    IN p_title VARCHAR(160),
    IN p_description TEXT,
    IN p_budget DECIMAL(10,2),
    IN p_skill_id INT
)
BEGIN
    DECLARE v_new_project_id INT;

    INSERT INTO projects (client_id, title, description, budget, status)
    VALUES (p_client_id, p_title, p_description, p_budget, 'Open');

    SET v_new_project_id = LAST_INSERT_ID();

    IF p_skill_id IS NOT NULL THEN
        INSERT INTO project_skills (project_id, skill_id)
        VALUES (v_new_project_id, p_skill_id);
    END IF;

    SELECT v_new_project_id AS created_project_id, 'Project created successfully' AS message;
END //

-- Stored Procedure 2: Retrieve freelancers matching a required AI skill
CREATE PROCEDURE sp_get_freelancers_by_skill(
    IN p_skill_id INT
)
BEGIN
    SELECT
        f.freelancer_id,
        u.full_name,
        u.email,
        f.hourly_rate,
        f.avg_rating,
        s.skill_name,
        s.category,
        fs.proficiency_level
    FROM freelancer_skills fs
    JOIN freelancers f ON fs.freelancer_id = f.freelancer_id
    JOIN users u ON f.user_id = u.user_id
    JOIN ai_skills s ON fs.skill_id = s.skill_id
    WHERE fs.skill_id = p_skill_id
    ORDER BY f.avg_rating DESC, f.hourly_rate ASC;
END //

DELIMITER ;