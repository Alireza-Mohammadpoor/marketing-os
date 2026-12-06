# Marketing OS

**An AI-powered marketing management and decision-support platform.**

Marketing OS is a workspace-based application designed to help businesses organize their marketing operations, manage campaigns, track leads and tasks, and make more informed decisions with AI-assisted insights.

The project combines a modern web application with a Python analytics service, using Supabase for authentication and data management.

## Features

- **Workspace Management** — Organize marketing activities within a workspace.
- **Business Management** — Create and manage business profiles.
- **Campaign Management** — Organize campaigns and monitor their status.
- **Task Management** — Track tasks, priorities, deadlines, and completion.
- **Lead Management** — Manage leads and monitor their progress.
- **AI Strategist** — Generate AI-assisted marketing reports and recommendations.
- **Decision Center** — Review recommendations and support marketing decisions.
- **Marketing Calendar** — Organize marketing activities over time.
- **Analytics Dashboard** — Explore business, campaign, task, and lead insights.
- **Access Control** — Supabase authentication and Row Level Security (RLS) for workspace data isolation.

## Tech Stack

### Frontend
- Next.js 15
- React
- TypeScript
- Tailwind CSS
- Reusable UI components

### Backend & Data
- Supabase
- PostgreSQL
- Supabase Auth
- Row Level Security (RLS)
- Next.js Server Actions

### AI Integration
- OpenAI-compatible API integration
- GapGPT provider configuration
- AI-generated marketing reports and recommendations

### Analytics Service
- Python
- FastAPI
- Pydantic
- Pytest

## Architecture

```text
Marketing OS
│
├── Next.js Application
│   ├── Authentication
│   ├── Dashboard
│   ├── Businesses
│   ├── Campaigns
│   ├── Tasks
│   ├── Leads
│   ├── AI Strategist
│   ├── Decision Center
│   ├── Marketing Calendar
│   └── Analytics
│
├── Supabase
│   ├── PostgreSQL Database
│   ├── Authentication
│   └── Row Level Security
│
└── Python Analytics API
    ├── Metrics Calculation
    └── Analytics Endpoints
```

## Analytics Metrics

The Python analytics service includes calculations for:

- Click-through rate (CTR)
- Cost per click (CPC)
- Cost per mille (CPM)
- Cost per acquisition (CPA)
- Return on ad spend (ROAS)
- Conversion rate

These metrics are calculated from campaign performance data. Their availability in the dashboard depends on the integration and availability of actual performance records.

## Getting Started

### Prerequisites

- Node.js
- npm
- Python 3.10+
- A Supabase project
- A compatible AI API provider

### 1. Clone the repository

```bash
git clone https://github.com/Alireza-Mohammadpoor/marketing-os.git
cd marketing-os
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

GAPGPT_API_KEY=your_gapgpt_api_key
GAPGPT_BASE_URL=your_gapgpt_base_url
GAPGPT_MODEL=your_gapgpt_model
```

Never commit `.env.local` or expose API keys in the repository.

### 4. Configure Supabase

Apply the required database migrations from:

```text
supabase/migrations/
```

Make sure authentication and Row Level Security policies are configured for your Supabase project.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Python Analytics API

The analytics service is located in:

```text
services/analytics-api/
```

Set up its environment:

```bash
cd services/analytics-api

python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the API:

```bash
uvicorn app.main:app --reload
```

Run the tests:

```bash
python -m pytest
```

## Testing

Run the frontend test suite:

```bash
npm test
```

Run TypeScript checks:

```bash
npx tsc --noEmit
```

Create a production build:

```bash
npm run build
```

## Security

Security is an important part of the project architecture:

- Supabase authentication
- Workspace-level data isolation
- PostgreSQL Row Level Security
- Role-based authorization policies
- Server-side handling of AI API credentials
- Environment-based configuration

## Project Status

The core application features and production build are implemented.

Further development can include:

- Connecting campaign performance data to the analytics dashboard
- Expanding reporting and visualization capabilities
- Integrating predictive analytics
- Improving deployment and production monitoring

## Author

**Alireza Mohammadpoor**

- GitHub: [@Alireza-Mohammadpoor](https://github.com/Alireza-Mohammadpoor)
- LinkedIn: [Alireza Mohammadpoor](https://www.linkedin.com/in/alireza-mohammadpoor/)

---

*Built as a practical project exploring the intersection of software engineering, marketing operations, analytics, and AI-assisted decision-making.*
