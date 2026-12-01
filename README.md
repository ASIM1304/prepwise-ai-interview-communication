<p align="center">
  <img src=""C:\Users\mdasi\OneDrive\Documents\Prepwise\prepwise-banner.svg"" alt="Prepwise AI Interview and Communication Platform" width="100%">
</p>

\# Prepwise – AI Interview \& Communication



An AI-powered interview preparation platform designed to help candidates improve their technical interview skills, communication, and confidence through interactive mock interviews.



\## Overview



\*\*Prepwise\*\* aims to make interview preparation more accessible and effective through AI-powered interview experiences, performance analysis, and progress tracking.



The platform combines a modern web interface with a backend API to support user authentication, interview workflows, AI-powered assistance, and interview reports.



\## Features



\- \*\*User Authentication\*\* – Registration, login, and password recovery.

\- \*\*AI-Powered Interviews\*\* – Interactive mock interview experience.

\- \*\*Adaptive Interview Engine\*\* – Interview difficulty can adapt to candidate performance.

\- \*\*Interview Reports\*\* – Review interview results and performance.

\- \*\*Progress Tracking\*\* – Monitor interview preparation progress.

\- \*\*Resume Analysis\*\* – Resume upload and analysis functionality.

\- \*\*Voice Interaction\*\* – Voice-oriented interview interface.

\- \*\*Webcam Monitoring\*\* – Webcam-based interview monitoring interface.

\- \*\*Admin Dashboard\*\* – Administrative interface and management features.

\- \*\*Google Authentication\*\* – Google sign-in integration.



\## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | Next.js, React, TypeScript |

| Styling | Tailwind CSS, shadcn/ui |

| Backend | Node.js, Express.js |

| Database | MongoDB |

| AI Integration | Groq API |

| Authentication | Application authentication, Google OAuth integration |

| Version Control | Git and GitHub |



\## Project Structure



```text

Prepwise/

│

├── client/                 # Next.js frontend

│   ├── app/                # Application pages and routes

│   ├── components/         # Reusable UI components

│   ├── context/            # Application context

│   ├── hooks/              # Custom React hooks

│   ├── lib/                # Utilities and API configuration

│   └── public/             # Static assets and models

│

├── server/                 # Express.js backend

│   ├── scripts/            # Utility and migration scripts

│   ├── src/

│   │   ├── config/         # Database and environment configuration

│   │   ├── controllers/    # Request controllers

│   │   ├── middleware/     # Express middleware

│   │   ├── models/         # Database models

│   │   ├── routes/         # API routes

│   │   ├── services/       # Business logic and AI services

│   │   └── utils/          # Helper utilities

│   └── test/               # Backend tests

│

└── README.md

```



\## Getting Started



\### Prerequisites



Install the following before running the project:



\- Node.js

\- npm

\- MongoDB database

\- Groq API key



\### 1. Clone the repository



```bash

git clone https://github.com/ASIM1304/prepwise-ai-interview-communication.git

cd prepwise-ai-interview-communication

```



\### 2. Install frontend dependencies



```bash

cd client

npm install

```



\### 3. Install backend dependencies



Open another terminal from the project root:



```bash

cd server

npm install

```



\### 4. Configure environment variables



Create the required environment files based on the configuration expected by the application.



Example placeholders:



```env

\# Backend configuration

MONGODB\_URI=your\_mongodb\_connection\_string

GROQ\_API\_KEY=your\_groq\_api\_key

```



Add any other variables required by your application's configuration, including authentication, email, and frontend API settings.



\*\*Important:\*\* Never commit real API keys, passwords, database credentials, or `.env` files to GitHub.



\### 5. Run the backend



```bash

cd server

npm run

```



Check `server/package.json` for the available start script and use the appropriate command.



\### 6. Run the frontend



```bash

cd client

npm run dev

```



Open the local development URL printed in your terminal. Next.js commonly uses:



```text

http://localhost:3000

```



\## Security



\- Keep API keys and credentials in environment variables.

\- Do not upload `.env` files.

\- Use secure authentication practices.

\- Review access permissions before deploying the application.



\## Future Improvements



\- Enhanced AI interview feedback.

\- More interview categories and question types.

\- Improved communication and speaking analysis.

\- Personalized preparation recommendations.

\- Additional analytics and performance insights.



\## Author



\*\*ASIM1304\*\*



GitHub: https://github.com/ASIM1304



\## License



No license has been specified yet. All rights are reserved unless a license is added to this repository.



