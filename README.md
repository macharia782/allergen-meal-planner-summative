# SafePlate - Allergen-Conscious Recipe and Nutrition Finder

Safeplate is a full-stack web application that helps chefs, families, event organizers, and individuals manage food allergies or dietary intolerances discover safe, varied recipes, varies recipes with transparent nutritional information. Deployed across two load-balanced Ubuntu servers behing HAProxy, SafePlate filters out both major allergens and uncommon triggers upfront while protecting API credentials through a Python Flask backend proxy.

- **Live Site:** `http://macharia.tech/safeplate/`
- **Demo Video:** 
- **Credentials:** None required. SafePlate requires no user login, and the Spoonacular API key is secured server-side via environment variables.

---

## Why SafePlate? (My Inspiration & Real-World Need)

SafePlate was inspired by my year working as a kitchen assistant to a head chef preparing meals and catering for guests at a charity organization. At almost every meal service or event, at least two guests had serious food allergies or intolerances that required us to modify dishes to keep them safe. Before that role, I had never heard of the majority of those allergens. Preparing food for guests with severe severities such as celiac disease required dedicated training because even a minor ingredient oversight carries serious health consequences. Because of that liability and it's legal implications, many organizations simply ask guests with severe allergies to bring their own food rather than risk preparing a meal for them. Even in kitchen willing to accommodate, chefs often struggle to come up with varies, enjoyable dished within strict ingredient limit, leaving guests eating the same repetitive meals over and over.
**SafePlate bridges that gap.** Whether you are a chef, a family member cooking at home, an event organizer, or someone managing your own allergies, SafePlate lets you exclude both major allergens and uncommon triggers, turning restrictive ingredient lists into fast, varied, and genuinely enjoyable meal options while keeping nutritional values transparents.

### Broader Public Health Context

- **Global & U.S. Burden:** Over **33 million** people in the US (roughly 1 in 10 adults and 1 in 13 children) and **4.3%** of the global population live with food allergies, with **40% of allergic children** reacting to more than one food.
- **Regional African Data:** Clinical studies across West Africa show **3%-5%** confirmed food allergy prevalence (up to **19%** self-reported), South African data (SAFFA) shows a **5x higher** rate in urban children compared to rural areas (**2.5% vs. 0.5%**), and research at Aga Khan University Hospital in Nairobi highlights that **fewer than 50%** of reported childhood food allergies recieve a formal diagnosis, making accessible allergen-filtering like SafePlate vital alongside clinical care.

---

## Key Featured

- **Multi-Allergen Exclusion Engine:** Exclude any combination of 10 major food allergens (*Peanut, Tree Nut, Dairy, Egg, Gluten, Wheat, Soy, Shellfish, Seafood, Sesame*) alongside custom comma-separated triggers (*e.g., garlic, kiwi, avocado).
- **Dietary & Keyword Search:** Search recipes by dish or ingredient while applying dietary filters (*Gluten Free(Celiac Safe), Vegan, Vegeterian*)
- **Interactive Allergen & Intolerance Severity Guide:** Guidance distinguishing high-risk anaphylactic triggers (*Peanut, Shellfish*), autoimmune triggers (*Celiac/Gluten*), and moderate allergies or intolerances (*Dairy,Egg*), complete with one-click **Exclude from Search** buttons that automatically check the corresponding allergen filter.
- **Filtering & Sorting:** Instant keyword filtering across loaded recipe titles and dynamic sorting by relevance, lowest calories, highest protein, or fastest preparation time.
- **Allergen Safety Disclaimer:** Clear upfront guidance reminding users to verify source ingredient labels for cross-contamination risks.
- **Secure Backend API Proxy:** All external requests to Spoonacular are routed through a Python Flask backend so API credentials never touch the browswer.
- **Comprehensive Error Handling:** Clear user feedback for empty queries(`400`), missing server API keys (`500`), Spoonacular quota limits (`429`), upstream network or timeout errors (`502`), and unexpected non-JSON server responses.

---

## Tech Stack & Architecture

- **Backend:** Python 3, Flask, Requests, `python-dotenv`, Gunicorn
- **Frontend:** Semantic HTML5, CSS3, Vanilla JavaScript 
- **External API:** Spoonacular Food API (`/recipes/complexSearch`)
- **Production Infrastructure** HAProxy load balancer (`7333-lb-01`) routing traffic to two Ubuntu 20.04 web servers (`7333-web-01`, `7333-web-02`) running Nginx and Gunicorn

```text
Client Browser
      │
      ▼
HAProxy Load Balancer (7333-lb-01: 18.133.78.125 / macharia.tech)
      ├──► Nginx + Gunicorn + Flask (7333-web-01: 16.60.135.81) ──► Spoonacular API
      └──► Nginx + Gunicorn + Flask (7333-web-02: 13.40.165.28) ──► Spoonacular API

## Project Structure
allergen-meal-planner-summative/
├── app.py                  # Flask backend server and /api/recipes proxy endpoint
├── requirements.txt        # Python dependencies (Flask, requests, python-dotenv, gunicorn)
├── .env.example            # Template for environment variables
├── .gitignore              # Excludes .env, venv, and __pycache__
├──  README.md              # Project documentation, setup, and deployment proof
└── static/
    ├── index.html          # Main application layout, safety banner, severity guide, and footer
    ├── style.css           # Responsive card grid, severity badges, and theme styling
    ├── app.js              # Backend API calls, client-side filtering/sorting, and DOM rendering
```

---

## Local Setup & Execution

1. **Clone the repo:**
   ```bash 
   git clone https://github.com/macharia782/allergen-meal-planner-summative.git
   cd allergen-meal-planner-summative
   ```

2. **Create and activate a virtual environment:**
    -**Windows (Git Bash):**
    ```bash
    python -m venv venv
    source venv/Scripts/activate
    ```

    - **Linux / macOS**
    ```bash 
    python3 -m venv venv
    source venv/bin/activate
    ```

3. **Install dependencies**
    ```bash
    pip install -r requirements.txt
    ```

4. **Configure environment variables:**
    Create a `.env` file in the project root (excluded from Git via `gitignore`):
    ```env
    SPOONACULAR_API_KEY= (your API key)
    ```

5. ***Start the local Flask server:**
    ```bash
    python app.py
    ```
    Open  `http://127.0.0.1.5000` in your browser.

---

## Production Deployment

SafePlate runs on two Ubuntu 20.04 web servers behind a HAProxy load balanceer:

| Server | Role | IP Address / Domain |
| :--- | :--- | :--- |
| `7333-web-01` | Web Server (Nginx + Gunicorn + Flask) | `16.60.135.81` |
| `7333-web-02` | Web Server (Nginx + Gunicorn + Flask) | `13.40.165.28` |
| `7333-lb-01` | Load Balancer (HAProxy) | `18.133.78.125` (`macharia.tech`) |

### 1. Web Servers (`7333-web-01` and `7333-web-02`)

Both servers already host a default Nginx configuration from earlier system engineering labs (including custom 404 pages, redirects, and an `X- Served-By` response header). To preserve that existing setup, SafePlate runs via Gunicorn on `127.0.0.1:5000` and is routed under `/safeplate/` through an Nginx `location` block:

1. Clone the repository into `/var/www/safeplate`, create a Python virtual environment, install `requirements.txt`, and create `/var/www/safeplate/.env` with `SPOONACULAR_API_KEY`.
2. Run Gunicorn as a `systemd` service (`safeplate.service`):
```bash
gunicorn --workers 3 --bind 127.0.0.1.5000 app:app
```
3. Configure Nginx to proxy `/safeplate/` requests to Gunicorn while preserving the server's `X-Served-By` header:
```nginx
location = /safeplate { return 301/safeplate/; }
location /safeplate/ {
    proxy_pass http://127.0.0.1.5000/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    add_header X-Served-By $hostname always;
}
```

### 2. Load Balancer (`7333-lb-01`)

HAProxy on `7333-lb-01` distributes incoming HTTP traffic across both web nodes using **round-robin** scheduling with active health checks:

```haproxy
frontend http_front
    bind *:80
    default_backend safeplate_backend

backend safeplate_backend
    balance roundrobin
    server 7333-web-01 16.60.135.81.80 check
    server 7333-web-02 13.40.165.28.80 check
```

---

## Load Balancer Verification & Failover Testing

Sending consecutive HTTP requests through `7333-lb-01` confirms `200 OK` resonses alternating cleanly between `7333-web-01` and `7333-web-02`:

```text 
# Paste actutal curl -sI output from 7333-lb-01 after deployment
```

### Failover Verification

Stopping Nginx/Gunicorn on `7333-web-01` automatically routes 100% of traffic to `7333-web-02` with zero downtime; restarting `7333-web-01` restores round-robin balancing:

```text
#Paste actual failover output after deployment
```

---

## Security Notes
- **Server-Side API Key Protection:**  `SPOONACULAR_API_KEY` is stored strictly in a server-side `.env` file (ignored by `.gitignore`) and injected by Flask when calling Spoonacular never exposed in client-side Javascript or Git history.
- **JSON Validation & Safe Banner Rendering:** Status and error messages are written via `textContent`, and `static/app.js` validates raw response text before parsing JSON so malformed upstream responses never crash the UI.
- **Isolated Repository Files:** Nginx proxies only application routes and static assets, preventing public access to `.env`, `venv/`, or `.git/`.

---

### Challenges & How I Solved Them

- **Protecting the Spoonacular API Key:** Calling Spoonacular directly from frontend JavaScript would have exposed the API key in browser developer tools and Github. I built a lightweight Flask backend proxy (`/api/recipes`) that validates incoming query parameters, attaches the secret key from `.env`, and normalizes error status codes before returning clean JSON to the frontend.
- **Handling API Qouta & Upstream Failures Gracefully:**  Free-tier Spoonacular quotas(`HTTP 402`) or network timeouts can break a naive frontend. I mapped upstream status codes in `app.py` (`402` -> `429` rate-limit guidance, `RequestException` -> `502` connection error) and added response text validation in `static/app.js` so users always receive actionable feedback.
- **Preserving Existing Web Server Configurations During Deployment:** Because `7333-web-01` and `7333-web-02` already ran default Nginx sites with custom `404` pages and `X-Served-By` headers, overwriting `/etc/nginx/sites-available-default` would have broken earlier lab work. Routing SafePlate under `/safeplate/` via a dedicated `location` block kept existing routes intact while serving the Flask app cleanly.

---

API 

- **Spoonacular FOOD API:** Recipe search, diertary filtering, allergen/ingredient exclusions, and nutritional metadata are powered by the [Spoonacular Food API] (https://spoonacular.com/food-api).


## Author
**Joy Macharia** 




