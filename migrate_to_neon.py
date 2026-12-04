
import os
import sys
import csv
from pathlib import Path
from datetime import datetime

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

from django.db import transaction, connection
from django.core.management.color import no_style
from django.contrib.auth.models import User
from core.models import EvaluationDataset, EvaluationResult


DESKTOP = Path.home() / "Desktop"

DATASET_CSV = DESKTOP / "evalguard_datasets.csv"
EVALUATION_CSV = DESKTOP / "evalguard_evaluations.csv"

DATASET_ID_MAP = {
    1: 3,
    2: 4,
}


def parse_datetime(value):
    return datetime.fromisoformat(value) if value else None


def parse_float(value):
    return float(value) if value else None


def load_csv(path):
    if not path.exists():
        raise FileNotFoundError(f"Missing file: {path}")

    with path.open("r", encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def main():
    apply_changes = "--apply" in sys.argv

    datasets = load_csv(DATASET_CSV)
    evaluations = load_csv(EVALUATION_CSV)

    if len(datasets) != 2 or len(evaluations) != 17:
        raise ValueError("Unexpected CSV record counts. Migration stopped.")

    print("Checking production database...")

    user = User.objects.filter(username="hemanth").first()

    if not user or user.id != 1:
        raise ValueError("Production user mapping does not match.")

    if EvaluationDataset.objects.count() != 1:
        raise ValueError("Unexpected production dataset count.")

    existing = EvaluationDataset.objects.filter(id=2).first()

    if not existing or existing.question != "hello":
        raise ValueError("Existing production dataset does not match.")

    if EvaluationResult.objects.exists():
        raise ValueError("Production already contains evaluations.")

    for new_id in DATASET_ID_MAP.values():
        if EvaluationDataset.objects.filter(id=new_id).exists():
            raise ValueError(f"Dataset ID {new_id} is already occupied.")

    dataset_objects = []

    for row in datasets:
        old_id = int(row["id"])
        new_id = DATASET_ID_MAP[old_id]

        old_user_id = row["user_id"].strip()

        if old_user_id:
            if int(old_user_id) != 1:
                raise ValueError("Unexpected original user ID.")
            owner = user
        else:
            owner = None

        dataset_objects.append(
            EvaluationDataset(
                id=new_id,
                user=owner,
                question=row["question"],
                expected_answer=row["expected_answer"],
                created_at=parse_datetime(row["created_at"]),
            )
        )

    evaluation_objects = []

    for row in evaluations:
        old_dataset_id = int(row["dataset_id"])

        if old_dataset_id not in DATASET_ID_MAP:
            raise ValueError("Evaluation references an unknown dataset.")

        evaluation_objects.append(
            EvaluationResult(
                id=int(row["id"]),
                dataset_id=DATASET_ID_MAP[old_dataset_id],
                generated_answer=row["generated_answer"],
                ai_reasoning=row["ai_reasoning"] or None,
                correctness_score=parse_float(row["correctness_score"]),
                relevance_score=parse_float(row["relevance_score"]),
                faithfulness_score=parse_float(row["faithfulness_score"]),
                completeness_score=parse_float(row["completeness_score"]),
                overall_score=parse_float(row["overall_score"]),
                created_at=parse_datetime(row["created_at"]),
            )
        )

    print("\nMigration preview:")
    print("Datasets to import:", len(dataset_objects))
    print("Evaluations to import:", len(evaluation_objects))
    print("Dataset ID mapping:", DATASET_ID_MAP)
    print("Evaluation IDs: 1 to 17")
    print("Existing Neon dataset ID 2 will remain unchanged.")

    if not apply_changes:
        print("\nDRY RUN SUCCESSFUL. No database records were changed.")
        print("Run with --apply only after reviewing this preview.")
        return

    with transaction.atomic():
        EvaluationDataset.objects.bulk_create(dataset_objects)
        EvaluationResult.objects.bulk_create(evaluation_objects)

        # Restore original dataset timestamps
        for row in datasets:
            new_id = DATASET_ID_MAP[int(row["id"])]
            EvaluationDataset.objects.filter(id=new_id).update(
                created_at=parse_datetime(row["created_at"])
            )

        # Restore original evaluation timestamps
        for row in evaluations:
            EvaluationResult.objects.filter(id=int(row["id"])).update(
                created_at=parse_datetime(row["created_at"])
            )

        statements = connection.ops.sequence_reset_sql(
            no_style(),
            [EvaluationDataset, EvaluationResult],
        )

        with connection.cursor() as cursor:
            for statement in statements:
                cursor.execute(statement)

    print("\nMIGRATION SUCCESSFUL!")
    print("Imported datasets:", EvaluationDataset.objects.count())
    print("Imported evaluations:", EvaluationResult.objects.count())


if __name__ == "__main__":
    main()
