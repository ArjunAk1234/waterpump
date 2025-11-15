select * from pump_status;
-- Connect to your 'water' database
USE water;

-- Connect to your 'water' database
USE water;

-- Drop the existing table (CAUTION: This will delete ALL data!)
DROP TABLE IF EXISTS pump_status;

-- Create the new, simplified pump_status table with the 'status' column
CREATE TABLE pump_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    received_from VARCHAR(20),       -- Sender's phone number
    full_text_message TEXT,          -- The complete raw SMS text
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP, -- Timestamp when the record was inserted
    status INT DEFAULT 0             -- NEW: Status column, defaults to 0
);