import re


KEYWORDS = {
    "billing": [
        "invoice",
        "payment",
        "charged",
        "charge",
        "refund",
        "billing",
        "price",
        "subscription",
        "money",
        "cost",
        "cancel subscription"
    ],

    "technical": [
        "error",
        "bug",
        "crash",
        "not working",
        "not loading",
        "loading",
        "api",
        "server",
        "technical",
        "broken",
        "failure"
    ],

    "account": [
        "login",
        "log in",
        "password",
        "account",
        "sign in",
        "access",
        "username",
        "profile",
        "email address"
    ]
}


def classify_ticket(message: str):

    text = message.lower()

    scores = {
        category: 0
        for category in KEYWORDS
    }

    for category, keywords in KEYWORDS.items():

        for keyword in keywords:

            if keyword in text:
                scores[category] += 1

    best_category = max(
        scores,
        key=scores.get
    )

    best_score = scores[best_category]

    total_score = sum(scores.values())

    if total_score == 0:

        return {
            "category": "out_of_scope",
            "confidence": 0.20,
            "scores": scores
        }

    confidence = (
        best_score / total_score
    )

    # Minimum confidence
    confidence = 0.50 + (
        confidence * 0.45
    )

    confidence = min(
        confidence,
        0.95
    )

    return {
        "category": best_category,
        "confidence": round(confidence, 2),
        "scores": scores
    }