# Armed Incident Alert System

A real-time incident reporting system that allows users to report armed incidents in their area. When 50+ incidents are reported in the same city within 24 hours, the city is marked as a danger zone on a map, and SMS alerts are sent to all users in that area.

## Features

- User authentication with OTP verification via SMS
- Real-time location tracking
- Incident reporting with 24-hour cooldown per city
- Interactive map showing danger zones
- Real-time danger zone updates via WebSocket
- SMS alerts when danger zones are created
- Automatic cleanup of expired incidents
- **Evacuation Route Optimization**: Calculate safe routes to escape danger zones or reach safe destinations (police stations, hospitals)
- Real-time route recalculation when new danger zones appear
- Turn-by-turn navigation instructions
- Google Maps integration for full navigation

## Tech Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- Socket.io for WebSocket connections
- Twilio for SMS (with mock fallback)
- Session-based authentication
- OpenRouteService API for route calculation
- @turf/turf for geospatial calculations

### Frontend
- React
- React Router for navigation
- Leaflet.js for maps
- Socket.io-client for real-time updates
- Axios for HTTP requests
- React Toastify for notifications

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Twilio account (optional - system works without it in mock mode)
- OpenRouteService API key (free tier available at https://openrouteservice.org/dev/#/signup)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/incident-report
SESSION_SECRET=your-super-secret-key-change-in-production
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number
OPENROUTESERVICE_API_KEY=your-openrouteservice-api-key
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Note**: 
- If you don't have Twilio credentials, the system will work in mock mode (SMS will be logged to console).
- Get a free OpenRouteService API key at https://openrouteservice.org/dev/#/signup (2000 requests/day free tier)

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (copy from `.env.example` if available):
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

4. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Register**: Create an account by providing your mobile number. You'll receive an OTP via SMS (or see it in console if Twilio is not configured).

2. **Login**: Use your username and password to log in.

3. **Report Incident**: Click the "Report Incident" button to report an armed incident at your current location. You can only report once per city every 24 hours.

4. **View Danger Zones**: Active danger zones (50+ incidents in 24 hours) are displayed on the map as red circles.

5. **Real-time Updates**: Danger zones are updated in real-time via WebSocket when new incidents are reported.

6. **Evacuation Routes**: When you're near a danger zone, a "Show Safe Routes" button appears. Click it to:
   - Calculate 3 alternative routes (safest, moderate, fastest)
   - View routes to safe destinations (police stations, hospitals, safe areas)
   - Select a route and follow it with turn-by-turn instructions
   - Routes automatically recalculate if new danger zones appear
   - Open route in Google Maps for full navigation

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Request OTP for registration
- `POST /api/auth/register` - Register new user with OTP
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user info

### Location
- `POST /api/location/update` - Update user's current location

### Incidents
- `POST /api/incidents/report` - Report an incident
- `GET /api/incidents/danger-zones` - Get all active danger zones

### Evacuation
- `POST /api/evacuation/calculate` - Calculate evacuation routes
- `POST /api/evacuation/check-danger` - Check if user is in danger zone

## WebSocket Events

### Server to Client
- `dangerZoneUpdate` - Emitted when a danger zone is created or updated
- `dangerZoneRemoved` - Emitted when a danger zone is deactivated

## Database Schema

### Users
- username, password, mobileNumber
- lastKnownCity, lastKnownLatitude, lastKnownLongitude
- lastReportTime, lastReportCity

### Incidents
- userId, latitude, longitude, city
- reportedAt, expiresAt (3 days)

### DangerZones
- city, incidentCount, coordinates
- isActive, lastUpdated

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB models (User, Incident, DangerZone)
│   │   ├── controllers/     # Route controllers
│   │   ├── routes/          # Express routes
│   │   ├── middleware/      # Auth middleware
│   │   ├── utils/           # Utilities (OTP, geocoding, SMS)
│   │   ├── config/          # Database configuration
│   │   └── server.js        # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/        # API and Socket services
│   │   ├── context/         # React context (Auth)
│   │   └── App.js
│   └── package.json
└── README.md
```

## Notes

- The system uses Nominatim (OpenStreetMap) for reverse geocoding - no API key required
- If Twilio is not configured, SMS functionality will work in mock mode (logs to console)
- OpenRouteService free tier: 2000 requests/day (sufficient for hackathon/demo)
- Sessions expire after 7 days of inactivity
- Incidents expire after 3 days
- Danger zones are recalculated every hour via cron job
- Make sure MongoDB is running before starting the backend server
- Evacuation routes are calculated based on safety (avoiding danger zones) and efficiency

## Security Considerations

- Passwords are hashed using bcrypt
- Sessions use httpOnly cookies
- Input validation on all endpoints
- Rate limiting recommended for production

## License

MIT License - Free to use for hackathon and educational purposes.
