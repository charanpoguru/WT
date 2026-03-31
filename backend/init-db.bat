#!/bin/bash
# Windows batch file for database initialization
# Run this script to set up MySQL database with schema and sample data

@echo off
setlocal enabledelayedexpansion

REM Configuration
set DB_HOST=localhost
set DB_PORT=3306
set DB_USER=root
set DB_PASSWORD=password
set DB_NAME=campus_tc

echo.
echo ================================================
echo Campus TC System - Database Initialization
echo ================================================
echo.
echo Configuration:
echo   Host: %DB_HOST%
echo   Port: %DB_PORT%
echo   User: %DB_USER%
echo   Database: %DB_NAME%
echo.

REM Get the directory where this script is located
for %%I in ("%~dp0.") do set SCRIPT_DIR=%%~fI
set SCHEMA_FILE=%SCRIPT_DIR%\database\schema.sql
set SEED_FILE=%SCRIPT_DIR%\database\seed-data.sql

REM Check if SQL files exist
if not exist "%SCHEMA_FILE%" (
    echo Error: Schema file not found at %SCHEMA_FILE%
    exit /b 1
)

if not exist "%SEED_FILE%" (
    echo Error: Seed file not found at %SEED_FILE%
    exit /b 1
)

echo Step 1: Creating database and schema...
mysql -h %DB_HOST% -P %DB_PORT% -u %DB_USER% -p%DB_PASSWORD% < "%SCHEMA_FILE%"
if !errorlevel! neq 0 (
    echo Error during schema creation
    exit /b 1
)
echo Done: Schema created

echo.
echo Step 2: Seeding database with sample data...
mysql -h %DB_HOST% -P %DB_PORT% -u %DB_USER% -p%DB_PASSWORD% %DB_NAME% < "%SEED_FILE%"
if !errorlevel! neq 0 (
    echo Error during data seeding
    exit /b 1
)
echo Done: Data seeded

echo.
echo ================================================
echo Database initialization completed successfully!
echo ================================================
echo.
echo Sample Users:
echo.
echo Students:
echo   alex@univ.edu / password
echo   maria@univ.edu / password
echo   john@univ.edu / password
echo   sam@univ.edu / password
echo.
echo Faculty:
echo   alan.t@univ.edu / password
echo   sarah.w@univ.edu / password
echo   principal@univ.edu / password
echo   library@univ.edu / password
echo.
pause
