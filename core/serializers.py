
from rest_framework import serializers
from .models import EvaluationDataset, EvaluationResult


class EvaluationDatasetSerializer(serializers.ModelSerializer):
    class Meta:
        model = EvaluationDataset
        fields = [
            'id',
            'question',
            'expected_answer',
            'created_at',
            'user',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'user',
        ]


class EvaluationResultSerializer(serializers.ModelSerializer):
    dataset_question = serializers.CharField(
        source='dataset.question',
        read_only=True
    )

    expected_answer = serializers.CharField(
        source='dataset.expected_answer',
        read_only=True
    )

    class Meta:
        model = EvaluationResult
        fields = [
            'id',
            'dataset',
            'dataset_question',
            'expected_answer',
            'generated_answer',
            'ai_reasoning',
            'correctness_score',
            'relevance_score',
            'faithfulness_score',
            'completeness_score',
            'overall_score',
            'created_at',
        ]
        read_only_fields = fields
