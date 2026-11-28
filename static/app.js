const ALLERGEN_GUIDE = [
    {
        name: "Peanut",
        value: "peanut",
        level: "Severe: Anaphylaxis Risk",
        badgeClass: "severe",
        info: "Can trigger rapid, life-threatening airway swelling even from trace cross-contamination. Often hidden in satay sauces, baked goods, and chili."
    },
    {
        name: "Celiac / Gluten",
        value: "gluten",
        level: "Autoimmune: Strict Avoid",
        badgeClass: "autoimmune",
        info: "Triggers an autoimmune reaction that damages the small intestine lining. Found in soy sauce, malt vinegar, gravies, and spice blends."
    },
    {
        name: "Dairy (Milk)",
        value: "dairy",
        level: "Moderate / Intolerance",
        badgeClass: "moderate",
        info: "Milk protein allergy differs from lactose intolerance. Found in whey powder, ghee, creamy soups, and deli meats"
    },
    {
        name: "Shellfish",
        value: "shellfish",
        level: "Severe: Anaphylaxis Risk",
        badgeClass: "severe",
        info: "Includes shrimp, crab, and lobster. Can cause severe reaction through cooking steam or shared fryers. Found in fish stocks and Caesar dressing."
    },
    {
        name: "Egg",
        value: "egg",
        level: "Moderate Allergy",
        badgeClass: "moderate",
        info: "Reaction to proteins in egg whites or yolks. Found in mayonnaise, fresh pasta, meringue, and pastry glazes."
    }
];

let currentRecipes =[];

function renderAllergenGuide() {
    const guideGrid = document.getElementById("guide-grid");
    guideGrid.innerHTML = ALLERGEN_GUIDE.map((item) => `
        <article class="card guide-card">
            <h3>${item.name}</h3>
            <span class="badge ${item.badgeClass}">${item.level}</span>
            <p>${item.info}</p>
            <button type="button" onclick="applyAllergenFilter('${item.value}')">Exclude From Search</button>
        </article>
    `).join("");
}

function applyAllergenFilter(allergenValue) {
    const checkbox = document.querySelector(`input[name="allergen"][value="${allergenValue}"]`);
    if (checkbox) {
        checkbox.checked = true;
        document.getElementById("search-form").scrollIntoView({ behavior: "smooth" });
    }
}

document.addEventListener("DOMContentLoaded", renderAllergenGuide);

function showStatus(message, type = "info") {
    const banner = document.getElementById("status-message");
    banner.textContent = message;
    banner.className = `status-banner ${type}`;
}

function hideStatus() {
    const banner = document.getElementById("status-message");
    banner.className = "status-banner hidden";
}

function renderRecipes() {
    const grid = document.getElementById("recipes-grid");
    const filterText = document.getElementById("local-filter").value.trim().toLowerCase();
    const sortBy = document.getElementById("sort-select").value;

    let filtered = currentRecipes.filter((recipe) =>
        recipe.title.toLowerCase().includes(filterText)
    );

    if (sortBy === "calories-asc") {
        filtered.sort((a, b) => a.calories - b.calories);
    }   else if (sortBy === "protein-desc") {
        filtered.sort((a, b) => b.protein - a.protein);
    }   else if (sortBy === "time-asc") {
        filtered.sort((a, b) => a.readyInMinutes - b.readyInMinutes);
    }

    if (filtered.length === 0) {
        grid.innerHTML = "";
        showStatus("No loaded recipes match that title filter.", "info");
        return;
    }

    hideStatus();
    grid.innerHTML = filtered.map((recipe) => `
        <article class="card recipe-card">
            <img src="${recipe.image}" alt="${recipe.title}" />
            <h3>${recipe.title}</h3>
            <div class="meta-badges">
                <span class="badge">${Math.round(recipe.calories)} kcal</span>
                <span class="badge">${Math.round(recipe.protein)}g Protein</span>
                <span class="badge">${recipe.readyInMinutes} mins</span>
            </div>
            <a class="recipe-link" href="${recipe.sourceUrl}" target="_blank" rel="noopener">View Full Recipe &rarr;</a>
        </article>
    `).join("");
}

async function handleSearch(event) {
    event.preventDefault();
    const query = document.getElementById("query-input").value.trim();
    const diet = document.getElementById("diet-select").value;
    const customExclude = document.getElementById("exclude-input").value.trim();

    const checkedAllergens = Array.from(
        document.querySelectorAll('input[name="allergen"]:checked')
    ).map((box) => box.value);

    const params = new URLSearchParams({
        query,
        diet,
        intolerances: checkedAllergens.join(","),
        excludeIngredients: customExclude
    });

    showStatus("Searching safe meals...", "info");
    document.getElementById("recipes-grid").innerHTML = "";

    try {
        const response = await fetch(`/api/recipes?${params.toString()}`);
        const text = await response.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            throw new Error("Server returned an unexpected response. Please try again.");
        }

        if (!response.ok) {
            throw new Error(data.error || "Failed to fetch recipes.");
        }

        currentRecipes = data.recipes || [];
        if (currentRecipes.length === 0) {
            document.getElementById("toolbar").classList.add("hidden");
            showStatus("No safe recipes found matching all your exclusions.", "error");
            return;
        }

        document.getElementById("toolbar").classList.remove("hidden");
        renderRecipes();
    }   catch (error) {
        document.getElementById("toolbar").classList.add("hidden");
        showStatus(error.message, "error");
    }
}

document.getElementById("search-form").addEventListener("submit", handleSearch);
document.getElementById("local-filter").addEventListener("input", renderRecipes);
document.getElementById("sort-select").addEventListener("change", renderRecipes);