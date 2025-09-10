# Procurement Tracker

A React/Firebase/Tailwind CSS application for searching and extracting procurement data from SAM.gov and DC Contracts, built with SB Admin inspired design.

## Features

- **Multi-Source Search**: Search solicitations from both SAM.gov and DC Contracts
- **Advanced Filtering**: Filter by keywords, agency, NAICS codes, dates, and more
- **Real-time Dashboard**: View statistics and recent IT solicitations
- **Responsive Design**: SB Admin inspired UI with Tailwind CSS
- **Firebase Integration**: Ready for data storage and user management

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Firestore, Auth, Analytics)
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project (for backend services)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd procurement-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your Firebase and API keys in `.env`:
```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FIREBASE_MEASUREMENT_ID=your_measurement_id

# API Configuration
REACT_APP_SAM_GOV_API_KEY=your_sam_gov_api_key
```

5. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

## API Keys Setup

### SAM.gov API Key

1. Visit [SAM.gov API](https://open.gsa.gov/api/opportunities-api/)
2. Register for an API key
3. Add the key to your `.env` file as `REACT_APP_SAM_GOV_API_KEY`

### Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore Database
3. Enable Authentication (optional)
4. Enable Analytics (optional)
5. Copy your Firebase config and add to `.env`

## Project Structure

```
src/
├── components/
│   ├── dashboard/
│   │   ├── Dashboard.tsx
│   │   └── StatsCard.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Layout.tsx
│   │   └── Sidebar.tsx
│   └── search/
│       ├── SearchForm.tsx
│       └── SearchResults.tsx
├── firebase/
│   └── config.ts
├── pages/
│   └── SearchPage.tsx
├── services/
│   ├── dcContractsService.ts
│   ├── procurementService.ts
│   └── samGovService.ts
├── types/
│   └── index.ts
├── App.tsx
├── index.css
└── index.tsx
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App (one-way operation)

## Features Overview

### Dashboard
- Real-time statistics on solicitations
- Recent IT procurement opportunities
- Quick access to key metrics

### Search Interface
- Advanced search with multiple filters
- Preset searches for common IT categories
- Results pagination and sorting

### Data Sources
- **SAM.gov**: Federal procurement opportunities
- **DC Contracts**: Washington DC government contracts

### Filtering Options
- Keywords and full-text search
- Agency and office filtering
- NAICS code filtering
- Date range filtering
- Set-aside type filtering
- Active/inactive status

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
