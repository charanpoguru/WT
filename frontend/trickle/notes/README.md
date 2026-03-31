# Campus TC Approval System

A modern web application for managing university Transfer Certificate (TC) requests.

## Features

1.  **Global Dark Mode**: Seamless toggle between light and dark themes, persisted in local storage.
2.  **Modern UI/UX**: Glassmorphism, smooth transitions, and responsive layouts.
3.  **Role-Based Dashboards**:
    - **Student**: Manage profile, upload documents, request TCs, track history.
    - **Faculty**: Dashboard stats, manage requests, view student directory, verify documents.

## Pages

1.  **Landing Page (`index.html`)**: Overview of the system, features, and entry points.
2.  **Login Portal (`login.html`)**: Redesigned unified login for Students and Faculty with a simple, professional centered-card UI and Google Auth support.
3.  **Student Dashboard (`student-dashboard.html`)**: 
    - **Modern Dashboard UI**: Simplified "Pending/Approved" status.
    - **Document Center**: Upload, view, and manage required certificates with modal previews.
    - **Request System**: Send specific requests to individual faculty members.
    - **Request History**: Track all sent requests.
4.  **Faculty Dashboard (`faculty-dashboard.html`)**: 
    - **Dashboard**: Statistical overview.
    - **Inbox**: View and act on pending requests.
    - **Student Directory**: Browse registered students.
    - **Verified Docs**: Review all verified documents.

## Data Management
- Uses `localStorage` via `utils/dataManager.js` to simulate a backend database.
- Data persists across page reloads in the same browser session.