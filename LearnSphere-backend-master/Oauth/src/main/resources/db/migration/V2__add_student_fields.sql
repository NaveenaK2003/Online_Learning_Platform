-- Add new fields for student details
ALTER TABLE user ADD COLUMN phone_number VARCHAR(20);
ALTER TABLE user ADD COLUMN address TEXT;
ALTER TABLE user ADD COLUMN about TEXT;
ALTER TABLE user ADD COLUMN portfolio_website_url VARCHAR(500); 