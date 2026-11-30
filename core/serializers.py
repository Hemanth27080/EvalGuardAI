from rest_framework import serializers
from .models import EvaluationDataset
from .models import EvaluationDataset, EvaluationResult



class EvaluationDatasetSerializer(serializers.ModelSerializer):
    class Meta:
        model = EvaluationDataset
        fields = '__all__'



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
        fields = '__all__'