# Aditya — Portfolio

A premium, AI-powered developer portfolio showcasing expertise in modern web technologies and AI integration.

## Features
- **AI Voice Interaction**: Integrated live voice interface powered by LiveKit.
- **Responsive Design**: Mobile-friendly layouts with swipeable project and skill sections.
- **Smooth Animations**: High-fidelity motion transitions via Framer Motion.
- **Easy Contact**: Clear access to email and phone details.

## Tech Stack
- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Voice/AI**: [LiveKit SDK](https://livekit.io/)

## Project Structure
```text
app/          # Global layout, styles, and page entry
components/   # Modular UI components (Hero, Nav, Projects, etc.)
lib/          # Content data and custom hooks (AI voice session)
public/       # Static assets (images, CV, etc.)
```

## Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root and configure:
   ```dotenv
   ADMIN_PASSWORD=use-a-long-random-password
   NEON_DATABASE_URL=your-neon-connection-string
   LIVEKIT_URL=wss://your-livekit-host
   LIVEKIT_API_KEY=your-livekit-api-key
   LIVEKIT_API_SECRET=your-livekit-api-secret
   ```
   `ADMIN_PASSWORD` is required for admin sign-in and session validation. Store real values in your hosting provider's secret manager; do not commit them.
3. Start the development server:
   ```bash
   npm run dev
   ```

## Documentation
- Project summaries are available in [`public/project_readme/`](public/project_readme/).
