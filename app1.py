from flask import Flask, request, jsonify
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from flask_cors import CORS


app = Flask(__name__)

CORS(app, resources={r"/*": {"origins": "*"}})

# Load dataset
data = pd.read_csv("phishing_site_urls.csv")
data["Label"] = data["Label"].map({"good": 0, "bad": 1})

# Train model
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(data["URL"])
y = data["Label"]

model = LogisticRegression(max_iter=1000)
model.fit(X, y)

# API route
from flask_cors import cross_origin

@app.route("/predict", methods=["POST"])
@cross_origin()
def predict():
    url = request.json["url"]
    url_vec = vectorizer.transform([url])
    pred = model.predict(url_vec)[0]
    
    return jsonify({"ml_result": int(pred)})

if __name__ == "__main__":
    app.run(debug=True)



