from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from classifier import classify_ticket
from rag import retrieve_documents


app = FastAPI(
    title="Supervity Customer Support AI Employee",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


CONFIDENCE_THRESHOLD = 0.70


class ChatRequest(BaseModel):

    message: str


@app.get("/")
def home():

    return {
        "status": "online",
        "application":
            "Customer Support AI Employee"
    }


@app.post("/chat")
def chat(request: ChatRequest):

    message = request.message.strip()

    if not message:

        return {
            "success": False,
            "answer":
                "Please enter your support question."
        }


    # --------------------------------
    # STEP 1: CLASSIFICATION
    # --------------------------------

    classification = classify_ticket(
        message
    )

    category = classification[
        "category"
    ]

    confidence = classification[
        "confidence"
    ]


    # --------------------------------
    # STEP 2: CONFIDENCE CHECK
    # --------------------------------

    if (
        category == "out_of_scope"
        or confidence < CONFIDENCE_THRESHOLD
    ):

        return {

            "success": True,

            "category": category,

            "confidence": confidence,

            "escalated": True,

            "answer":
                "I'm not confident enough to answer "
                "this request. I've escalated it to "
                "a human support agent.",

            "reason":
                "The system could not confidently "
                "determine the request category.",

            "sources": []
        }


    # --------------------------------
    # STEP 3: RAG RETRIEVAL
    # --------------------------------

    documents = retrieve_documents(
        message,
        category
    )


    # --------------------------------
    # STEP 4: NO SOURCE FOUND
    # --------------------------------

    if not documents:

        return {

            "success": True,

            "category": category,

            "confidence": confidence,

            "escalated": True,

            "answer":
                "I couldn't find enough information "
                "in the support knowledge base to "
                "answer this safely. I've escalated "
                "your request to a human agent.",

            "reason":
                "No relevant knowledge-base "
                "information was found.",

            "sources": []
        }


    # --------------------------------
    # STEP 5: GROUNDED ANSWER
    # --------------------------------

    best_document = documents[0]["document"]

    answer = best_document["answer"]


    sources = []

    for item in documents:

        document = item["document"]

        sources.append({

            "id": document["id"],

            "question":
                document["question"],

            "category":
                document["category"],

            "score":
                item["score"]

        })


    return {

        "success": True,

        "category": category,

        "confidence": confidence,

        "escalated": False,

        "answer": answer,

        "reason":
            "Answer retrieved from the "
            "support knowledge base.",

        "sources": sources
    }