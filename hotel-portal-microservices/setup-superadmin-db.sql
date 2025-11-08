-- Criar banco de dados para superadmin-service
CREATE DATABASE superadmin_db;

-- Criar usuário para superadmin-service
CREATE USER superadmin_user WITH PASSWORD 'superadmin_password';

-- Conceder permissões
GRANT ALL PRIVILEGES ON DATABASE superadmin_db TO superadmin_user;
GRANT ALL ON SCHEMA public TO superadmin_user;


