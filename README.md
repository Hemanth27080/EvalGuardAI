# EvalGuard AI 🚀

### AI-Powered Full-Stack LLM Evaluation & Guardrails Platform

**Live Application:** https://eval-guard-ai.vercel.app/
**GitHub Repository:** https://github.com/Hemanth27080/EvalGuardAI

EvalGuard AI is a full-stack Generative AI application that generates AI responses and evaluates their quality using multiple evaluation metrics.

It assesses generated answers based on **Correctness, Relevance, Faithfulness, and Completeness**, calculates a weighted overall score, and provides AI-generated reasoning to explain evaluation results.

The project demonstrates the integration of Generative AI, REST APIs, authentication, database management, and interactive frontend analytics.

---

## ✨ Features

- **AI Answer Generation:** Generate answers using LLM providers.
- **Multi-Metric Evaluation:** Evaluate responses across four quality dimensions.
- **Weighted Scoring:** Calculate an overall score using configurable metric weights.
- **AI Reasoning:** Display explanations behind evaluation scores.
- **Dataset Management:** Create, view, edit, and delete evaluation datasets.
- **Evaluation History:** Store and review previous evaluation results.
- **Dashboard Analytics:** Visualize evaluation statistics and trends.
- **Evaluation Comparison:** Compare two evaluation results.
- **PDF Reports:** Download evaluation reports.
- **JWT Authentication:** Secure API access using token-based authentication.
- **PostgreSQL Database:** Persist datasets and evaluation results.
- **Responsive UI:** Access the application across different screen sizes.

## 📸 Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Dataset Management
![Datasets](screenshots/datasets.png)

### Evaluation History
![Evaluations](screenshots/evaluations.png)

### AI Evaluation Results
![Evaluation Completed](screenshots/evaluation-completed.png)

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Backend | Python, Django |
| API | Django REST Framework |
| Frontend | React.js, JavaScript |
| Database | PostgreSQL, Neon PostgreSQL |
| Local AI | Ollama, Llama 3.2 |
| Production AI | Groq API |
| Authentication | JWT, SimpleJWT |
| HTTP Client | Axios |
| Charts | Recharts |
| PDF Reports | jsPDF |
| Deployment | Vercel, Render |
| Database Hosting | Neon |

## 🧠 Evaluation Methodology

EvalGuard AI evaluates generated responses using four metrics.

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

- C = Correctness
- R = Relevance
- F = Faithfulness
- Co = Completeness

Each metric is evaluated on a scale of 0–100.

## 🏗️ System Architecture

```text
                  User
                   |
                   v
            React Frontend
                   |
                   v
          Django REST API
                   |
          +--------+--------+
          |                 |
          v                 v
    AI Generation      PostgreSQL
          |
          v
     LLM Provider
      /       \
     /         \
 Ollama       Groq API
 Local       Production
     \         /
      \       /
       v     v
     Generated Answer
             |
             v
      AI Evaluation
             |
             v
   Correctness / Relevance
   Faithfulness / Completeness
             |
             v
      Weighted Score
             |
             v
       AI Reasoning
             |
             v
       Evaluation Result
             |
             v
       React Dashboard
```

## 📁 Project Structure

```text
EvalGuardAI/
│
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
│
├── core/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   ├── llm_service.py
│   ├── ai_evaluator.py
│   └── evaluation.py
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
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

## ⚙️ Local Installation & Setup

### Prerequisites

Install the following:

- Python
- Node.js and npm
- PostgreSQL
- Ollama
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Hemanth27080/EvalGuardAI.git
cd EvalGuardAI
```

### 2. Set up the Python environment

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Add your local configuration:

```env
DEBUG=True
DJANGO_SECRET_KEY=your-secret-key
ALLOWED_HOSTS=127.0.0.1,localhost

DATABASE_URL=postgresql://postgres:your-password@localhost:5432/evalguard_db

AI_PROVIDER=ollama
```

Replace the database username and password with your local PostgreSQL credentials.

Generate your own Django secret key. Never commit your `.env` file.

### 4. Set up PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE evalguard_db;
```

Make sure the database name and credentials match your `DATABASE_URL`.

### 5. Run database migrations

```powershell
python manage.py migrate
```

### 6. Start the Django backend

```powershell
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

### 7. Configure the local AI provider

Install and start Ollama.

Download Llama 3.2:

```powershell
ollama pull llama3.2
```

Keep Ollama running locally.

The application uses Ollama as its default local AI provider.

### 8. Start the React frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173/

---

## ☁️ Deployment Architecture

The application is deployed using separate frontend, backend, and database services.

| Component | Deployment |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Production Database | Neon PostgreSQL |
| Production AI Provider | Groq API |

**Live Application:** https://eval-guard-ai.vercel.app/

For production configuration, set the appropriate environment variables in the hosting provider:

```env
DEBUG=False
DJANGO_SECRET_KEY=your-production-secret
ALLOWED_HOSTS=your-backend-host
DATABASE_URL=your-neon-postgresql-connection-string

AI_PROVIDER=groq
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=openai/gpt-oss-120b
```

Use your actual production backend hostname and database connection string. Keep all credentials private.

## 🔐 Security

- JWT-based authentication for protected API endpoints.
- Environment variables for sensitive configuration.
- `.gitignore` excludes local secrets and dependencies.
- Separate development and production configurations.
- SSL-required database connections in production.
- CORS configuration for authorized frontend origins.

## 🎯 Project Objectives

- Understand practical LLM evaluation concepts.
- Build a full-stack Generative AI application.
- Integrate locally hosted and cloud-based LLM providers.
- Develop REST APIs using Django REST Framework.
- Implement JWT authentication.
- Store and manage evaluation data using PostgreSQL.
- Visualize AI evaluation results through interactive dashboards.

## 👨‍💻 Author

**Hemanth K H**

GitHub: https://github.com/Hemanth27080

---

⭐ If you find this project interesting, consider giving the repository a star!