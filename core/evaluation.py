
import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

def calculate_similarity(expected_answer, generated_answer):

    vectorizer = TfidfVectorizer()

    vectors = vectorizer.fit_transform([
        expected_answer,
        generated_answer
    ])

    similarity = cosine_similarity(
        vectors[0:1],
        vectors[1:2]
    )[0][0]

    return float(round(similarity * 100, 2))



def calculate_keyword_coverage(expected_answer, generated_answer):

    expected_words = set(
        re.findall(r'\b[a-zA-Z0-9]+\b', expected_answer.lower())
    )

    generated_words = set(
        re.findall(r'\b[a-zA-Z0-9]+\b', generated_answer.lower())
    )

    # Remove common English words
    expected_keywords = expected_words - ENGLISH_STOP_WORDS
    generated_keywords = generated_words - ENGLISH_STOP_WORDS

    if not expected_keywords:
        return 0.0

    # Find matching important keywords
    matched_keywords = expected_keywords.intersection(
        generated_keywords
    )

    coverage = len(matched_keywords) / len(expected_keywords)

    return round(coverage * 100, 2)




def evaluate_answer(expected_answer, generated_answer):

    similarity_score = calculate_similarity(
        expected_answer,
        generated_answer
    )

    keyword_score = calculate_keyword_coverage(
        expected_answer,
        generated_answer
    )

    relevance_score = calculate_relevance(
        expected_answer,
        generated_answer
    )

    completeness_score = calculate_completeness(
        expected_answer,
        generated_answer
    )

    overall_score = round(
        (similarity_score * 0.3) +
        (relevance_score * 0.3) +
        (completeness_score * 0.4),
        2
    )

    return {
        "similarity_score": similarity_score,
        "keyword_coverage": keyword_score,
        "relevance_score": relevance_score,
        "completeness_score": completeness_score,
        "overall_score": float(overall_score)
    }


def calculate_completeness(expected_answer, generated_answer):

    return calculate_keyword_coverage(
        expected_answer,
        generated_answer
    )


def calculate_relevance(expected_answer, generated_answer):

    similarity_score = calculate_similarity(
        expected_answer,
        generated_answer
    )

    keyword_score = calculate_keyword_coverage(
        expected_answer,
        generated_answer
    )

    relevance_score = (
        similarity_score * 0.7
        + keyword_score * 0.3
    )

    return float(round(relevance_score, 2))


