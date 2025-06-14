md
# RideShare App

RideShare App is a modern, responsive ridesharing application built with Next.js, Firebase, and ShadCN UI components. It allows users to sign up as riders or drivers, request rides, manage their trips, and more.

## Core Features

*   **User Authentication**: Secure login and signup for riders and drivers using Firebase Authentication.
*   **Role-Based Access**: Differentiated experiences for riders (requesting rides, viewing history) and drivers (managing online status, accepting requests, viewing earnings).
*   **Ride Management**:
    *   Riders can request rides by specifying origin, destination, and ride type.
    *   Drivers can go online/offline, view incoming ride requests, and accept them.
    *   Real-time (placeholder) updates for ride statuses (pending, accepted, in-progress, completed, cancelled).
*   **Dashboard**: Centralized hub for users to manage their activities.
    *   **Rider Dashboard**: Request rides, view active rides, ride history, manage payment methods.
    *   **Driver Dashboard**: Toggle online status, view incoming requests, manage current ride, view trip history & earnings (earnings display is a placeholder, history is functional), manage payout settings.
*   **Responsive UI**: Built with ShadCN UI and Tailwind CSS for a great experience on all devices.

## Tech Stack

*   **Framework**: Next.js (with App Router)
*   **Authentication**: Firebase Authentication
*   **Database**: Firestore (for user data, ride requests, etc.)
*   **UI Components**: ShadCN UI
*   **Styling**: Tailwind CSS
*   **Form Management**: React Hook Form with Zod for validation
*   **State Management**: React Context / `useState` (can be extended with Zustand or Redux if needed)
*   **Deployment**: Vercel (recommended for Next.js) or any Node.js compatible platform.

## Getting Started (Development)

### Prerequisites

*   Node.js (v18 or later recommended)
*   npm or yarn
*   A Firebase project set up with Authentication (Email/Password) and Firestore enabled.

### Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd next-rideshare-app
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Set up Environment Variables**:
    Create a `.env.local` file in the root of your project and add your Firebase project configuration:
    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
    # Optional, for Firebase Analytics
    # NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_firebase_measurement_id
    ```
    You can find these values in your Firebase project settings:
    Project Settings > General > Your apps > SDK setup and configuration.

4.  **Run the Development Server**:
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The application will be available at `http://localhost:3000` (or your configured port).

### Development Helper: Dummy Admin Mode

For easier UI development and testing, especially when full Firebase backend setup might be pending or for quick checks, the application includes a "Dummy Admin" mode. This mode simulates a logged-in rider or driver without actual Firebase authentication.

*   **Activation**: On the Login page, use the following credentials (defined in `src/lib/dev-constants.ts`):
    *   Rider:
        *   Email: `admin-rider@example.com`
        *   Password: `adminpassword`
    *   Driver:
        *   Email: `admin-driver@example.com`
        *   Password: `adminpassword`
*   **Persistence**: Once logged in as a dummy admin, this state is stored in `localStorage` (using the key `simulatedDummyAdminRole`) and will persist across page navigations and refreshes.
*   **Clearing**: The dummy admin state is automatically cleared when you perform a real Firebase login, sign up, or explicitly log out.
*   **Purpose**: This mode allows developers to interact with the dashboard and its features as either a rider or driver, populate it with sample data, and test UI flows without needing to create actual Firebase users or have a live Firestore connection for these test users.
*   **Note**: This feature is strictly for development and testing. It bypasses all real authentication and should not be present or relied upon in a production environment.

## Project Structure

*   `src/app/`: Main application routes (App Router).
    *   `src/app/page.tsx`: Homepage.
    *   `src/app/(auth)/`: Authentication-related routes (login, signup).
    *   `src/app/(app)/`: Authenticated app routes (dashboard).
    *   `src/app/session/page.tsx`: Currently a placeholder page, not in active use.
*   `src/components/`: Reusable React components.
    *   `src/components/ui/`: ShadCN UI components.
    *   `src/components/dashboard/`: Dashboard-specific cards and components.
*   `src/lib/`: Utility functions, Firebase setup (`firebase.ts`), development constants (`dev-constants.ts`).
*   `src/hooks/`: Custom React hooks (e.g., `useToast.ts`, `use-mobile.tsx`).
*   `src/ai/`: Directory for potential future AI-related features (currently contains placeholder flows).
*   `public/`: Static assets.

## Firestore Data Model (Simplified)

*   **users** (collection)
    *   `{userId}` (document)
        *   `uid`: string (Firebase Auth UID)
        *   `email`: string
        *   `displayName`: string
        *   `role`: "rider" | "driver"
        *   `createdAt`: timestamp
        *   `isOnline?`: boolean (for drivers)
        *   `vehicleDetails?`: string (for drivers)
        *   `paymentMethod?`: string (for riders)
        *   `payoutDetails?`: string (for drivers, e.g., bank info)

*   **rides** (collection)
    *   `{rideId}` (document)
        *   `riderId`: string (UID of the rider)
        *   `riderName`: string
        *   `origin`: string
        *   `destination`: string
        *   `rideType`: "standard" | "xl" | "premium"
        *   `status`: "pending" | "accepted" | "in_progress" | "completed" | "cancelled"
        *   `createdAt`: timestamp
        *   `driverId?`: string (UID of the driver, if accepted)
        *   `driverName?`: string
        *   `price?`: number (estimated or final price)
        *   `updatedAt?`: timestamp

## Development Guidelines

*   Follow Next.js best practices (Server Components where appropriate, App Router).
*   Utilize TypeScript for type safety.
*   Write clean, readable, and performant code.
*   Use ShadCN UI components for consistency.
*   Ensure Firebase interactions are secure (e.g., using Firestore security rules - not covered in this basic setup).
*   Commit frequently with clear messages.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
Please make sure to update tests as appropriate.

## License

[MIT](LICENSE.md) (Assuming MIT, add a LICENSE.md file if needed)

