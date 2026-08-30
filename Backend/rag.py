import json
import re
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent

with open(
    BASE_DIR / "knowledge_base.json",
    "r",
    encoding="utf-8"
) as file:

    KNOWLEDGE_BASE = json.load(file)


def tokenize(text):

    return set(
        re.findall(
            r"\b[a-zA-Z0-9]+\b",
            text.lower()
        )
    )


def retrieve_documents(
    query,
    category,
    top_k=3
):

    query_words = tokenize(query)

    results = []

    for document in KNOWLEDGE_BASE:

        if document["category"] != category:
            continue

        document_text = (
            document["question"]
            + " "
            + document["answer"]
        )

        document_words = tokenize(
            document_text
        )

        overlap = (
            query_words &
            document_words
        )

        score = len(overlap)

        if score > 0:

            results.append({
                "document": document,
                "score": score
            })

    results.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    return results[:top_k]