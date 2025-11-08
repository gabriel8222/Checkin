-- Script para criar bancos de dados para os microserviços
-- Execute este script como usuário postgres

-- Criar usuários e bancos para cada microserviço
CREATE USER auth_user WITH PASSWORD 'auth_password';
CREATE DATABASE auth_db OWNER auth_user;

CREATE USER booking_user WITH PASSWORD 'booking_password';
CREATE DATABASE booking_db OWNER booking_user;

CREATE USER guest_user WITH PASSWORD 'guest_password';
CREATE DATABASE guest_db OWNER guest_user;

CREATE USER payment_user WITH PASSWORD 'payment_password';
CREATE DATABASE payment_db OWNER payment_user;

CREATE USER notification_user WITH PASSWORD 'notification_password';
CREATE DATABASE notification_db OWNER notification_user;

CREATE USER hotel_management_user WITH PASSWORD 'hotel_management_password';
CREATE DATABASE hotel_management_db OWNER hotel_management_user;

CREATE USER communication_user WITH PASSWORD 'communication_password';
CREATE DATABASE communication_db OWNER communication_user;

CREATE USER consumption_user WITH PASSWORD 'consumption_password';
CREATE DATABASE consumption_db OWNER consumption_user;

-- Conceder privilégios
GRANT ALL PRIVILEGES ON DATABASE auth_db TO auth_user;
GRANT ALL PRIVILEGES ON DATABASE booking_db TO booking_user;
GRANT ALL PRIVILEGES ON DATABASE guest_db TO guest_user;
GRANT ALL PRIVILEGES ON DATABASE payment_db TO payment_user;
GRANT ALL PRIVILEGES ON DATABASE notification_db TO notification_user;
GRANT ALL PRIVILEGES ON DATABASE hotel_management_db TO hotel_management_user;
GRANT ALL PRIVILEGES ON DATABASE communication_db TO communication_user;
GRANT ALL PRIVILEGES ON DATABASE consumption_db TO consumption_user;

-- Verificar se os bancos foram criados
\list


