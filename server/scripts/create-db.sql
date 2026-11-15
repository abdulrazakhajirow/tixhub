-- Creates the TixHub database user and database (safe to run more than once).
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'tixhub') THEN
    CREATE ROLE tixhub LOGIN PASSWORD 'tixhub123' CREATEDB;
  ELSE
    ALTER ROLE tixhub WITH LOGIN PASSWORD 'tixhub123' CREATEDB;
  END IF;
END
$$;
SELECT 'CREATE DATABASE tixhub OWNER tixhub'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'tixhub')\gexec
