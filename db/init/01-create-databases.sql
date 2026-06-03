-- Creates one database per microservice (database-per-service pattern).
-- Runs automatically on first container startup via docker-entrypoint-initdb.d.
CREATE DATABASE userdb;
CREATE DATABASE extinguisherdb;
CREATE DATABASE inspectiondb;
CREATE DATABASE notificationdb;
