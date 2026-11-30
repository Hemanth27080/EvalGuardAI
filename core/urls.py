
from django.urls import path
from .views import (
    health_check,
    datasets,
    create_dataset,
    dataset_detail,
    evaluation_results,
    generate_ai_answer, 
    run_evaluation,
)

urlpatterns = [
    path('health/', health_check, name='health_check'),
    path('datasets/', datasets, name='datasets'),
    path('datasets/create/', create_dataset, name='create_dataset'),
    path('datasets/<int:pk>/', dataset_detail, name='dataset_detail'),
    path('evaluations/', evaluation_results, name='evaluation_results'),
    path('generate/', generate_ai_answer, name='generate_ai_answer'),
    path(
    'run-evaluation/',
    run_evaluation,
    name='run_evaluation'
),
]
