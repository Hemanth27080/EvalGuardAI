# EvalGuard AI 🚀

### AI-Powered Full-Stack LLM Evaluation & Guardrails Platform

**Evaluate AI-generated answers using multiple quality metrics and intelligent reasoning.**

<p align="center">
  <a href="https://eval-guard-ai.vercel.app/">Live Application</a> •
  <a href="https://github.com/Hemanth27080/EvalGuardAI">GitHub Repository</a>
</p>

---

## 📌 Overview

EvalGuard AI is a full-stack Generative AI application designed to generate and evaluate AI-generated responses using multiple quality dimensions.

The platform evaluates answers based on **Correctness, Relevance, Faithfulness, and Completeness**, calculates a weighted overall score, and provides AI-generated reasoning to explain the evaluation results.

Built using React, Django REST Framework, PostgreSQL, and Large Language Models, this project demonstrates practical full-stack development, REST API engineering, and Generative AI integration.

## ✨ Key Features

- **AI Answer Generation:** Generate responses using integrated LLM providers.
- **Multi-Metric Evaluation:** Evaluate generated answers across four quality dimensions.
- **Weighted Scoring:** Calculate an overall evaluation score using metric weights.
- **AI Reasoning:** Display explanations behind evaluation results.
- **Dataset Management:** Create, view, edit, and delete evaluation datasets.
- **Evaluation History:** Store and review previous evaluation results.
- **Dashboard Analytics:** Visualize evaluation statistics and trends.
- **Evaluation Comparison:** Compare evaluation results.
- **PDF Reports:** Download evaluation reports.
- **JWT Authentication:** Secure API access using token-based authentication.
- **PostgreSQL Database:** Persist datasets and evaluation results.
- **Responsive Interface:** Access the application across different screen sizes.

## 📸 Application Screenshots

### Dashboard

![EvalGuard AI Dashboard](screenshots/dashboard.png)

### Dataset Management

![Dataset Management](screenshots/datasets.png)

### Evaluation History

![Evaluation History](screenshots/evaluations.png)

### AI Evaluation Results

![AI Evaluation Results](screenshots/evaluation-completed.png)

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Languages | Python, JavaScript |
| Backend | Django |
| REST API | Django REST Framework |
| Frontend | React.js, Vite |
| Database | PostgreSQL, Neon PostgreSQL |
| Local AI Provider | Ollama |
| Local AI Model | Llama 3.2 |
| Production AI Provider | Groq API |
| Authentication | JWT, SimpleJWT |
| HTTP Client | Axios |
| Data Visualization | Recharts |
| PDF Generation | jsPDF |
| Deployment | Vercel, Render |
| Database Hosting | Neon |

## 🧠 AI Evaluation Methodology

EvalGuard AI evaluates generated answers using four quality metrics.

| Evaluation Metric | Weight |
|---|---:|
| Correctness | 35% |
| Relevance | 25% |
| Faithfulness | 20% |
| Completeness | 20% |

### Overall Score Formula

\[
\text{Overall Score} =
(C \times 0.35) +
(R \times 0.25) +
(F \times 0.20) +
(Co \times 0.20)
\]

Where:

- **C:** Correctness
- **R:** Relevance
- **F:** Faithfulness
- **Co:** Completeness

Each metric is evaluated on a scale of 0–100.

The weighted formula combines the individual scores into one overall evaluation score.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Django REST Framework API]
    C --> D[JWT Authentication]
    C --> E[Dataset and Evaluation Management]
    E --> F[AI Answer Generation]
    F --> G{LLM Provider}
    G --> H[Ollama - Local]
    G --> I[Groq API - Production]
    H --> J[Generated Answer]
    I --> J
    J --> K[AI Evaluation Engine]
    K --> L[Four Evaluation Metrics]
    L --> M[Weighted Overall Score]
    M --> N[AI Reasoning]
    N --> O[PostgreSQL Database]
    O --> P[Evaluation Results and Dashboard]
    P --> B
```

## 📁 Project Structure

```text
EvalGuardAI/
│
├── config/
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py
│   ├── settings_test.py
│   ├── urls.py
│   └── wsgi.py
│
├── core/
│   ├── migrations/
│   ├── __init__.py
│   ├── admin.py
│   ├── ai_evaluator.py
│   ├── apps.py
│   ├── evaluation.py
│   ├── llm_service.py
│   ├── models.py
│   ├── serializers.py
│   ├── tests.py
│   ├── test_ai_evaluator.py
│   ├── urls.py
│   └── views.py
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── DashboardCharts.jsx
│   │   ├── pages/
│   │   │   ├── DatasetDetails.jsx
│   │   │   ├── Datasets.jsx
│   │   │   ├── Evaluations.jsx
│   │   │   ├── Login.jsx
│   │   │   └── RunEvaluation.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── dashboardService.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── screenshots/
│   ├── dashboard.png
│   ├── datasets.png
│   ├── evaluations.png
│   └── evaluation-completed.png
│
├── manage.py
├── requirements.txt
├── .gitignore
└── README.md
```

## ⚙️ Local Installation and Setup

### Prerequisites

Install the following:

- Python
- Node.js and npm
- PostgreSQL
- Ollama
- Git

### 1. Clone the repository

```powershell
git clone https://github.com/Hemanth27080/EvalGuardAI.git
cd EvalGuardAI
```

### 2. Create and activate a Python virtual environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 3. Install backend dependencies

```powershell
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Add your local configuration:

```env
DEBUG=True
DJANGO_SECRET_KEY=your-secret-key
ALLOWED_HOSTS=127.0.0.1,localhost

DATABASE_URL=postgresql://postgres:your-password@localhost:5432/evalguard_db
LOCAL_DATABASE_URL=postgresql://postgres:your-password@localhost:5432/evalguard_db

AI_PROVIDER=ollama
```

Replace the database credentials with your local PostgreSQL credentials.

Generate your own Django secret key. Never commit your `.env` file or expose API credentials.

**Database configuration:**

- `DATABASE_URL` is used by the regular Django application.
- `LOCAL_DATABASE_URL` is used by the isolated test configuration.

### 5. Create the PostgreSQL database

Open PostgreSQL and create a database named:

```sql
CREATE DATABASE evalguard_db;
```

Ensure that the database name and credentials match your `.env` configuration.

### 6. Run database migrations

```powershell
python manage.py migrate
```

### 7. Configure the local AI provider

Install Ollama and download Llama 3.2:

```powershell
ollama pull llama3.2
```

Keep Ollama running locally.

The application uses Ollama as its default local AI provider.

### 8. Start the Django backend

```powershell
python manage.py runserver
```

Backend:

`http://127.0.0.1:8000/`

### 9. Start the React frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173/`

## 🧪 Running Backend Tests

EvalGuard AI includes automated tests for API functionality and AI evaluation validation.

The project uses a separate test configuration to ensure automated tests run against a local PostgreSQL database rather than the production database.

Run the test suite from the project root:

```powershell
python manage.py test core --settings=config.settings_test
```

The test configuration:

- Uses `LOCAL_DATABASE_URL`.
- Verifies that the database host is local.
- Restricts the development database name to `evalguard_db`.
- Creates a temporary test database for test execution.
- Prevents automated tests from connecting to the remote production database.

Additional backend checks:

```powershell
python manage.py check
python -m compileall core config
```

## ☁️ Deployment Architecture

The application uses separate services for frontend hosting, backend hosting, database hosting, and production AI inference.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Production Database | Neon PostgreSQL |
| Production AI Provider | Groq API |

**Live Application:** https://eval-guard-ai.vercel.app/

### Production Environment Variables

Configure the required environment variables in your backend hosting provider:

```env
DEBUG=False
DJANGO_SECRET_KEY=your-production-secret
ALLOWED_HOSTS=your-backend-host
DATABASE_URL=your-neon-postgresql-connection-string

AI_PROVIDER=groq
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=openai/gpt-oss-120b
```

Use your actual production hostname and database connection string. Keep all credentials private.

## 🔐 Security and Quality

- JWT-based authentication for protected API endpoints.
- Explicit API permissions and serializer field configuration.
- Environment variables for sensitive configuration.
- Logging of backend exceptions instead of exposing raw exception details.
- Input validation and strict AI evaluation response parsing.
- Separate development, testing, and production database configurations.
- SSL-required database connections in production.
- CORS configuration for authorized frontend origins.
- Automated backend tests for API and evaluation functionality.

## 🎯 Project Objectives

- Understand practical Large Language Model evaluation concepts.
- Build a full-stack Generative AI application.
- Integrate locally hosted and cloud-based LLM providers.
- Develop REST APIs using Django REST Framework.
- Implement JWT authentication.
- Store and manage evaluation data using PostgreSQL.
- Visualize AI evaluation results through interactive dashboards.
- Apply backend security, validation, and automated testing practices.
- Deploy a full-stack application using cloud platforms.

## 👨‍💻 Author

**Hemanth K H**

GitHub: [https://github.com/Hemanth27080](https://github.com/Hemanth27080)

---

⭐ If you find this project interesting, consider giving the repository a star!