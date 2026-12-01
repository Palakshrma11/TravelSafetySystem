# TravelSafe – Travel Safety Risk Prediction System

A web-based travel safety platform that helps users assess destination risks before travelling. TravelSafe combines weather information, health alerts, government advisories, political risks, and natural disaster information to provide an overall destination safety assessment.

## Project Overview

TravelSafe is developed to help travellers make informed decisions by providing safety information about their selected destinations.

The platform provides:
- Destination-based safety assessments.
- Weighted rule-based risk prediction.
- Weather information and alerts.
- Health and disease alerts.
- Government travel advisories.
- Political risk information.
- Natural disaster risk information.
- Travel planning and safety checklists.
- Notifications and email alerts.
- Emergency contact management.
- Safety report submission.
- Risk history and PDF reports.
- Admin dashboard and management tools.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Nodemailer
- Node-Cron

### External Services
- OpenWeather API
- MongoDB Atlas
- Gmail SMTP

## Main Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication.
- Role-based access control.

### 2. Destination Safety Assessment
- Search destinations by city and country.
- View weather conditions.
- View health and disease alerts.
- View government advisories.
- View political and disaster risks.
- Calculate an overall destination risk score.

### 3. Risk Prediction
TravelSafe uses a weighted rule-based risk assessment system.

Risk categories include:

| Category | Weight |
|---|---:|
| Health Risk | 20% |
| Government Advisory | 25% |
| Political Risk | 20% |
| Natural Disaster Risk | 15% |
| Weather Risk | 20% |

Risk levels:
- Low
- Moderate
- High
- Insufficient Data

### 4. Travel Management
- Save travel plans.
- Update and delete travel plans.
- Generate destination safety checklists.
- Track checklist completion.

### 5. Notifications and Alerts
- In-app notifications.
- Email alerts.
- Alert preference settings.
- Pre-travel reminders.
- Automatic risk monitoring.

### 6. Risk History and Reports
- View previous destination assessments.
- Track risk score changes.
- Visualize risk trends.
- Download PDF risk reports.

### 7. Emergency and Safety Features
- Manage emergency contacts.
- Set a primary emergency contact.
- Submit safety reports.
- Track safety report status.

### 8. Admin Dashboard
- View platform statistics.
- Manage users.
- Manage health alerts.
- Manage government advisories.
- Manage political risks.
- Manage disaster risks.
- Review user safety reports.
- Monitor destination risk assessments.

## Project Structure

```text
TravelSafetySystem/
│
├── .gitignore
├── .env.example
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── api/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── server/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── services/
    ├── utils/
    ├── .env
    ├── server.js
    └── package.json
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account
- OpenWeather API key

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

```bash
cd TravelSafetySystem
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder.

Add the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENWEATHER_API_KEY=your_openweather_api_key
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Replace the placeholder values with your own credentials.

### 3. Start Backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

### 5. Start Frontend

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects private routes.
- Admin routes use role-based authorization.
- Environment variables store sensitive credentials.
- `.env` files should never be uploaded to GitHub.
- `.env.example` provides a configuration template.

## Risk Assessment Disclaimer

TravelSafe provides informational risk assessments using available data and a weighted rule-based approach. It is not a substitute for official government travel advisories, emergency services, or professional safety guidance.

User-submitted safety reports should be treated as unverified until reviewed by an administrator.

## Future Enhancements

- Integration with additional official travel advisory sources.
- More real-time disaster and health data.
- Advanced predictive analytics.
- Mobile application.
- Improved notification delivery.
- Enhanced destination risk visualization.

## Project Information

**Project Name:** Travel Safety Risk Prediction System  
**Project:** Unified Mentor  
**Developer:** Palak Sharma

---

© 2026 TravelSafe. All Rights Reserved.

## Project Screenshots

### Home Page
![TravelSafe Home](screenshot/home.png.jpeg)

### Login Page
![Login](screenshots/login.jpeg)

### Destination Safety Assessment
![Destination Assessment](screenshot/destination.jpeg)

### Overall Risk Assessment
![Overall Risk](screenshots/overall riskAssessment.jpeg)

### Travel Safety Checklist
![Travel Checklist](screenshots/travel)

###  Registration Page
![Register](screenshots/register.jpeg)

### Emergency Contacts
![Emergency Contacts](screenshots/emergency%20contact.jpeg)

### Risk History
![Risk History](screenshots/riskHistory.jpeg)

### My Travel Plans
![Travel Plans](screenshots/travelPlan.jpeg)

### Notifications
![Notifications](screenshots/notifications.jpeg)

### Travel Safety Checklist
![Travel Checklist](screenshots/travelChecklist.jpeg)

###  Admin Dashboard
![Admin Dashboard](screenshots/adminDashboard.jpeg)

###  Admin Safety Reports
![Safety Reports](screenshots/adminSafety.png)
