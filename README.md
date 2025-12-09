# Plivo IVR Demo

This is a demo IVR system built with Node.js, Express, and the Plivo Voice API.

## Features

- **Outbound Call**: Initiate a call to a target number via a web UI.
- **Multi-level IVR**:
    - **Level 1**: Language selection (English/Spanish).
    - **Level 2**: Action selection (Play Audio/Forward Call).
- **Call Forwarding**: Connects to a live associate (or placeholder number).

## Prerequisites

- Node.js (v14 or higher)
- A Plivo account (Auth ID and Auth Token)
- A Plivo phone number (Caller ID)
- ngrok (to expose your local server to Plivo)

## Setup

1.  **Clone the repository** (if applicable) or navigate to the project directory.

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    - Copy `.env.example` to `.env`:
        ```bash
        cp .env.example .env
        ```
    - Edit `.env` and fill in your Plivo credentials and phone numbers:
        ```env
        PLIVO_AUTH_ID=your_auth_id
        PLIVO_AUTH_TOKEN=your_auth_token
        SOURCE_PHONE_NUMBER=+15551234567  <-- Your Plivo Number
        FORWARDING_NUMBER=+15559876543    <-- Number to forward calls to
        PORT=3000
        ```

## Running the Application

1.  **Start ngrok**:
    Plivo needs to access your local server to fetch XML instructions. Start ngrok on port 3000:
    ```bash
    ngrok http 3000
    ```
    Copy the HTTPS URL provided by ngrok (e.g., `https://1234abcd.ngrok-free.app`).

2.  **Update `.env`**:
    Paste the ngrok URL into the `APP_URL` field in your `.env` file:
    ```env
    APP_URL=https://1234abcd.ngrok-free.app
    ```

3.  **Start the Server**:
    ```bash
    npm start
    ```
    Or for development with auto-restart:
    ```bash
    npm run dev
    ```

## Deployment (Vercel)

1.  **Install Vercel CLI**:
    ```bash
    npm i -g vercel
    ```

2.  **Deploy**:
    Run the following command in the project root:
    ```bash
    vercel
    ```
    Follow the prompts to deploy.

3.  **Configure Environment Variables**:
    - Go to your Vercel Dashboard -> Project Settings -> Environment Variables.
    - Add `PLIVO_AUTH_ID`, `PLIVO_AUTH_TOKEN`, `SOURCE_PHONE_NUMBER`, and `FORWARDING_NUMBER`.
    - **Important**: Set `APP_URL` to your Vercel deployment URL (e.g., `https://your-project.vercel.app`).

4.  **Redeploy**:
    If you added variables after deployment, you may need to redeploy:
    ```bash
    vercel --prod
    ```

## Production URL

Your stable production URL is typically:
`https://plivo-ivr-demo.vercel.app`
(or `https://plivo-ivr-demo-goutham-kancherlas-projects.vercel.app`)

**Note:** The application is configured to dynamically detect its own URL. This means:
1.  You do **not** need to update the `APP_URL` environment variable for every new deployment.
2.  Feature branches and preview URLs will work automatically.
3.  The stable production link will always point to the latest `vercel --prod` deployment.

## Testing

1.  Open your browser and go to `http://localhost:3000` (or your ngrok URL).
2.  Enter a valid phone number (E.164 format, e.g., `+12025550123`) in the input field.
3.  Click **Call Now**.
4.  Answer the call on the target phone.
5.  Follow the IVR prompts:
    - **Level 1**: Press 1 for English, 2 for Spanish.
    - **Level 2**: Press 1 to hear a message, 2 to forward the call.

## Project Structure

- `server.js`: Main application logic and Plivo XML generation.
- `public/index.html`: Frontend UI for initiating calls.
- `.env`: Configuration file (not committed).
