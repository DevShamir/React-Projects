-- Run this in phpMyAdmin SQL tab

CREATE DATABASE IF NOT EXISTS lab_db;
USE lab_db;

DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) DEFAULT NULL,
    password VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, phone) VALUES
('John Doe', 'john@example.com', '+1 555-0101'),
('Jane Smith', 'jane@example.com', '+1 555-0102'),
('Bob Johnson', 'bob@example.com', '+1 555-0103'),
('Alice Williams', 'alice@example.com', '+1 555-0104'),
('Charlie Brown', 'charlie@example.com', '+1 555-0105'),
('Diana Prince', 'diana@example.com', '+1 555-0106'),
('Eve Davis', 'eve@example.com', '+1 555-0107'),
('Frank Miller', 'frank@example.com', '+1 555-0108');