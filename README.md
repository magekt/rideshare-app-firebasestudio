
# Digital Dharma

**Digital Dharma** is an innovative application designed to provide users with AI-driven insights and guidance based on the ancient teachings of the Yoga Sutras. It features a unique (planned) 3D digital persona that engages users in calming activities while processing queries and generating wisdom.

## Core Features

*   **Persona Visualization (Planned)**: A 3D digital persona, reminiscent of 'The Matrix' glyphs, performs calming activities in a serene, abstract environment. This persona embodies mindfulness and tranquility.
*   **AI-Driven Dialogue**: Utilizes Genkit with Gemini AI to process text input, crafting responses aligned with Yoga Sutra teachings. The AI is designed to cross-check its own answers for accuracy and contextual relevance.
*   **Video Generation (Planned)**: Future capability to generate video content of the digital guru speaking and teaching, based on AI-generated text.
*   **Voice Input (Planned)**: Future implementation of high-fidelity voice-to-text for hands-free interaction.
*   **Session Page**: A dedicated page `/session` for users to interact with the AI guru.

## Style Guidelines

*   **Primary Color**: Muted Gold (`#C2B280`) - Evoking wisdom and serenity.
*   **Background Color**: Off-White (`#F5F5DC`) - Providing a calming backdrop.
*   **Accent Color**: Deep Purple (`#702963`) - Highlighting key interactive elements.
*   **Font**: Clean and readable, prioritizing legibility (Currently GeistSans).
*   **Icons**: Subtle, minimalist icons.
*   **Animations**: Gentle, flowing transitions to mimic meditative flow.

## Tech Stack

*   **Frontend**: Next.js (React) with App Router
*   **UI**: ShadCN UI Components, Tailwind CSS
*   **AI**: Genkit (leveraging Gemini AI models)

## Getting Started (Development)

This project is set up to be developed within Firebase Studio or a similar Next.js compatible environment.

1.  **Install Dependencies**:
    ```bash
    npm install
    # or
    yarn install
    ```

2.  **Environment Variables**:
    For AI features (Genkit with Gemini), ensure you have the necessary API keys and configurations for Google Cloud. 
    If running locally, you will need a `.env.local` file with your Google AI/Gemini API key. Example:
    ```
    # Example - actual variables depend on Genkit/Gemini setup
    # Ensure this is configured for Genkit to access Gemini models
    GOOGLE_API_KEY=your_google_api_key_for_gemini
    ```
    Refer to Genkit documentation for specific environment variable names if `GOOGLE_API_KEY` is not the one used by your Genkit Google AI plugin configuration.

3.  **Run the Development Server**:
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    Open [http://localhost:9002](http://localhost:9002) (or your configured port) to see the app.

## Project Structure

*   `src/app/`: Main application routes (App Router). Includes `/` (homepage) and `/session`.
*   `src/components/`: Reusable React components, including ShadCN UI.
*   `src/ai/`: Genkit flows and AI-related logic.
*   `src/lib/`: Utility functions (e.g., Firebase setup if used by Genkit or future features).
*   `public/`: Static assets.

## Development Guidelines

*   Follow Next.js best practices (Server Components, App Router).
*   Utilize TypeScript for type safety.
*   Write clean, readable, and performant code.
*   Use Genkit for all AI integrations.
*   Adhere to the specified style guidelines.
*   Focus on the core interaction on the `/session` page.
