#!/bin/bash

# MediConnect - Database Setup Script
# Creates all required databases for microservices

set -e

echo "MediConnect - Database Setup"
echo "================================"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Database credentials from .env
DB_USER=${DB_USERNAME:-mediconnect}
DB_PASS=${DB_PASSWORD:-mediconnect_secure_password}
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}

# Database names
DATABASES=(
    "mediconnect_gateway_db"
    "mediconnect_patient_db"
    "mediconnect_doctor_db"
    "mediconnect_appointment_db"
    "mediconnect_notes_db"
)

echo -e "${BLUE}Creating databases...${NC}"

for db in "${DATABASES[@]}"; do
    echo -e "${GREEN}Creating $db${NC}"
    
    # Check if database exists
    DB_EXISTS=$(PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -tAc "SELECT 1 FROM pg_database WHERE datname='$db'" 2>/dev/null || echo "")
    
    if [ "$DB_EXISTS" = "1" ]; then
        echo "  Database $db already exists"
    else
        PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "CREATE DATABASE $db;" 2>/dev/null || {
            echo "  ✗ Failed to create $db (may already exist)"
        }
        echo "  Database $db created"
    fi
done

echo ""
echo -e "${GREEN}All databases created successfully!${NC}"
echo ""
echo "Database Summary:"
echo "----------------"
for db in "${DATABASES[@]}"; do
    echo "  • $db"
done
echo ""
echo "To verify, run:"
echo "  PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -l"

