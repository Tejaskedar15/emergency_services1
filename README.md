# Emergency Response System - Backend API

A complete Flask-based backend API for an Emergency Response System with phone-based authentication, ambulance management, and admin dashboard.

## Features

- **User Authentication**: Phone number-based OTP verification
- **User Management**: Profile updates with location tracking
- **Emergency Requests**: Create and track emergency requests
- **Ambulance Panel**: Register, login, toggle active/inactive status, manage requests
- **Admin Dashboard**: View all users, ambulances, requests, and assign ambulances to requests
- **Role-Based Access Control**: JWT-based authentication with user, ambulance, and admin roles
- **Distance Calculation**: Haversine formula for finding nearest ambulance

## Project Structure

```
emergency_backend/
│
├── app.py                 # Main Flask application
├── config.py              # Configuration settings
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
├── README.md             # This file
│
├── models/               # Database models
│   ├── __init__.py
│   ├── user_model.py
│   ├── ambulance_model.py
│   ├── request_model.py
│   └── otp_model.py
│
├── routes/               # API routes
│   ├── __init__.py
│   ├── user_routes.py
│   ├── ambulance_routes.py
│   └── admin_routes.py
│
└── utils/                # Utility functions
    ├── __init__.py
    ├── auth.py           # Authentication utilities
    ├── otp.py            # OTP generation
    └── distance.py       # Distance calculation (Haversine)
```

## Prerequisites

- Python 3.8+
- MongoDB (running locally or remote)
- pip

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd emergency_backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Linux/Mac:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
   
   **Note:** If you encounter permission errors, try:
   ```bash
   pip install --user -r requirements.txt
   ```

4. **Set up environment variables (optional):**
   ```bash
   # On Windows:
   copy .env.example .env
   # On Linux/Mac:
   cp .env.example .env
   ```
   Edit `.env` and update the values if needed. The default MongoDB URI is already configured.

5. **Test database connection:**
   ```bash
   python test_connection.py
   ```
   This will verify your MongoDB Atlas connection is working.

6. **Run the application:**
   ```bash
   python app.py
   ```

   The API will be available at `http://localhost:5000`

7. **Verify connection:**
   Visit `http://localhost:5000/` in your browser or use curl:
   ```bash
   curl http://localhost:5000/
   ```
   You should see a response with database connection status.

## API Endpoints

### User Endpoints

#### 1. Send OTP
```
POST /user/send-otp
Body: { "phone": "1234567890" }
Response: { "message": "OTP sent successfully", "otp": "123456" }
```

#### 2. Verify OTP
```
POST /user/verify-otp
Body: { "phone": "1234567890", "otp": "123456" }
Response: { "message": "OTP verified successfully", "token": "jwt_token", "user_id": "..." }
```

#### 3. Update Profile
```
POST /user/update-profile
Headers: { "Authorization": "Bearer <token>" }
Body: {
  "name": "John Doe",
  "date_of_birth": "1990-01-01",
  "age": 33,
  "email": "john@example.com",
  "emergency_contact": "9876543210",
  "blood_group": "O+",
  "lat": 28.6139,
  "lng": 77.2090
}
```

#### 4. Request Emergency
```
POST /user/request-emergency
Headers: { "Authorization": "Bearer <token>" }
Body: { "lat": 28.6139, "lng": 77.2090 }
Response: { "message": "Emergency request created successfully", "request_id": "..." }
```

### Ambulance Endpoints

#### 1. Register
```
POST /ambulance/register
Body: {
  "driver_name": "John Driver",
  "phone": "1234567890",
  "vehicle_number": "ABC123",
  "password": "password123"
}
```

#### 2. Login
```
POST /ambulance/login
Body: { "phone": "1234567890", "password": "password123" }
Response: { "message": "Login successful", "token": "jwt_token", "ambulance_id": "...", "status": "inactive" }
```

#### 3. Toggle Status
```
PUT /ambulance/status
Headers: { "Authorization": "Bearer <token>" }
Body: { "status": "active" }  // or "inactive"
```

#### 4. Update Location
```
POST /ambulance/update-location
Headers: { "Authorization": "Bearer <token>" }
Body: { "lat": 28.6139, "lng": 77.2090 }
```

#### 5. Get My Requests
```
GET /ambulance/my-requests
Headers: { "Authorization": "Bearer <token>" }
Response: { "requests": [...], "count": 5 }
```

#### 6. Complete Request
```
PUT /ambulance/complete-request/<request_id>
Headers: { "Authorization": "Bearer <token>" }
```

### Admin Endpoints

#### 1. Login
```
POST /admin/login
Body: { "username": "admin", "password": "admin123" }
Response: { "message": "Login successful", "token": "jwt_token" }
```

#### 2. Get All Users
```
GET /admin/all-users
Headers: { "Authorization": "Bearer <token>" }
```

#### 3. Get All Ambulances
```
GET /admin/all-ambulances
Headers: { "Authorization": "Bearer <token>" }
```

#### 4. Get All Requests
```
GET /admin/all-requests
Headers: { "Authorization": "Bearer <token>" }
```

#### 5. Assign Ambulance to Request
```
PUT /admin/assign/<request_id>
Headers: { "Authorization": "Bearer <token>" }
Response: {
  "message": "Ambulance assigned successfully",
  "request": {...},
  "assigned_ambulance": {...}
}
```

## Database Collections

### users
```json
{
  "_id": ObjectId,
  "phone": "1234567890",
  "name": "John Doe",
  "date_of_birth": "1990-01-01",
  "age": 33,
  "email": "john@example.com",
  "emergency_contact": "9876543210",
  "blood_group": "O+",
  "location": { "lat": 28.6139, "lng": 77.2090 },
  "created_at": ISODate
}
```

### ambulances
```json
{
  "_id": ObjectId,
  "driver_name": "John Driver",
  "phone": "1234567890",
  "vehicle_number": "ABC123",
  "password": "hashed_password",
  "status": "active",
  "current_location": { "lat": 28.6139, "lng": 77.2090 },
  "created_at": ISODate
}
```

### requests
```json
{
  "_id": ObjectId,
  "user_id": ObjectId,
  "location": { "lat": 28.6139, "lng": 77.2090 },
  "status": "pending",
  "assigned_ambulance_id": ObjectId,
  "created_at": ISODate
}
```

### otps
```json
{
  "_id": ObjectId,
  "phone": "1234567890",
  "otp": "123456",
  "created_at": ISODate,
  "expires_at": ISODate,
  "verified": false
}
```

## Security Notes

- **JWT Tokens**: Tokens expire after 24 hours
- **OTP Expiry**: OTPs expire after 5 minutes
- **Password Hashing**: Ambulance passwords are hashed using bcrypt
- **Role-Based Access**: Routes are protected by role-based decorators
- **CORS**: Enabled for all origins (configure in production)

## Production Considerations

1. **Environment Variables**: Never commit `.env` file. Use secure environment variable management.
2. **JWT Secret**: Use a strong, random secret key in production.
3. **MongoDB**: Use MongoDB Atlas or a secure MongoDB instance.
4. **SMS Integration**: Integrate with Twilio, AWS SNS, or similar for OTP delivery.
5. **HTTPS**: Always use HTTPS in production.
6. **Rate Limiting**: Implement rate limiting for OTP endpoints.
7. **Logging**: Add proper logging and monitoring.
8. **Error Handling**: Enhance error messages for production.

## Testing

You can test the API using tools like:
- Postman
- cURL
- HTTPie
- Any REST client

## License

This project is provided as-is for educational purposes.
