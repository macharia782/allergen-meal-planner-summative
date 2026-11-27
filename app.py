import os
import requests
from flask import Flask, jsonify, request, send_from_directory
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder="static")
SPOONACULAR_URL = "https://api.spoonacular.com/recipes/complexSearch"


def extract_nutrient(nutrients, target_name):
    for item in nutrients:
        if item.get("name", "").lower() == target_name.lower():
            return item.get("amount, 0")
    return 0

@app.route("/")
def index():
    return send_from_directory("static", "index.html")

@app.route("/api/recipes")
def get_recipes():
    api_key = os.getenv("SPOONACULAR_API_KEY")
    if not api_key:
        return jsonify({"error": "Server API key is not configured."}), 500

    query = request.args.get("query", "").strip()
    if not query:
        return jsonify({"error": "Please enter an ingredient or meal to search"}), 400

    params = {
        "apiKey": api_key,
        "query": query,
        "diet": request.args.get("diet", "").strip(),
        "intolerances": request.args.get("intolerances", "").strip(),
        "excludeIngredients": request.args.get("excludeIngredients", "").strip(),
        "addRecipeNutrition": "true",
        "number": 9
    }

    try:
        response = requests.get(SPOONACULAR_URL, params=params, timeout=10)
        if response.status_code == 402:
            return jsonify({"error": "Daily Spoonacular API quota reached. Try again later."}), 429
        response.raise_for_status()
        data = response.json()
    except requests.RequestException:
        return jsonify({"error": "Unable to reach the recipe service right now."}), 502

    recipes = []
    for item in data.get("results", []):
        nutrients = item.get("nutrition", {}).get("nutrients", [])
        recipes.append({
            "title": item.get("title", "Untitled Recipe"),
            "image": item.get("image", ""),
            "readyInMinutes": item.get("readyInMinutes", 0),
            "sourceUrl": item.get("sourceUrl", "#"),
            "calories": extract_nutrient(nutrients, "Calories"),
            "protein": extract_nutrient(nutrients, "Protein")
        })

    return jsonify({"recipes": recipes})

if __name__ =="__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)