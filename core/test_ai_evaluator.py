
import json
from unittest.mock import patch

from django.test import SimpleTestCase

from core.ai_evaluator import evaluate_with_ai


class EvaluateWithAITests(SimpleTestCase):

    @patch("core.ai_evaluator.generate_answer")
    def test_valid_evaluation(self, mock_generate):

        mock_generate.return_value = json.dumps({
            "correctness_score": 80,
            "relevance_score": 90,
            "faithfulness_score": 70,
            "completeness_score": 100,
            "reasoning": "The answer is mostly accurate."
        })

        result = evaluate_with_ai(
            "What is Django REST Framework?",
            "A toolkit for building Web APIs using Django.",
            "Django REST Framework builds Web APIs."
        )

        self.assertEqual(result["overall_score"], 84.5)
        self.assertEqual(result["correctness_score"], 80)
        self.assertEqual(result["relevance_score"], 90)

    @patch("core.ai_evaluator.generate_answer")
    def test_invalid_score_is_rejected(self, mock_generate):

        mock_generate.return_value = json.dumps({
            "correctness_score": 150,
            "relevance_score": 90,
            "faithfulness_score": 80,
            "completeness_score": 70,
            "reasoning": "Test"
        })

        with self.assertRaises(ValueError):
            evaluate_with_ai("Question", "Expected", "Generated")

    @patch("core.ai_evaluator.generate_answer")
    def test_malformed_json_is_rejected(self, mock_generate):

        mock_generate.return_value = "This is not valid JSON."

        with self.assertRaises(ValueError):
            evaluate_with_ai("Question", "Expected", "Generated")

    @patch("core.ai_evaluator.generate_answer")
    def test_json_output_mode_is_requested(self, mock_generate):

        mock_generate.return_value = json.dumps({
            "correctness_score": 80,
            "relevance_score": 90,
            "faithfulness_score": 80,
            "completeness_score": 90,
            "reasoning": "Good answer."
        })

        evaluate_with_ai("Question", "Expected", "Generated")

        mock_generate.assert_called_once()

        self.assertEqual(
            mock_generate.call_args.kwargs["output_format"],
            "json"
        )
