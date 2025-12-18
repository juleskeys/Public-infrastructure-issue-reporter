-- Seed data for testing
-- Note: Use the init.js script to create users with properly hashed passwords
-- Run: node database/init.js

USE infrastructure_issues;

-- Insert sample issues
INSERT INTO issues (user_id, title, description, location, latitude, longitude, status, assigned_to) VALUES
(3, 'Pothole on Main Street', 'Large pothole causing traffic issues', 'Main Street, Downtown', 40.7128, -74.0060, 'pending', NULL),
(3, 'Broken Street Light', 'Street light not working at night', 'Oak Avenue, Park District', 40.7589, -73.9851, 'in_progress', 2),
(3, 'Damaged Sidewalk', 'Cracked sidewalk near school entrance', 'School Road, Education District', 40.7505, -73.9934, 'resolved', 2);

