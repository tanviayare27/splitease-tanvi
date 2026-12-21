# SplitEasy – Group Expense Splitter

## About the Project

SplitEasy is a full-stack group expense management web application that helps users manage shared expenses, track group spending, and calculate individual balances. Users can register, log in, create groups, and manage expenses securely.

## Features

### Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected backend routes.
- User-specific group access.
- Logout functionality.

### Group Management
- Create and view expense groups.
- Add group members.
- Support for 2 to 6 members per group.
- Delete groups.

### Expense Management
- Add, view, edit, and delete expenses.
- Split expenses among selected members.
- Track who paid for each expense.
- Calculate total group spending.
- Automatically calculate individual balances.

### User Interface
- Responsive React interface.
- Dark and light mode.
- Login and registration screens.
- Friendly authentication error messages.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML
- CSS
- Vite

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (JSON Web Token)
- bcrypt

**Tools**
- Visual Studio Code
- Postman
- Git and GitHub

## Project Structure

```text
SplitEasy/
├── src/                  # React frontend
├── server/
│   ├── middleware/       # Authentication middleware
│   ├── models/           # User, Group and Expense schemas
│   ├── routes/           # Authentication and group APIs
│   ├── server.js         # Express server
│   └── .env.example      # Environment variable template
├── .gitignore
└── package.json
```

## How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/tanviayare27/splitease-tanvi.git
cd splitease-tanvi
```

### 2. Start the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder and configure:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Then start the backend:

```bash
node server.js
```

The