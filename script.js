
const projectsContainer = document.getElementById("projects-container");
const projectsMessage = document.getElementById("projects-message");

const searchInput = document.getElementById("search-input");
const languageFilter = document.getElementById("language-filter");
const sortSelect = document.getElementById("sort-select");

const studiesForm = document.getElementById("studies-form");
const institutionInput = document.getElementById("institution-input");
const periodInput = document.getElementById("period-input");
const descriptionInput = document.getElementById("description-input");
const studiesContainer = document.getElementById("studies-container");

const navigationButtons = document.querySelectorAll("[data-section]");
const pageSections = document.querySelectorAll(".page-section");

searchInput.addEventListener("input", filterProjects);
languageFilter.addEventListener("change", filterProjects);
sortSelect.addEventListener("change", filterProjects);

navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        const targetSection = button.dataset.section;
        pageSections.forEach(section => {
            section.classList.remove("active");
        });
        document.getElementById(targetSection).classList.add("active");
        navigationButtons.forEach(navButton => {
            navButton.classList.remove("nav-link-active");
            navButton.classList.add("nav-link");
        });
        button.classList.remove("nav-link");
        button.classList.add("nav-link-active");
    });
});

const username = "mvriusss";
const api = `https://api.github.com/users/${username}/repos`;
let projects = [];

///------PROJECTS-------

async function extractProjects() {
    projectsMessage.textContent = "Loading projects...";

    try {
        const raspuns = await fetch(api);
    if (raspuns.ok == false)
        throw new Error(`Error API`);
    const data = await raspuns.json();
    projects = data;
    populateLanguageFilter();
    filterProjects();
    projectsMessage.textContent = `Found ${projects.length} projects`;
    }
    catch (error) {
        console.error("Error extracting projects:",error);
        projectsMessage.textContent = "Could not load projects.";
    }
}

function loadProjects(projectList) {
    projectsContainer.textContent = "";
    projectList.forEach(project => {
        const card = document.createElement("div");
        card.classList.add("project-card");
        const title = document.createElement("h3");
        title.textContent = project.name;
        const description = document.createElement("p");
        if (project.description == null) description.textContent = "No description";
            else description.textContent = project.description;
        const stars = document.createElement("p");
        stars.textContent = `${project.stargazers_count} stars`;
        const link = document.createElement("a");
        link.textContent = "View on GitHub";
        link.href = project.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.append(title,description,stars,link);
        projectsContainer.append(card);
    });
}

function populateLanguageFilter() {
    const aux = projects.map(project => project.language);
    const languages = aux.filter(language => language !== null);
    const unique = [...new Set(languages)];
    unique.forEach(language => {
        const option = document.createElement("option");
        option.value = language;
        option.textContent = language;
        languageFilter.append(option);
    })
    console.log(languages);
}

function filterProjects() {
    const search = searchInput.value.toLowerCase().trim();
    const selectedLanguage = languageFilter.value;
    let filteredProjects = projects.filter(project => {
        const matchName = project.name.toLowerCase().includes(search);
        let matchLang = true;
        if (selectedLanguage !== "All") 
            matchLang = project.language === selectedLanguage;
        return matchName && matchLang;
    });
    filteredProjects.sort((a,b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        if (sortSelect.value === "newest") 
            return dateB - dateA;
        else return dateA - dateB;
    });
    loadProjects(filteredProjects);
    projectsMessage.textContent = `Showing ${filteredProjects.length} of ${projects.length} projects.`;
}

extractProjects();

///--------STUDIES----------

let studies = [];

function showStudies() {
    studiesContainer.textContent = "";
    studies.forEach((study, index) => {
        const card = document.createElement("div");
        card.classList.add("study-card");
        const institution = document.createElement("h3");
        institution.textContent = study.institution;
        const period = document.createElement("p");
        period.textContent = study.period;
        const description = document.createElement("p");
        description.textContent = study.description;
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            studies.splice(index, 1);
            localStorage.setItem("studies", JSON.stringify(studies));
            showStudies();
        });
        card.append(institution,period,description,deleteButton);
        studiesContainer.append(card);
    });
}

function loadStorage() {
    const savedStudies = localStorage.getItem("studies");
    if (savedStudies !== null) 
        studies = JSON.parse(savedStudies);
    showStudies();
}

studiesForm.addEventListener("submit", event => {
    event.preventDefault();
    const newStudy = {
        institution : institutionInput.value,
        period : periodInput.value,
        description : descriptionInput.value
    };
    studies.push(newStudy);
    localStorage.setItem("studies",JSON.stringify(studies));
    showStudies();
    studiesForm.reset();
});


loadStorage();
