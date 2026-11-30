\# EvalGuard AI 🚀



\### AI-Powered Full Stack LLM Evaluation \& Guardrails Platform



EvalGuard AI is a full-stack Generative AI application that generates AI answers using Llama 3.2 and evaluates their quality using multiple evaluation metrics.



The platform helps users assess AI-generated responses based on correctness, relevance, faithfulness, and completeness, with AI-generated reasoning and evaluation reports.



\## ✨ Features



\- \*\*AI Answer Generation:\*\* Generate answers using Llama 3.2 through Ollama.

\- \*\*Multi-Metric Evaluation:\*\* Evaluate AI responses across four quality dimensions.

\- \*\*Weighted Scoring:\*\* Calculate an overall evaluation score.

\- \*\*AI Reasoning:\*\* View explanations behind evaluation scores.

\- \*\*Dataset Management:\*\* Create, view, edit, and delete evaluation datasets.

\- \*\*Evaluation History:\*\* Track previous evaluation results.

\- \*\*Dashboard Analytics:\*\* Visualize evaluation statistics and trends.

\- \*\*Evaluation Comparison:\*\* Compare two evaluation results.

\- \*\*PDF Reports:\*\* Download evaluation reports.

\- \*\*JWT Authentication:\*\* Protect API endpoints using token-based authentication.

\- \*\*PostgreSQL Database:\*\* Store datasets and evaluation results.



## 📸 Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Dataset Management
![Datasets](screenshots/datasets.png)

### Evaluation History
![Evaluations](screenshots/evaluations.png)

### AI Evaluation Results
![Evaluation Completed](screenshots/evaluation-completed.png)


\## 🛠️ Tech Stack



| Category | Technologies |

|---|---|

| Backend | Python, Django |

| API | Django REST Framework |

| Frontend | React.js, JavaScript |

| Database | PostgreSQL |

| AI Model | Llama 3.2 |

| AI Runtime | Ollama |

| Authentication | JWT |

| HTTP Client | Axios |

| Charts | Recharts |

| PDF Reports | jsPDF |

| Styling | CSS |



\## 🧠 Evaluation Methodology



EvalGuard AI evaluates generated answers using four metrics:



| Metric | Weight |

|---|---:|

| Correctness | 35% |

| Relevance | 25% |

| Faithfulness | 20% |

| Completeness | 20% |



\### Overall Score Formula



Overall Score =



(Correctness × 0.35) + (Relevance × 0.25) + (Faithfulness × 0.20) + (Completeness × 0.20)



Each metric is evaluated on a 0–100 scale.



\## 🏗️ Project Architecture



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

│   ├── llm\_service.py

│   ├── ai\_evaluator.py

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

├── manage.py

├── .gitignore

└── README.md

```



\## ⚙️ Local Setup



\### Prerequisites



\- Python

\- Node.js and npm

\- PostgreSQL

\- Ollama

\- Git



\### 1. Clone the repository



```bash

git clone https://github.com/Hemanth27080/EvalGuardAI.git

cd EvalGuardAI

```



### 2. Set up the Python environment

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install all backend dependencies:

```powershell
pip install -r requirements.txt
```


\### 3. Configure environment variables



Create a `.env` file in the project root.



Add your own local configuration:



```env

DEBUG=True

DJANGO\_SECRET\_KEY=your-secret-key



ALLOWED\_HOSTS=127.0.0.1,localhost



DB\_NAME=evalguard\_db

DB\_USER=postgres

DB\_PASSWORD=your-database-password

DB\_HOST=localhost

DB\_PORT=5432

```



Never commit your `.env` file or expose secret keys and database passwords.



\### 4. Set up PostgreSQL



Create a PostgreSQL database named:



```text

evalguard\_db

```



Make sure the database credentials match your `.env` configuration.



\### 5. Run database migrations



```bash

python manage.py migrate

```



\### 6. Start the Django backend



```bash

python manage.py runserver

```



Backend URL:



`http://127.0.0.1:8000/`



\### 7. Set up Ollama



Install Ollama and download the model:



```bash

ollama pull llama3.2

```



Make sure Ollama is running locally.



\### 8. Start the React frontend



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL:



`http://localhost:5173/`



\## 🔐 Security



\- JWT-based API authentication.

\- Environment variables for sensitive configuration.

\- `.gitignore` excludes local secrets and dependencies.

\- Production security settings configured separately from development settings.



\## 📌 Project Goals



\- Understand practical LLM evaluation.

\- Build a full-stack Generative AI application.

\- Integrate locally hosted LLMs with Django.

\- Develop secure REST APIs.

\- Visualize AI evaluation results.



\## 👨‍💻 Author



\*\*Hemanth K H\*\*



GitHub: \[@Hemanth27080](https://github.com/Hemanth27080)



\---



⭐ If you find this project interesting, consider giving the repository a star!

