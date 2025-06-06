# RideShare App (NextJS Firebase Studio Starter)

This is a NextJS starter project in Firebase Studio, configured for a simplified ride-sharing application.

## Getting Started

1.  **Firebase Setup**:
    *   Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/).
    *   Enable Firestore, Firebase Authentication (e.g., Email/Password).
    *   Optionally, set up Firebase Hosting and Cloud Functions as needed.
    *   Get your Firebase project configuration (apiKey, authDomain, etc.).
    *   Create a `.env.local` file in the root of your project (or update `.env` if it's already gitignored) and add your Firebase configuration:
        ```
        NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
        NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
        NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
        NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
        NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
        NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
        NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
        ```
    *   Update `src/lib/firebase.ts` with this configuration if you prefer not to use environment variables directly for public config or to initialize Firebase Admin SDK for backend functions later.

2.  **Google Maps API Setup**:
    *   Enable the Google Maps JavaScript API, Places API, Directions API, and Geocoding API in the Google Cloud Console.
    *   Get an API key.
    *   Add your Google Maps API key to your environment variables (e.g., in `.env.local`):
        ```
        NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
        ```

3.  **Install Dependencies**:
    ```bash
    npm install
    # or
    yarn install
    ```

4.  **Run the Development Server**:
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    Open [http://localhost:9002](http://localhost:9002) (or your configured port) to see the app.

## Core Features (Planned)

*   User Authentication (Rider/Driver)
*   Ride Request & Management
*   Basic Driver Availability
*   Real-time Updates (Location, Ride Status)
*   Google Maps Integration

## Tech Stack

*   Frontend: Next.js (React)
*   UI: ShadCN UI, Tailwind CSS
*   Backend: Firebase (Firestore, Authentication, Functions, Hosting)
*   Maps: Google Maps JavaScript API
