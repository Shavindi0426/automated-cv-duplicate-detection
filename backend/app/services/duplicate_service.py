
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# Default duplicate detection threshold (80%)
DEFAULT_THRESHOLD = 0.80


def compare_cv_with_existing(
    new_text: str,
    existing_documents: list,
    threshold: float = DEFAULT_THRESHOLD
):
    """
    Compare a newly uploaded CV against existing CV documents
    using TF-IDF and Cosine Similarity.

    Returns potential duplicate documents and similarity scores.
    """

    if not new_text or not new_text.strip():
        raise ValueError("New CV text cannot be empty.")

    if not 0 <= threshold <= 1:
        raise ValueError("Threshold must be between 0 and 1.")

    # Remove documents without extracted text
    valid_documents = [
        document
        for document in existing_documents
        if document.extracted_text
        and document.extracted_text.strip()
    ]

    # No existing documents to compare
    if not valid_documents:
        return {
            "is_duplicate": False,
            "threshold": threshold,
            "highest_similarity": 0.0,
            "matches": []
        }

    # Combine new CV with existing CV documents
    documents = [new_text] + [
        document.extracted_text
        for document in valid_documents
    ]

    # Convert documents into TF-IDF vectors
    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words="english",
        ngram_range=(1, 2),
        sublinear_tf=True
    )

    try:
        tfidf_matrix = vectorizer.fit_transform(documents)

    except ValueError:
        return {
            "is_duplicate": False,
            "threshold": threshold,
            "highest_similarity": 0.0,
            "matches": []
        }

    # Calculate cosine similarity
    similarity_scores = cosine_similarity(
        tfidf_matrix[0:1],
        tfidf_matrix[1:]
    )[0]

    matches = []

    for index, score in enumerate(similarity_scores):

        similarity_percentage = round(
            float(score) * 100, 2
        )

        document = valid_documents[index]

        # Include all comparison results
        comparison = {
            "document_id": document.id,
            "candidate_id": document.candidate_id,
            "original_filename": document.original_filename,
            "similarity_score": similarity_percentage,
            "status": (
                "potential_duplicate"
                if score >= threshold
                else "not_duplicate"
            )
        }

        matches.append(comparison)

    # Sort by similarity score
    matches.sort(
        key=lambda item: item["similarity_score"],
        reverse=True
    )

    highest_similarity = (
        matches[0]["similarity_score"]
        if matches else 0.0
    )

    # Identify potential duplicates
    duplicate_matches = [
        item for item in matches
        if item["status"] == "potential_duplicate"
    ]

    return {
        "is_duplicate": len(duplicate_matches) > 0,
        "threshold": threshold,
        "highest_similarity": highest_similarity,
        "matches": duplicate_matches
    }
