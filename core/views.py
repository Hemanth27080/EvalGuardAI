
import logging

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from .models import EvaluationDataset, EvaluationResult
from .serializers import EvaluationDatasetSerializer, EvaluationResultSerializer
from .llm_service import generate_answer
from .ai_evaluator import evaluate_with_ai

logger = logging.getLogger(__name__)


# API 1: Health Check
@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({
        "status": "healthy",
        "message": "EvalGuard AI API is running"
    })


# API 2: Get All Datasets
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def datasets(request):
    data = EvaluationDataset.objects.filter(user=request.user)
    serializer = EvaluationDatasetSerializer(data, many=True)
    return Response(serializer.data)


# API 3: Create Dataset
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_dataset(request):
    serializer = EvaluationDatasetSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# API 4: Get, Update or Delete Dataset
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def dataset_detail(request, pk):
    try:
        dataset = EvaluationDataset.objects.get(
            pk=pk,
            user=request.user
        )
    except EvaluationDataset.DoesNotExist:
        return Response(
            {"error": "Dataset not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        serializer = EvaluationDatasetSerializer(dataset)

        results = EvaluationResult.objects.filter(
            dataset=dataset
        ).order_by('-created_at')

        results_serializer = EvaluationResultSerializer(
            results,
            many=True
        )

        response_data = serializer.data
        response_data['evaluations'] = results_serializer.data

        return Response(response_data)

    elif request.method == 'PUT':
        serializer = EvaluationDatasetSerializer(
            dataset,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'DELETE':
        dataset.delete()
        return Response({
            "message": "Dataset deleted successfully"
        })


# API 5: Evaluation Results
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def evaluation_results(request):

    if request.method == 'GET':
        results = EvaluationResult.objects.filter(
            dataset__user=request.user
        )

        serializer = EvaluationResultSerializer(
            results,
            many=True
        )

        return Response(serializer.data)

    if request.method == 'POST':
        dataset_id = request.data.get('dataset')
        generated_answer = request.data.get('generated_answer')

        # Validate required fields
        if dataset_id is None or dataset_id == "" or not generated_answer:
            return Response(
                {"error": "Dataset ID and generated answer are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Reject Boolean dataset IDs
        if isinstance(dataset_id, bool):
            return Response(
                {"error": "Invalid dataset ID"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate dataset ID
        try:
            original_dataset_id = dataset_id
            dataset_id = int(dataset_id)

            if dataset_id <= 0:
                raise ValueError

            if (
                isinstance(original_dataset_id, float)
                and not original_dataset_id.is_integer()
            ):
                raise ValueError

        except (ValueError, TypeError):
            return Response(
                {"error": "Invalid dataset ID"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate generated answer
        if (
            not isinstance(generated_answer, str)
            or not generated_answer.strip()
        ):
            return Response(
                {"error": "Generated answer must be a non-empty string"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find dataset belonging to logged-in user
        try:
            dataset = EvaluationDataset.objects.get(
                id=dataset_id,
                user=request.user
            )
        except EvaluationDataset.DoesNotExist:
            return Response(
                {"error": "Dataset not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Evaluate generated answer
        from .evaluation import evaluate_answer

        scores = evaluate_answer(
            dataset.expected_answer,
            generated_answer
        )

        # Save evaluation result
        result = EvaluationResult.objects.create(
            dataset=dataset,
            generated_answer=generated_answer,
            correctness_score=scores['similarity_score'],
            relevance_score=scores['relevance_score'],
            faithfulness_score=None,
            completeness_score=scores['completeness_score'],
            overall_score=scores['overall_score']
        )

        # Return evaluation result
        serializer = EvaluationResultSerializer(result)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


# API 6: Generate AI Answer
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_ai_answer(request):
    prompt = request.data.get('prompt')

    if not isinstance(prompt, str) or not prompt.strip():
        return Response(
            {"error": "A non-empty prompt is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    prompt = prompt.strip()

    try:
        answer = generate_answer(prompt)

        if not isinstance(answer, str) or not answer.strip():
            raise ValueError("AI returned an empty generated answer.")

        answer = answer.strip()

        return Response({
            "prompt": prompt,
            "generated_answer": answer
        }, status=status.HTTP_200_OK)

    except Exception:
        logger.exception("AI answer generation failed")

        return Response(
            {
                "error": "Unable to generate an AI answer. Please try again later."
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )


# API 7: Run AI Evaluation
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def run_evaluation(request):
    dataset_id = request.data.get('dataset')

    # Validate required field
    if dataset_id is None or dataset_id == "":
        return Response(
            {"error": "Dataset ID is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Reject Boolean dataset IDs
    if isinstance(dataset_id, bool):
        return Response(
            {"error": "Invalid dataset ID"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate and convert dataset ID
    try:
        original_dataset_id = dataset_id
        dataset_id = int(dataset_id)

        if dataset_id <= 0:
            raise ValueError

        if (
            isinstance(original_dataset_id, float)
            and not original_dataset_id.is_integer()
        ):
            raise ValueError

    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid dataset ID"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Step 1: Find the user's dataset
    try:
        dataset = EvaluationDataset.objects.get(
            id=dataset_id,
            user=request.user
        )
    except EvaluationDataset.DoesNotExist:
        return Response(
            {"error": "Dataset not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    # Step 2: Generate an answer
    try:
        generated_answer = generate_answer(dataset.question)

        if (
            not isinstance(generated_answer, str)
            or not generated_answer.strip()
        ):
            raise ValueError("AI returned an empty generated answer.")

        generated_answer = generated_answer.strip()

    except Exception:
        logger.exception("AI answer generation failed")

        return Response(
            {
                "error": "AI model is unavailable. Please try again later."
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    # Step 3: Evaluate the generated answer
    try:
        scores = evaluate_with_ai(
            dataset.question,
            dataset.expected_answer,
            generated_answer
        )

    except Exception:
        logger.exception("AI evaluation failed")

        return Response(
            {
                "error": "AI evaluation failed. Please try again later."
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    # Step 4: Save evaluation results
    result = EvaluationResult.objects.create(
        dataset=dataset,
        generated_answer=generated_answer,
        ai_reasoning=scores['reasoning'],
        correctness_score=scores['correctness_score'],
        relevance_score=scores['relevance_score'],
        faithfulness_score=scores['faithfulness_score'],
        completeness_score=scores['completeness_score'],
        overall_score=scores['overall_score']
    )

    # Step 5: Return results
    serializer = EvaluationResultSerializer(result)

    return Response(
        serializer.data,
        status=status.HTTP_201_CREATED
    )
