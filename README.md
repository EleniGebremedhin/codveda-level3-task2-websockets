# Connectly – Real-Time Chat Application

## Project Overview

Connectly is a full-stack real-time messaging application that allows users to register, log in, view contacts, and exchange private messages.

This project was developed as part of the Codveda Technologies Full-Stack Development Internship – Level 3, Task 2: WebSockets for Real-Time Communication.

## Features

- User registration and login
- JWT-based authentication
- Private messaging
- Real-time communication using Socket.IO
- Online/offline user status
- Message notifications
- Conversation history stored in MongoDB

## Technologies Used

**Frontend:** React.js, Vite, Axios  
**Backend:** Node.js, Express.js  
**Database:** MongoDB, Mongoose  
**Real-Time Communication:** Socket.IO  
**Authentication:** JSON Web Tokens (JWT)  
**Deployment:** Render

## Project Structure

- `client/` – Frontend application
- `server/` – Backend application

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/EleniGebremedhin/codveda-level3-task2-websockets.git
cd codveda-level3-task2-websockets
```

### 2. Install dependencies

Install the frontend and backend dependencies:

```bash
cd client
npm install
```

```bash
cd ../server
npm install
```

### 3. Configure environment variables

Create the required `.env` file in the server directory and configure the MongoDB connection string and JWT secret.

Do not upload private credentials.

### 4. Run the application

Start the backend and frontend in separate terminals using their respective development scripts.

## Links

- **Live Demo:** https://connectly-frontend-gji2.onrender.com
- **GitHub Repository:** https://github.com/EleniGebremedhin/codveda-level3-task2-websockets

## Internship

**Organization:** Codveda Technologies  
**Level:** Level 3  
**Task:** Task 2 – WebSockets for Real-Time Communication
