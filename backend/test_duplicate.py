
from types import SimpleNamespace

from app.services.duplicate_service import (
    compare_cv_with_existing
)


# Existing CV document
existing_cv = SimpleNamespace(
    id=1,
    candidate_id=1,
    original_filename="candidate1.pdf",
    extracted_text="""
    John Smith
    Python Java SQL React
    Software Developer
    BSc Computer Science
    Experience in web development
    Database management
    """
)


# New CV with very similar content
new_cv_text = """
John Smith
Python Java SQL React
Software Developer
BSc Computer Science
Experience in web development
Database management
"""


# Compare the CVs
result = compare_cv_with_existing(
    new_text=new_cv_text,
    existing_documents=[existing_cv],
    threshold=0.80
)


print("\nDUPLICATE DETECTION RESULT")
print("--------------------------")

print("Is Duplicate:", result["is_duplicate"])

print("Highest Similarity:",
      result["highest_similarity"], "%")

print("\nMatches:")

for match in result["matches"]:
    print(match)
