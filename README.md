# SplitEasy – Group Expense Splitter

## About the Project
SplitEasy is a group expense management web application that helps users track shared expenses, calculate individual balances, and manage group spending.

## Features
- Add and remove group members.
- Add and manage group expenses.
- Split expenses among selected members.
- Calculate total group spending.
- Automatically calculate individual balances.
- Delete expenses.
- Store data permanently using MongoDB.
- Responsive user interface.
- Dark and light mode.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Tools**
- Visual Studio Code
- Postman
- Git and GitHub

## Project Structure
- `src/` – React frontend
- `server/` – Express backend and MongoDB models
- `server/models/` – Person and Expense schemas

## How to Run the Project

### 1. Start the Backend
Open the server folder in the terminal:

```bash
cd server
npm install
node server.js
```

Configure your MongoDB connection string in `server/.env` before starting.

### 2. Start the Frontend
Open another terminal in the main project folder:

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal in a browser.

## Database
MongoDB stores group members and expenses, allowing saved data to remain available after refreshing the application.

## Developer
Developed as an internship project.