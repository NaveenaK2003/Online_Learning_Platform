-- Drop and recreate contact_messages table with proper column names
-- Using lowercase column names as MySQL is case-sensitive and this is more standard
DROP TABLE IF EXISTS contact_messages;

CREATE TABLE contact_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    firstname VARCHAR(255) DEFAULT NULL,
    lastname VARCHAR(255) DEFAULT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert a test record to verify the table structure
INSERT INTO contact_messages (firstname, lastname, email, subject, message) 
VALUES ('Test', 'User', 'test@example.com', 'Test Subject', 'Test Message');
