# Tripel GPT Project

## Overview
A Multi-AI Debate System that simulates discussions between three AI personalities (Claude, ChatGPT, and Gemini) to analyze questions from different perspectives.

## Architecture

### Backend
- **Framework**: Express.js (Node.js)
- **Port**: 3000
- **Main Entry**: `server.js`
- **API Endpoint**: `POST /api/debate`
- **AI Provider**: Anthropic API (Claude Sonnet 4)

### Frontend
- **Location**: `public/index.html` (single-file SPA)
- **State Management**: localStorage for debate history
- **UI**: Dark-themed interface with animations

## Setup & Development

### Run Application
```bash
npm run dev
```

The workflow "Start application" is configured to run this command automatically.

## GitHub Connection Status
- **Status**: Pending GitHub authorization
- **Plan**: Push code to new repository `tripel-gpt`
- **Next Step**: User needs to either:
  1. Complete GitHub OAuth integration, OR
  2. Provide GitHub personal access token as alternative

## Dependencies
- express@^5.2.1
- @types/node@^22.13.11

## Environment Variables
- Required: `ANTHROPIC_API_KEY` (for Claude API calls)
