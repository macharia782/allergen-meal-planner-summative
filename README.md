# SafePlate - Allergen-Conscious Recipe and Nutrition Finder

SafePlate is a full-stack web application that helps chefs, families, event organizers, and individuals manage food allergies or dietary intolerances discover safe, varied recipes, varied recipes with transparent nutritional information. Deployed across two load-balanced Ubuntu servers behind HAProxy, SafePlate filters out both major allergens and uncommon triggers upfront while protecting API credentials through a Python Flask backend proxy.

- **Live Site:** [https://www.macharia.tech/safeplate/](https://www.macharia.tech/safeplate/)
- **Demo Video:** [https://youtu.be/tWQE-V8OxS4](https://youtu.be/tWQE-V8OxS4)
- **Credentials:** None required. SafePlate requires no user login, and the Spoonacular API key is secured server-side via environment variables.

---

## Why SafePlate? (My Inspiration & Real-World Need)

SafePlate was inspired by my year working as a kitchen assistant to a head chef preparing meals and catering for guests at a charity organization. At almost every meal service or event, at least two guests had serious food allergies or intolerances that required us to modify dishes to keep them safe. 
Before that role, I had never heard of the majority of those allergens. Preparing food for guests with severe allergies such as celiac disease required dedicated training because even a minor ingredient oversight carries serious health consequences. Because of that liability and its legal implications, many organizations simply ask guests with severe allergies to bring their own food rather than risk preparing a meal for them. Even in kitchens willing to accommodate, chefs often struggle to come up with varied, enjoyable dishes within strict ingredient limits, leaving guests eating the same repetitive meals over and over.
**SafePlate bridges that gap.** Whether you are a chef, a family member cooking at home, an event organizer, or someone managing your own allergies, SafePlate lets you exclude both major allergens and uncommon triggers, turning restrictive ingredient lists into fast, varied, and genuinely enjoyable meal options while keeping nutritional values transparent.

### Broader Public Health Context

- **Global & U.S. Burden:** Over **33 million** people in the US (roughly 1 in 10 adults and 1 in 13 children) and **4.3%** of the global population live with food allergies, with **40% of allergic children** reacting to more than one food.
- **Regional African Data:** Clinical studies across West Africa show **3%-5%** confirmed food allergy prevalence (up to **19%** self-reported), South African data (SAFFA) shows a **5x higher** rate in urban children compared to rural areas (**2.5% vs. 0.5%**), and research at Aga Khan University Hospital in Nairobi highlights that **fewer than 50%** of reported childhood food allergies receive a formal diagnosis, making accessible allergen-filtering like SafePlate vital alongside clinical care.

---

## Key Features

- **Multi-Allergen Exclusion Engine:** Exclude any combination of 10 major food allergens (*Peanut, Tree Nut, Dairy, Egg, Gluten, Wheat, Soy, Shellfish, Seafood, Sesame*) alongside custom comma-separated triggers (*e.g., garlic, kiwi, avocado*).
- **Dietary & Keyword Search:** Search recipes by dish or ingredient while applying dietary filters (*Gluten Free(Celiac Safe), Vegan, Vegetarian*)
- **Interactive Allergen & Intolerance Severity Guide:** Guidance distinguishing high-risk anaphylactic triggers (*Peanut, Shellfish*), autoimmune triggers (*Celiac/Gluten*), and moderate allergies or intolerances (*Dairy,Egg*), complete with one-click **Exclude from Search** buttons that automatically check the corresponding allergen filter.
- **Filtering & Sorting:** Instant keyword filtering across loaded recipe titles and dynamic sorting by relevance, lowest calories, highest protein, or fastest preparation time.
- **Allergen Safety Disclaimer:** Clear upfront guidance reminding users to verify source ingredient labels for cross-contamination risks.
- **Secure Backend API Proxy:** All external requests to Spoonacular are routed through a Python Flask backend so API credentials never touch the browser.
- **Comprehensive Error Handling:** Clear user feedback for empty queries(`400`), missing server API keys (`500`), Spoonacular quota limits (`429`), upstream network or timeout errors (`502`), and unexpected non-JSON server responses.

---

## Tech Stack & Architecture

- **Backend:** Python 3, Flask, Requests, `python-dotenv`, Gunicorn
- **Frontend:** Semantic HTML5, CSS3, Vanilla JavaScript 
- **External API:** Spoonacular Food API (`/recipes/complexSearch`)
- **Production Infrastructure** 
    - **Load Balancer (`7333-lb-01`):** HAProxy with SSL termination (`macharia.tech`), HTTP-to-HTTPS `301` redirect, active health checks, and `roundrobin` load balancing
    - **Web Servers(`7333-web-01`) and (`7333-web-02`):** Two Ubuntu 20.04 nodes serving SafePlate via Nginx and Gunicorn.

```text
Client Browser
      │
      ▼
┌─────────────────────────────────────────┐
│  7333-lb-01 (18.133.78.125)             │
│  HAProxy — SSL Termination & RoundRobin │
└──────────────┬──────────────────────────┘
               │
       ┌───────┴───────┐
       ▼               ▼
    ┌─────────────┐ ┌─────────────┐
    │ 7333-web-01 │ │ 7333-web-02 │
    │16.60.135.81 │ │13.40.165.28 │
    │ Nginx :80   │ │ Nginx :80   │
    │      │      │ │      │      │
    │ Gunicorn    │ │ Gunicorn    │
    │ 127.0.0.1   │ │ 127.0.0.1   │
    │   :5000     │ │   :5000     │
    └──────┬──────┘ └──────┬──────┘
           └───────┬───────┘
                   ▼
        Spoonacular FOOD API 
```

---

## Project Structure
```text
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
    - **Windows (Git Bash):**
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
    Create a `.env` file in the project root (excluded from Git via `.gitignore`):
    ```bash
   echo "SPOONACULAR_API_KEY=your_spoonacular_api_key_here" > .env
   ```

5. **Start the local Flask server:**
    ```bash
    python app.py
    ```
    Open  `http://127.0.0.1:5000` in your browser.

---

## Production Deployment

SafePlate runs on two Ubuntu 20.04 web servers behind a HAProxy load balancer:

| Server | Role | IP Address / Domain |
| :--- | :--- | :--- |
| `7333-web-01` | Web Server (Nginx + Gunicorn + Flask) | `16.60.135.81` |
| `7333-web-02` | Web Server (Nginx + Gunicorn + Flask) | `13.40.165.28` |
| `7333-lb-01` | Load Balancer (HAProxy) | `18.133.78.125` (`macharia.tech`) |

### 1. Web Servers (`7333-web-01` and `7333-web-02`)

SafePlate is deployed to `/var/www/safeplate` on both Ubuntu 20.04 nodes:
- **Application Server:** Runs via Gunicorn (`3` workers on `127.0.0.1:5000`) managed by a `systemd` service (`safeplate.service`) inside a Python 3.8 virtual environment (`flask==3.0.3`), reading `SPOONACULAR_API_KEY` from a local `.env` file.
- **Reverse Proxy:** Nginx routes `/safeplate/`, `/static/`, and `/api/` requests to Gunicorn while preserving existing server routes and injecting the `X-Served-By` response header (`7333-web-01` / `7333-web-02`).

### 2. Load Balancer (`7333-lb-01`)

HAProxy on `7333-lb-01` terminates HTTPS, redirects HTTP (`:80`) to HTTPS(`:443`), and distributes traffic across both web nodes using **round-robin** scheduling with active health checks:

```haproxy
frontend holberton_frontend
    bind *:80
    bind *:443 ssl crt /etc/haproxy/certs/www.macharia.tech.pem
    mode http
    redirect scheme https code 301 if !{ ssl_fc }
    default_backend holberton_backend

backend holberton_backend
    balance roundrobin
    server 7333-web-01 16.60.135.81:80 check
    server 7333-web-02 13.40.165.28:80 check
```

---

## Load Balancer Verification & Failover Testing

Sending 6 consecutive HTTP requests through `7333-lb-01` confirms `200 OK` responses alternating cleanly between `7333-web-01` and `7333-web-02`

```text 
=== Request 1 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-01
=== Request 2 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Request 3 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-01
=== Request 4 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Request 5 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-01
=== Request 6 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
```

### Failover Verification

Stopping Nginx on `7333-web-01` (`sudo systemctl stop nginx`) triggers HAProxy's active health check to mark `7333-web-01` down and route 100% of traffic to `7333-web-02` with zero dropped requests. Restarting Nginx (`sudo systemctl start nginx`) automatically restores round-robin balancing across both nodes:

```bash
ssh -i ~/.ssh/school ubuntu@16.60.135.81 "sudo systemctl stop nginx" && sleep 7 && \
for i in {1..4}; do echo "=== Failover Request $i ==="; curl -kIs https://18.133.78.125/safeplate/ | grep -iE "HTTP/|x-served-by"; done && \
ssh -i ~/.ssh/school ubuntu@16.60.135.81 "sudo systemctl start nginx" && sleep 5 && \
for i in {1..4}; do echo "=== Recovery Request $i ==="; curl -kIs https://18.133.78.125/safeplate/ | grep -iE "HTTP/|x-served-by"; done
```

```text
=== Failover Request 1 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Failover Request 2 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Failover Request 3 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Failover Request 4 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Recovery Request 1 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Recovery Request 2 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-01
=== Recovery Request 3 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-02
=== Recovery Request 4 ===
HTTP/1.1 200 OK
x-served-by: 7333-web-01
```

---

## Security Notes
- **Server-Side API Key Protection:**  `SPOONACULAR_API_KEY` is stored strictly in a server-side `.env` file (ignored by `.gitignore`) and injected by Flask when calling Spoonacular never exposed in client-side Javascript or Git history.
- **JSON Validation & Safe Banner Rendering:** Status and error messages are written via `textContent`, and `static/app.js` validates raw response text before parsing JSON so malformed upstream responses never crash the UI.
- **Isolated Repository Files:** Nginx proxies only application routes and static assets, preventing public access to `.env`, `venv/`, or `.git/`.

---

### Challenges & How I Solved Them

- **Protecting the Spoonacular API Key:** Calling Spoonacular directly from frontend JavaScript would have exposed the API key in browser developer tools and Github. I built a lightweight Flask backend proxy (`/api/recipes`) that validates incoming query parameters, attaches the secret key from `.env`, and normalizes error status codes before returning clean JSON to the frontend.
- **Python 3.8 Compatibility on Ubuntu 20.04:** Local development initially pinned `flask==3.1.0` (which requires Python 3.9+), whereas both production EC2 instances run Ubuntu 20.04.6 LTS with Python 3.8.10. I resolved this by deploying `flask==3.0.3` inside both server virtual environments and updating `requirements.txt` to `flask>=3.0.0`.
- **Handling API Quota & Upstream Failures Gracefully:**  Free-tier Spoonacular quotas(`HTTP 402`) or network timeouts can break a naive frontend. I mapped upstream status codes in `app.py` (`402` -> `429` rate-limit guidance, `RequestException` -> `502` connection error) and added response text validation in `static/app.js` so users always receive actionable feedback.
- **Preserving Existing Web Server Configurations During Deployment:** Because `7333-web-01` and `7333-web-02` already ran default Nginx sites with custom `404` pages and `X-Served-By` headers, overwriting `/etc/nginx/sites-available/default` would have broken earlier lab work. Routing SafePlate under `/safeplate/` via a dedicated `location` block kept existing routes intact while serving the Flask app cleanly.

---

## Limitations

- **Informational Tool, Not Medical Advice:** SafePlate relies on recipe metadata and ingredient tags returned by Spoonacular, which may not capture manufacturing cross-contamination or regional ingredient variations. Users with severe allergies must always verify labels before cooking.
- **API Rate Limits:** The Spoonacular free tier enforces daily point limits; high-volume usage requires a commercial API tier or response caching layer.

---
 
## API & Resource Attribution

- **Spoonacular FOOD API:** Recipe search, dietary filtering, allergen/ingredient exclusions, and nutritional metadata are powered by the [Spoonacular Food API] (https://spoonacular.com/food-api).
- **Clinical & Public Health References:** Allergen severity classifications and prevalence statistics are informed by FDA/FALCPA major allergen standards, the [CDC National Center for Health Statistics(2026)](https://www.cdc.gov/nchs/), [Food Allergy Research &Education (FARE)](https://www.foodallergy.org/), the South African Food Sensitisation and Food Allergy (SAFFA) study, and clinical allergy research from Aga Khan University Hospital, Nairobi.
- **Open-Source Stack:** Built with Flask, Requests, `python-dotenv`, Gunicorn, Nginx, and HAProxy.


## Author
**Joy Macharia** 




