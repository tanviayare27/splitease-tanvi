# SplitEasy – Group Expense Splitter 💚

**Share expenses. Stay friends.**

## About the Project

SplitEasy is a full-stack group expense management web application that helps users manage shared expenses, track group spending, calculate individual balances, and simplify settlements.

Users can register, log in, create groups, add members, and manage shared expenses through a responsive and user-friendly interface.

## Features

### Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected backend routes.
- User-specific group access.
- Logout functionality.

### Group Management
- Create and view expense groups.
- Add 2 to 6 members per group.
- Edit group names and members.
- Delete groups.
- Group ownership validation.

### Expense Management
- Add, view, edit, and delete expenses.
- Equal expense splitting.
- Custom expense splitting.
- Select members participating in an expense.
- Track who paid for each expense.
- Calculate total group spending.
- Automatically calculate individual balances.

### Settlements
- Calculate how much each member owes or is owed.
- Generate simplified settlement payment suggestions.
- Track settlement information.

### Profile Management
- View account details.
- Edit name and email.
- Logout functionality.

### User Interface
- Responsive React interface for desktop, tablet, and mobile.
- Sidebar navigation.
- Dashboard with expense summaries.
- Spending by category visualization.
- User-friendly forms and notifications.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- React Router

**Backend**
- Node.js
- Express.js
- JWT (JSON Web Token)
- bcryptjs

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Visual Studio Code
- Postman
- Git and GitHub

## Project Structure

```text
SplitEasy/
├── src/
│   ├── assets/             # Images and visual assets
│   ├── components/         # Reusable UI components
│   ├── pages/              # Dashboard, Groups, Expenses, etc.
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── server/
│   ├── middleware/         # Authentication middleware
│   ├── models/             # User, Group and Expense schemas
│   ├── routes/             # Authentication and group APIs
│   ├── utils/              # Settlement calculation utilities
│   ├── .env.example        # Environment variable template
│   └── server.js
│
├── .gitignore
├── package.json
└── README.md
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

Create a `.env` file inside the `server` folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

Start the backend:

```bash
node server.js
```

The backend runs on port 5000.

### 3. Start the Frontend

Open another terminal in the main project folder:

```bash
npm install
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login a user |
| GET | `/api/auth/me` | Get logged-in user |
| PUT | `/api/auth/me` | Update user profile |

### Groups and Expenses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/groups` | Get user's groups |
| POST | `/api/groups` | Create a group |
| PUT | `/api/groups/:id` | Update a group |
| DELETE | `/api/groups/:id` | Delete a group |
| GET | `/api/groups/:id/expenses` | Get group expenses |
| POST | `/api/groups/:id/expenses` | Add an expense |
| PUT | `/api/groups/:id/expenses/:expenseId` | Update an expense |
| DELETE | `/api/groups/:id/expenses/:expenseId` | Delete an expense |

Protected endpoints require a valid JWT token.

## Database

MongoDB is used to store user accounts, groups, and expenses. Mongoose schemas define the database structure and relationships.

## Testing

API endpoints were tested using Postman.

Testing includes:
- User registration and login.
- Authentication and protected routes.
- Group creation, editing, and deletion.
- Expense creation, editing, and deletion.
- Equal and custom expense splitting.
- Balance and settlement calculations.

## Developer

**Tanvi Ayare**

Full-stack web application developed using React.js, Node.js, Express.js, and MongoDB.