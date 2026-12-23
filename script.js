const GITHUB_USER = "HilarioMartinezDev";
const CACHE_KEY = `gh_repos_${GITHUB_USER}_portfolio_v3`;
const CACHE_TTL_MS = 1000 * 60 * 15;

// Agrega aquí nombres exactos de repos que no quieras mostrar en la vitrina
const HIDDEN_REPOS = [];

// Repos que NO deben mostrar "Abrir demo" (solo "Ver código")
const NO_DEMO_REPOS = new Set([
    "sistema-contable-hielo",
    "python-api-tickets-soporte"
]);

// Configura títulos, descripciones y URLs públicas para mostrar "Abrir demo"
const PROJECT_OVERRIDES = {
    "MiPortafolio": {
        featured: true,
        title: "MiPortafolio",
        demoUrl: "https://HilarioMartinezDev.github.io/MiPortafolio/#inicio",
        summary: "Portafolio web estático publicado en GitHub Pages con carga dinámica de repositorios."
    },
    "sistema-contable-hielo": {
        featured: true,
        title: "Sistema Contable Hielo",
        demoUrl: "",
        summary: "Sistema contable con FastAPI, Uvicorn y SQLite."
    },
    "python-api-tickets-soporte": {
        featured: true,
        title: "API REST de Tickets de Soporte",
        demoUrl: "",
        summary: "API REST de tickets de soporte técnico con FastAPI y SQLite."
    },
    "tienda-electronica": {
        featured: true,
        title: "Tienda Electrónica",
        demoUrl: "", // Pon aquí tu URL de GitHub Pages cuando la publiques
        summary: "Tienda estática de productos electrónicos con filtros, búsqueda y carrito en localStorage."
    }
};

function normalizeUrl(url) {
    if (typeof url !== "string") return "";
    const clean = url.trim();
    if (!clean || clean.includes("TU-")) return "";
    return clean;
}

function renderProjects(repos, filter = "all") {
    const grid = document.getElementById("grid-proyectos");
    if (!grid) return;

    const filtered = repos.filter((repo) => {
        if (filter === "all") return true;
        return (repo.language || "").toLowerCase() === filter.toLowerCase();
    });

    if (!filtered.length) {
        grid.innerHTML = "<p>No hay repositorios públicos para este filtro.</p>";
        return;
    }

    grid.innerHTML = filtered.map((repo, index) => {
        const repoKey = repo.name.toLowerCase();
        const ov = PROJECT_OVERRIDES[repo.name] || {};
        const num = String(index + 1).padStart(2, "0");
        const title = ov.title || repo.name.replace(/[-_]/g, " ");
        const desc = ov.summary || repo.description || "Repositorio público en GitHub.";

        const allowDemo = !NO_DEMO_REPOS.has(repoKey);
        const overrideUrl = normalizeUrl(ov.demoUrl);
        const homepageUrl = normalizeUrl(repo.homepage);
        const demoUrl = allowDemo ? (overrideUrl || homepageUrl) : "";

        const actionButton = demoUrl
            ? `<a href="${demoUrl}" target="_blank" rel="noopener noreferrer" class="btn-demo">Abrir demo</a>`
            : "";

        return `
            <article class="project-card">
                <div class="project-meta">
                    <div class="project-number">${num}</div>
                    <span class="project-lang">${repo.language || "Repo"}</span>
                </div>
                <h3>${title}</h3>
                <p>${desc}</p>
                <div class="project-actions">
                    ${actionButton}
                    <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="btn-repo">Ver código</a>
                </div>
            </article>
        `;
    }).join("");
}

async function loadPortfolioProjects() {
    const grid = document.getElementById("grid-proyectos");
    if (!grid) return [];

    try {
        const cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
            const cached = JSON.parse(cachedRaw);
            if (Date.now() - cached.timestamp < CACHE_TTL_MS && Array.isArray(cached.data)) {
                renderProjects(cached.data);
                return cached.data;
            }
        }
    } catch (_) {
        // Ignora errores de almacenamiento del navegador
    }

    try {
        const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`);
        if (!res.ok) throw new Error("Error consultando GitHub");
        const rawRepos = await res.json();

        const hiddenSet = new Set(HIDDEN_REPOS.map((n) => n.toLowerCase()));
        const repos = rawRepos
            .filter((r) => !r.fork && !r.archived && !hiddenSet.has(r.name.toLowerCase()))
            .sort((a, b) => {
                const aFeat = PROJECT_OVERRIDES[a.name]?.featured ? 1 : 0;
                const bFeat = PROJECT_OVERRIDES[b.name]?.featured ? 1 : 0;
                if (aFeat !== bFeat) return bFeat - aFeat;
                return new Date(b.updated_at) - new Date(a.updated_at);
            });

        try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: repos }));
        } catch (_) {
            // Ignora errores de cuota
        }

        renderProjects(repos);
        return repos;
    } catch (err) {
        grid.innerHTML = `<p>No se pudieron cargar los proyectos en este momento. <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener noreferrer">Ver en GitHub</a>.</p>`;
        return [];
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    const repos = await loadPortfolioProjects();
    document.querySelectorAll(".proyectos-toolbar button").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".proyectos-toolbar button").forEach((b) => b.classList.remove("activo"));
            btn.classList.add("activo");
            renderProjects(repos, btn.dataset.filter);
        });
    });
});