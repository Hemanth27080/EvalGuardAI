
from django.contrib.auth.models import User
from django.urls import reverse
from unittest.mock import patch

from core.models import EvaluationDataset, EvaluationResult
from rest_framework import status
from rest_framework.test import APITestCase


class EvalGuardAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            password="TestPassword123!"
        )

        self.other_user = User.objects.create_user(
            username="otheruser",
            password="TestPassword123!"
        )

        self.dataset_data = {
            "question": "What is Django REST Framework?",
            "expected_answer": "It is a toolkit for building Web APIs with Django."
        }

        self.dataset = None

    def create_dataset(self, user=None):
        return EvaluationDataset.objects.create(
            user=user or self.user,
            **self.dataset_data
        )

    def test_health_check_is_public(self):
        response = self.client.get(
            reverse("health_check")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_datasets_require_authentication(self):
        response = self.client.get(
            reverse("datasets")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_jwt_login_returns_tokens(self):
        response = self.client.post(
            reverse("token_obtain_pair"),
            {
                "username": "testuser",
                "password": "TestPassword123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_dataset_creation_assigns_logged_in_user(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("create_dataset"),
            self.dataset_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["user"],
            self.user.id
        )

    def test_user_can_only_see_own_datasets(self):
        self.create_dataset(self.user)
        self.create_dataset(self.other_user)

        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            reverse("datasets")
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["user"],
            self.user.id
        )

    def test_user_cannot_access_another_users_dataset(self):
        other_dataset = self.create_dataset(
            self.other_user
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            reverse(
                "dataset_detail",
                kwargs={"pk": other_dataset.id}
            )
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_evaluation_creation_rejects_another_users_dataset(self):
        other_dataset = self.create_dataset(
            self.other_user
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("evaluation_results"),
            {
                "dataset": other_dataset.id,
                "generated_answer": "A generated answer."
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_evaluation_creation_with_valid_input(self):
        dataset = self.create_dataset(self.user)

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("evaluation_results"),
            {
                "dataset": dataset.id,
                "generated_answer": (
                    "Django REST Framework is a toolkit "
                    "for building Web APIs with Django."
                )
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["dataset"],
            dataset.id
        )

    def test_evaluation_rejects_invalid_dataset_id(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("evaluation_results"),
            {
                "dataset": "invalid",
                "generated_answer": "A valid answer."
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"], "Invalid dataset ID")

    def test_evaluation_rejects_boolean_dataset_id(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("evaluation_results"),
            {
                "dataset": True,
                "generated_answer": "A valid answer."
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data["error"], "Invalid dataset ID")

    def test_evaluation_rejects_whitespace_answer(self):
        dataset = self.create_dataset(self.user)
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("evaluation_results"),
            {
                "dataset": dataset.id,
                "generated_answer": "   "
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_evaluation_rejects_non_string_answer(self):
        dataset = self.create_dataset(self.user)
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("evaluation_results"),
            {
                "dataset": dataset.id,
                "generated_answer": ["invalid", "answer"]
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch("core.views.evaluate_with_ai")
    @patch("core.views.generate_answer")
    def test_run_evaluation_success(self, mock_generate, mock_evaluate):
        dataset = self.create_dataset(self.user)

        self.client.force_authenticate(user=self.user)

        mock_generate.return_value = (
            "Django REST Framework is used to build Web APIs."
        )

        mock_evaluate.return_value = {
            "correctness_score": 90,
            "relevance_score": 95,
            "faithfulness_score": 85,
            "completeness_score": 90,
            "overall_score": 90,
            "reasoning": "The generated answer is accurate and relevant."
        }

        response = self.client.post(
            reverse("run_evaluation"),
            {"dataset": dataset.id},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["dataset"], dataset.id)
        self.assertEqual(response.data["correctness_score"], 90)
        self.assertEqual(
            response.data["ai_reasoning"],
            "The generated answer is accurate and relevant."
        )

        self.assertEqual(EvaluationResult.objects.count(), 1)

    @patch("core.views.generate_answer")
    def test_run_evaluation_handles_generation_failure(self, mock_generate):
        dataset = self.create_dataset(self.user)

        self.client.force_authenticate(user=self.user)

        mock_generate.side_effect = Exception("Simulated AI failure")

        response = self.client.post(
            reverse("run_evaluation"),
            {"dataset": dataset.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_503_SERVICE_UNAVAILABLE
        )

        self.assertEqual(EvaluationResult.objects.count(), 0)

    @patch("core.views.evaluate_with_ai")
    @patch("core.views.generate_answer")
    def test_run_evaluation_handles_evaluator_failure(
        self, mock_generate, mock_evaluate
    ):
        dataset = self.create_dataset(self.user)

        self.client.force_authenticate(user=self.user)

        mock_generate.return_value = "A generated answer."

        mock_evaluate.side_effect = Exception(
            "Simulated evaluator failure"
        )

        response = self.client.post(
            reverse("run_evaluation"),
            {"dataset": dataset.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_503_SERVICE_UNAVAILABLE
        )

        self.assertEqual(EvaluationResult.objects.count(), 0)

    def test_run_evaluation_rejects_another_users_dataset(self):
        other_dataset = self.create_dataset(self.other_user)

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("run_evaluation"),
            {"dataset": other_dataset.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.assertEqual(EvaluationResult.objects.count(), 0)

    def test_run_evaluation_rejects_boolean_dataset_id(self):
        self.create_dataset(self.user)

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            reverse("run_evaluation"),
            {"dataset": True},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(EvaluationResult.objects.count(), 0)
    @patch("core.views.generate_answer")
    def test_run_evaluation_rejects_empty_generated_answer(
        self, mock_generate
    ):
        dataset = self.create_dataset(self.user)

        self.client.force_authenticate(user=self.user)

        mock_generate.return_value = "   "

        response = self.client.post(
            reverse("run_evaluation"),
            {"dataset": dataset.id},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_503_SERVICE_UNAVAILABLE
        )

        self.assertEqual(EvaluationResult.objects.count(), 0)
