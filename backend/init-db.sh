#!/bin/bash
# Database initialization script for Campus TC Approval System
# Run this script to set up MySQL database with schema and sample data

set -e

# Configuration
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-3306}
DB_USER=${DB_USER:-root}
DB_PASSWORD=${DB_PASSWORD:-password}
DB_NAME="campus_tc"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================================${NC}"
echo -e "${BLUE}Campus TC System - Database Initialization${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""
echo "Configuration:"
echo "  Host: $DB_HOST"
echo "  Port: $DB_PORT"
echo "  User: $DB_USER"
echo "  Database: $DB_NAME"
echo ""

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SCHEMA_FILE="$SCRIPT_DIR/database/schema.sql"
SEED_FILE="$SCRIPT_DIR/database/seed-data.sql"

# Check if SQL files exist
if [ ! -f "$SCHEMA_FILE" ]; then
    echo -e "${RED}Error: Schema file not found at $SCHEMA_FILE${NC}"
    exit 1
fi

if [ ! -f "$SEED_FILE" ]; then
    echo -e "${RED}Error: Seed file not found at $SEED_FILE${NC}"
    exit 1
fi

# Function to execute MySQL command
execute_sql() {
    local file=$1
    local description=$2
    
    echo -e "${BLUE}Running: $description${NC}"
    
    if mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" < "$file" 2>/dev/null; then
        echo -e "${GREEN}✓ $description completed${NC}"
        return 0
    else
        echo -e "${RED}✗ Error during $description${NC}"
        return 1
    fi
}

# Create database and schema
echo ""
echo -e "${BLUE}Step 1: Creating database and schema...${NC}"
execute_sql "$SCHEMA_FILE" "Schema creation"

# Seed database with sample data
echo ""
echo -e "${BLUE}Step 2: Seeding database with sample data...${NC}"
execute_sql "$SEED_FILE" "Data seeding"

# Verify tables were created
echo ""
echo -e "${BLUE}Step 3: Verifying database setup...${NC}"

TABLES_COUNT=$(mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$DB_NAME';" 2>/dev/null | tail -1)

if [ "$TABLES_COUNT" -ge 8 ]; then
    echo -e "${GREEN}✓ Database verification successful${NC}"
    echo -e "${GREEN}  Created $TABLES_COUNT tables${NC}"
else
    echo -e "${RED}✗ Database verification failed${NC}"
    exit 1
fi

# Display sample users
echo ""
echo -e "${BLUE}Step 4: Sample Users${NC}"
echo "Students:"
echo "  alex@univ.edu / password (Computer Science, 4th Year)"
echo "  maria@univ.edu / password (Electrical Eng., 3rd Year)"
echo "  john@univ.edu / password (Mechanical Eng., 4th Year)"
echo "  sam@univ.edu / password (Computer Science, 2nd Year)"
echo ""
echo "Faculty:"
echo "  alan.t@univ.edu / password (Head of CS Dept)"
echo "  sarah.w@univ.edu / password (Class Advisor)"
echo "  principal@univ.edu / password (Principal)"
echo "  library@univ.edu / password (Librarian)"
echo ""

echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}Database initialization completed successfully!${NC}"
echo -e "${GREEN}================================================${NC}"
