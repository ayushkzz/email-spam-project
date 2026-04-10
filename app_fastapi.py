# app_fastapi.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pickle
import string
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
import uvicorn

# Initialize app
app = FastAPI(title="Spam Email Classifier API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You can specify your React URL here
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model & vectorizer
with open("best_spam_model.pkl", "rb") as f:
    model = pickle.load(f)
with open("tfidf_vectorizer.pkl", "rb") as f:
    vectorizer = pickle.load(f)

nltk.download("stopwords", quiet=True)
nltk.download("wordnet", quiet=True)

# Schema
class EmailInput(BaseModel):
    text: str

# Preprocess
def preprocess_text(text):
    text = text.lower()
    text = "".join([c for c in text if c not in string.punctuation])
    words = text.split()
    words = [w for w in words if w not in stopwords.words("english")]
    lemmatizer = WordNetLemmatizer()
    words = [lemmatizer.lemmatize(w) for w in words]
    return " ".join(words)

@app.post("/predict")
def predict_email(data: EmailInput):
    text = preprocess_text(data.text)
    vectorized = vectorizer.transform([text])
    prediction = model.predict(vectorized)[0]
    label = "Spam" if prediction == 1 else "Ham"
    return {"prediction": label}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
