/* =========================================
   PLANTÉA COLLÈGE
========================================= */


/* =========================================
   DONNÉES
========================================= */

let appData = JSON.parse(
    localStorage.getItem(
        "planteaCollegeData"
    )
) || {

    notes: [],

    devoirs: [],

    rappels: [],

    emploiDuTemps: [],

    profile: null,

    lectures: [],

    sacChecklist: {}

};


/* Sécurité */

appData.notes =
    appData.notes || [];

appData.devoirs =
    appData.devoirs || [];

appData.rappels =
    appData.rappels || [];

appData.emploiDuTemps =
    appData.emploiDuTemps || [];

appData.lectures =
    appData.lectures || [];

appData.sacChecklist =
    appData.sacChecklist || {};


/* =========================================
   SAUVEGARDE
========================================= */

function saveData() {

    localStorage.setItem(
        "planteaCollegeData",
        JSON.stringify(appData)
    );

}


/* =========================================
   NAVIGATION
========================================= */

const navButtons =
    document.querySelectorAll(
        ".nav-button"
    );

const pages =
    document.querySelectorAll(
        ".page"
    );


function navigateToPage(pageId) {

    pages.forEach(page => {

        page.classList.remove(
            "active"
        );

    });


    const selectedPage =
        document.getElementById(
            pageId
        );


    if (selectedPage) {

        selectedPage.classList.add(
            "active"
        );

    }


    navButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );

    });


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


navButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            navigateToPage(
                button.dataset.page
            );

        }
    );

});


/* Raccourcis accueil */

document
    .querySelectorAll(
        ".quick-action"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                navigateToPage(
                    button.dataset.page
                );

            }
        );

    });


/* =========================================
   MOYENNE
========================================= */

function calculateAverage() {

    if (
        appData.notes.length === 0
    ) {

        return null;

    }


    let totalPoints = 0;

    let totalCoefficients = 0;


    appData.notes.forEach(note => {

        const value =
            Number(note.value);

        const coefficient =
            Number(note.coefficient) || 1;


        if (!isNaN(value)) {

            totalPoints +=
                value * coefficient;

            totalCoefficients +=
                coefficient;

        }

    });


    if (
        totalCoefficients === 0
    ) {

        return null;

    }


    return (
        totalPoints /
        totalCoefficients
    ).toFixed(2);

}


function updateAverage() {

    const average =
        calculateAverage();


    const averageElement =
        document.getElementById(
            "average"
        );

    const bigAverage =
        document.getElementById(
            "bigAverage"
        );

    const message =
        document.getElementById(
            "averageMessage"
        );


    if (average === null) {

        if (averageElement)
            averageElement.textContent = "--";

        if (bigAverage)
            bigAverage.textContent = "--";

        if (message)
            message.textContent =
                "Ajoute tes premières notes pour commencer.";

        return;

    }


    if (averageElement)
        averageElement.textContent =
            `${average}/20`;

    if (bigAverage)
        bigAverage.textContent =
            `${average}/20`;

    if (message)
        message.textContent =
            getAverageMessage(
                Number(average)
            );

}


function getAverageMessage(average) {

    if (average >= 16)
        return "Excellent travail ! 🌟";

    if (average >= 14)
        return "Très bon travail ! 👏";

    if (average >= 12)
        return "C'est bien, continue comme ça ! 💪";

    if (average >= 10)
        return "Tu peux encore progresser ! 🚀";

    return "Accroche-toi, chaque note compte ! 💚";

}


/* =========================================
   NOTES
========================================= */

const addGradeButton =
    document.getElementById(
        "addGradeButton"
    );


if (addGradeButton) {

    addGradeButton.addEventListener(
        "click",
        addGrade
    );

}


function addGrade() {

    const subject =
        document.getElementById(
            "gradeSubject"
        ).value.trim();

    const value =
        Number(
            document.getElementById(
                "gradeValue"
            ).value
        );

    const coefficient =
        Number(
            document.getElementById(
                "gradeCoefficient"
            ).value
        );

    const date =
        document.getElementById(
            "gradeDate"
        ).value;


    if (
        subject === "" ||
        isNaN(value) ||
        value < 0 ||
        value > 20
    ) {

        alert(
            "Merci de renseigner une matière et une note entre 0 et 20."
        );

        return;

    }


    if (
        isNaN(coefficient) ||
        coefficient <= 0
    ) {

        alert(
            "Le coefficient doit être supérieur à 0."
        );

        return;

    }


    appData.notes.push({

        id: Date.now(),

        subject,

        value,

        coefficient,

        date:
            date ||
            new Date()
                .toISOString()
                .split("T")[0]

    });


    saveData();


    document.getElementById(
        "gradeSubject"
    ).value = "";

    document.getElementById(
        "gradeValue"
    ).value = "";

    document.getElementById(
        "gradeCoefficient"
    ).value = "1";

    document.getElementById(
        "gradeDate"
    ).value = "";


    renderGrades();

    updateAverage();

    updateCounters();

}


function calculateSubjectAverages() {

    const subjects = {};


    appData.notes.forEach(note => {

        const subject =
            note.subject;


        if (!subjects[subject]) {

            subjects[subject] = {

                total: 0,

                coefficients: 0

            };

        }


        subjects[subject].total +=
            Number(note.value) *
            Number(note.coefficient);

        subjects[subject].coefficients +=
            Number(note.coefficient);

    });


    return subjects;

}


function renderGrades() {

    renderSubjects();

    renderGradesHistory();

    renderChart();

}


function renderSubjects() {

    const list =
        document.getElementById(
            "subjectsList"
        );


    if (!list)
        return;


    list.innerHTML = "";


    const subjects =
        calculateSubjectAverages();


    const names =
        Object.keys(subjects);


    if (names.length === 0) {

        list.innerHTML = `
            <div class="empty-state">
                <span>📚</span>
                <p>Aucune note pour le moment.</p>
            </div>
        `;

        return;

    }


    names.sort().forEach(subject => {

        const data =
            subjects[subject];


        const average =
            (
                data.total /
                data.coefficients
            ).toFixed(2);


        const percentage =
            Math.min(
                100,
                Math.max(
                    0,
                    Number(average) * 5
                )
            );


        const card =
            document.createElement(
                "div"
            );


        card.style.padding =
            "17px 0";

        card.style.borderBottom =
            "1px solid rgba(0,0,0,0.05)";


        card.innerHTML = `

            <div
                style="
                    display:flex;
                    justify-content:space-between;
                    margin-bottom:9px;
                "
            >
                <strong>
                    📚 ${escapeHTML(subject)}
                </strong>

                <strong
                    style="color:var(--green-dark);"
                >
                    ${average}/20
                </strong>
            </div>

            <div
                style="
                    height:8px;
                    border-radius:10px;
                    background:rgba(76,175,114,0.1);
                    overflow:hidden;
                "
            >

                <div
                    style="
                        width:${percentage}%;
                        height:100%;
                        border-radius:10px;
                        background:linear-gradient(
                            90deg,
                            #4caf72,
                            #8bd7a3
                        );
                    "
                ></div>

            </div>
        `;


        list.appendChild(card);

    });

}


function renderGradesHistory() {

    const list =
        document.getElementById(
            "gradesList"
        );


    if (!list)
        return;


    list.innerHTML = "";


    if (appData.notes.length === 0) {

        list.innerHTML = `
            <div class="empty-state">
                <span>✏️</span>
                <p>Aucune note enregistrée.</p>
            </div>
        `;

        return;

    }


    const sortedNotes =
        appData.notes
            .slice()
            .sort(
                (a, b) =>
                    new Date(b.date) -
                    new Date(a.date)
            );


    sortedNotes.forEach(note => {

        const item =
            document.createElement(
                "div"
            );


        item.className =
            "grade-history-item";


        item.innerHTML = `

            <div>

                <strong>
                    ${escapeHTML(note.subject)}
                </strong>

                <div
                    style="
                        color:var(--muted);
                        font-size:12px;
                        margin-top:4px;
                    "
                >
                    ${formatDate(note.date)}
                    · Coef. ${note.coefficient}
                </div>

            </div>

            <div
                style="
                    display:flex;
                    align-items:center;
                    gap:10px;
                "
            >

                <strong
                    style="color:var(--green-dark);"
                >
                    ${note.value}/20
                </strong>

                <button
                    class="delete-grade"
                    data-id="${note.id}"
                >
                    🗑️
                </button>

            </div>
        `;


        list.appendChild(item);

    });


    document
        .querySelectorAll(
            ".delete-grade"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.id
                        );


                    appData.notes =
                        appData.notes.filter(
                            note =>
                                note.id !== id
                        );


                    saveData();

                    renderGrades();

                    updateAverage();

                    updateCounters();

                }
            );

        });

}


function renderChart() {

    const chart =
        document.getElementById(
            "gradeChart"
        );


    if (!chart)
        return;


    if (appData.notes.length < 2) {

        chart.innerHTML = `
            <div class="empty-state">
                <span>📈</span>
                <p>
                    Ajoute plusieurs notes pour voir ton évolution.
                </p>
            </div>
        `;

        return;

    }


    const notes =
        appData.notes
            .slice()
            .sort(
                (a, b) =>
                    new Date(a.date) -
                    new Date(b.date)
            );


    const width = 800;

    const height = 300;

    const padding = 45;


    const points =
        notes.map(
            (note, index) => {

                const x =
                    padding +
                    (
                        index /
                        Math.max(
                            1,
                            notes.length - 1
                        )
                    ) *
                    (
                        width -
                        padding * 2
                    );


                const y =
                    height -
                    padding -
                    (
                        Number(note.value) / 20
                    ) *
                    (
                        height -
                        padding * 2
                    );


                return {
                    x,
                    y
                };

            }
        );


    const path =
        points
            .map(
                (point, index) =>
                    `${index === 0 ? "M" : "L"}
                    ${point.x}
                    ${point.y}`
            )
            .join(" ");


    chart.innerHTML = `

        <svg
            viewBox="0 0 ${width} ${height}"
            preserveAspectRatio="none"
        >

            <defs>

                <linearGradient
                    id="chartGradient"
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                >

                    <stop
                        offset="0%"
                        stop-color="#4caf72"
                        stop-opacity="0.25"
                    />

                    <stop
                        offset="100%"
                        stop-color="#4caf72"
                        stop-opacity="0"
                    />

                </linearGradient>

            </defs>


            <line
                x1="${padding}"
                y1="${height - padding}"
                x2="${width - padding}"
                y2="${height - padding}"
                stroke="rgba(0,0,0,0.08)"
            />


            <line
                x1="${padding}"
                y1="${padding}"
                x2="${padding}"
                y2="${height - padding}"
                stroke="rgba(0,0,0,0.08)"
            />


            <path
                d="
                    ${path}
                    L ${points[points.length - 1].x}
                    ${height - padding}
                    L ${points[0].x}
                    ${height - padding}
                    Z
                "
                fill="url(#chartGradient)"
            />


            <path
                d="${path}"
                fill="none"
                stroke="#4caf72"
                stroke-width="5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />


            ${points.map(
                point => `
                    <circle
                        cx="${point.x}"
                        cy="${point.y}"
                        r="7"
                        fill="white"
                        stroke="#4caf72"
                        stroke-width="4"
                    />
                `
            ).join("")}

        </svg>
    `;

}


/* =========================================
   DEVOIRS
========================================= */

const addHomeworkButton =
    document.getElementById(
        "addHomeworkButton"
    );


if (addHomeworkButton) {

    addHomeworkButton.addEventListener(
        "click",
        addHomework
    );

}


function addHomework() {

    const subject =
        document.getElementById(
            "homeworkSubject"
        ).value.trim();


    const title =
        document.getElementById(
            "homeworkTitle"
        ).value.trim();


    const date =
        document.getElementById(
            "homeworkDate"
        ).value;


    if (
        subject === "" ||
        title === "" ||
        date === ""
    ) {

        alert(
            "Merci de renseigner la matière, le devoir et la date."
        );

        return;

    }


    appData.devoirs.push({

        id: Date.now(),

        subject,

        title,

        date,

        completed: false

    });


    saveData();


    document.getElementById(
        "homeworkSubject"
    ).value = "";

    document.getElementById(
        "homeworkTitle"
    ).value = "";

    document.getElementById(
        "homeworkDate"
    ).value = "";


    renderHomework();

    renderHomeworkCalendar();

    updateCounters();

    renderTodayList();

    renderBag();

}


function getHomeworkDateInfo(date) {

    const today =
        new Date();

    today.setHours(
        0, 0, 0, 0
    );


    const homeworkDate =
        new Date(
            date + "T00:00:00"
        );


    homeworkDate.setHours(
        0, 0, 0, 0
    );


    const difference =
        Math.round(
            (
                homeworkDate -
                today
            )
            /
            (
                1000 *
                60 *
                60 *
                24
            )
        );


    if (difference < 0) {

        return {
            text: "En retard",
            className: "late"
        };

    }


    if (difference === 0) {

        return {
            text: "À rendre aujourd'hui",
            className: "today"
        };

    }


    if (difference === 1) {

        return {
            text: "À rendre demain",
            className: "tomorrow"
        };

    }


    return {

        text:
            `À rendre dans ${difference} jours`,

        className:
            "upcoming"

    };

}


function renderHomework() {

    const list =
        document.getElementById(
            "homeworkList"
        );


    if (!list)
        return;


    list.innerHTML = "";


    const sortedHomework =
        appData.devoirs
            .slice()
            .sort(
                (a, b) => {

                    if (
                        a.completed !==
                        b.completed
                    ) {

                        return a.completed
                            ? 1
                            : -1;

                    }


                    return (
                        new Date(a.date) -
                        new Date(b.date)
                    );

                }
            );


    if (sortedHomework.length === 0) {

        list.innerHTML = `
            <div class="empty-state">
                <span>🎉</span>
                <p>Aucun devoir pour le moment.</p>
            </div>
        `;

        return;

    }


    sortedHomework.forEach(homework => {

        const card =
            document.createElement(
                "div"
            );


        card.className =
            "glass-card homework-item";


        const dateInfo =
            getHomeworkDateInfo(
                homework.date
            );


        if (homework.completed) {

            card.classList.add(
                "homework-completed"
            );

        }


        card.innerHTML = `

            <div class="homework-content">

                <div class="homework-icon">
                    📚
                </div>

                <div class="homework-main">

                    <div class="homework-subject">
                        ${escapeHTML(homework.subject)}
                    </div>

                    <div class="homework-title">
                        ${escapeHTML(homework.title)}
                    </div>

                    <div
                        class="
                            homework-date
                            ${dateInfo.className}
                        "
                    >
                        📅
                        ${dateInfo.text}
                        ·
                        ${formatDate(homework.date)}
                    </div>

                </div>

            </div>


            <div class="homework-actions">

                <button
                    class="complete-homework"
                    data-id="${homework.id}"
                >
                    ${
                        homework.completed
                        ? "↩️"
                        : "✅"
                    }
                </button>

                <button
                    class="delete-homework"
                    data-id="${homework.id}"
                >
                    🗑️
                </button>

            </div>
        `;


        list.appendChild(card);

    });


    document
        .querySelectorAll(
            ".complete-homework"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.id
                        );


                    const homework =
                        appData.devoirs.find(
                            item =>
                                item.id === id
                        );


                    if (homework) {

                        homework.completed =
                            !homework.completed;

                    }


                    saveData();

                    renderHomework();

                    renderHomeworkCalendar();

                    updateCounters();

                    renderTodayList();

                    renderBag();

                }
            );

        });


    document
        .querySelectorAll(
            ".delete-homework"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.id
                        );


                    appData.devoirs =
                        appData.devoirs.filter(
                            homework =>
                                homework.id !== id
                        );


                    saveData();

                    renderHomework();

                    renderHomeworkCalendar();

                    updateCounters();

                    renderTodayList();

                    renderBag();

                }
            );

        });

}


/* =========================================
   RAPPELS
========================================= */

const reminderInput =
    document.getElementById(
        "reminderInput"
    );


const addReminderButton =
    document.getElementById(
        "addReminderButton"
    );


const remindersList =
    document.getElementById(
        "remindersList"
    );


if (addReminderButton) {

    addReminderButton.addEventListener(
        "click",
        addReminder
    );

}


if (reminderInput) {

    reminderInput.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Enter"
            ) {

                addReminder();

            }

        }
    );

}


function addReminder() {

    const text =
        reminderInput.value.trim();


    if (text === "") {

        reminderInput.focus();

        return;

    }


    appData.rappels.push({

        text,

        createdAt:
            new Date().toISOString()

    });


    saveData();

    reminderInput.value = "";

    renderReminders();

}


function renderReminders() {

    if (!remindersList)
        return;


    remindersList.innerHTML = "";


    if (
        appData.rappels.length === 0
    ) {

        remindersList.innerHTML = `
            <div class="empty-state glass-card">
                <span>✨</span>
                <p>Aucun rappel pour le moment.</p>
            </div>
        `;

        updateCounters();

        renderTodayList();

        return;

    }


    appData.rappels.forEach(
        (rappel, index) => {

            const reminder =
                document.createElement(
                    "div"
                );


            reminder.className =
                "glass-card reminder-item";


            reminder.innerHTML = `

                <strong>
                    🔔 ${escapeHTML(rappel.text)}
                </strong>

                <button
                    class="delete-reminder"
                    data-index="${index}"
                >
                    🗑️
                </button>
            `;


            remindersList.appendChild(
                reminder
            );

        }
    );


    document
        .querySelectorAll(
            ".delete-reminder"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const index =
                        Number(
                            button.dataset.index
                        );


                    appData.rappels.splice(
                        index,
                        1
                    );


                    saveData();

                    renderReminders();

                }
            );

        });


    updateCounters();

    renderTodayList();

}


/* =========================================
   À NE PAS OUBLIER
========================================= */

function renderTodayList() {

    const todayList =
        document.getElementById(
            "todayList"
        );


    if (!todayList)
        return;


    todayList.innerHTML = "";


    const homework =
        appData.devoirs
            .filter(
                devoir =>
                    !devoir.completed
            )
            .map(
                devoir => ({
                    type: "homework",
                    data: devoir
                })
            );


    const reminders =
        appData.rappels.map(
            (rappel, index) => ({
                type: "reminder",
                data: rappel,
                index
            })
        );


    const items = [
        ...homework,
        ...reminders
    ];


    if (items.length === 0) {

        todayList.innerHTML = `
            <div class="empty-state">
                <span>✨</span>
                <p>Tout est tranquille pour le moment.</p>
            </div>
        `;

        return;

    }


    items.forEach(item => {

        const element =
            document.createElement(
                "div"
            );


        element.className =
            "glass-card reminder-item";


        if (item.type === "homework") {

            const homework =
                item.data;


            const dateInfo =
                getHomeworkDateInfo(
                    homework.date
                );


            element.innerHTML = `

                <div>

                    <strong>
                        📚
                        ${escapeHTML(homework.subject)}
                    </strong>

                    <div
                        style="
                            margin-top:4px;
                            color:var(--muted);
                            font-size:12px;
                        "
                    >
                        ${escapeHTML(homework.title)}
                    </div>

                    <div
                        style="
                            margin-top:5px;
                            font-size:12px;
                        "
                    >
                        📅 ${dateInfo.text}
                    </div>

                </div>

                <span
                    style="
                        font-size:11px;
                        font-weight:700;
                    "
                >
                    Devoir
                </span>
            `;

        } else {

            const rappel =
                item.data;


            element.innerHTML = `

                <strong>
                    🔔 ${escapeHTML(rappel.text)}
                </strong>

                <span
                    style="
                        font-size:11px;
                        color:var(--muted);
                    "
                >
                    Rappel
                </span>
            `;

        }


        todayList.appendChild(element);

    });

}


/* =========================================
   EMPLOI DU TEMPS
========================================= */

const addClassButton =
    document.getElementById(
        "addClassButton"
    );


const classFormCard =
    document.getElementById(
        "classFormCard"
    );


const saveClassButton =
    document.getElementById(
        "saveClassButton"
    );


const cancelClassButton =
    document.getElementById(
        "cancelClassButton"
    );


const scheduleGrid =
    document.getElementById(
        "scheduleGrid"
    );


if (addClassButton) {

    addClassButton.addEventListener(
        "click",
        () => {

            classFormCard.style.display =
                "block";

            classFormCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }
    );

}


if (cancelClassButton) {

    cancelClassButton.addEventListener(
        "click",
        () => {

            classFormCard.style.display =
                "none";

            clearClassForm();

        }
    );

}


if (saveClassButton) {

    saveClassButton.addEventListener(
        "click",
        addClass
    );

}


function addClass() {

    const day =
        document.getElementById(
            "classDay"
        ).value;


    const subject =
        document.getElementById(
            "classSubject"
        ).value.trim();


    const teacher =
        document.getElementById(
            "classTeacher"
        ).value.trim();


    const room =
        document.getElementById(
            "classRoom"
        ).value.trim();


    const start =
        document.getElementById(
            "classStart"
        ).value;


    const end =
        document.getElementById(
            "classEnd"
        ).value;


    if (
        subject === "" ||
        start === "" ||
        end === ""
    ) {

        alert(
            "Merci de renseigner la matière et les horaires."
        );

        return;

    }


    if (start >= end) {

        alert(
            "L'heure de fin doit être après l'heure de début."
        );

        return;

    }


    appData.emploiDuTemps.push({

        id: Date.now(),

        day,

        subject,

        teacher,

        room,

        start,

        end

    });


    saveData();

    clearClassForm();

    classFormCard.style.display =
        "none";


    renderSchedule();

    updateNextClass();

    renderBag();

}


function clearClassForm() {

    document.getElementById(
        "classSubject"
    ).value = "";

    document.getElementById(
        "classTeacher"
    ).value = "";

    document.getElementById(
        "classRoom"
    ).value = "";

    document.getElementById(
        "classStart"
    ).value = "";

    document.getElementById(
        "classEnd"
    ).value = "";

}


function renderSchedule() {

    if (!scheduleGrid)
        return;


    scheduleGrid.innerHTML = "";


    const days = [
        "Lundi",
        "Mardi",
        "Mercredi",
        "Jeudi",
        "Vendredi"
    ];


    days.forEach(day => {

        const column =
            document.createElement(
                "div"
            );


        column.className =
            "schedule-day";


        column.innerHTML = `

            <div class="schedule-day-title">
                ${day}
            </div>

            <div class="schedule-day-content"></div>
        `;


        const content =
            column.querySelector(
                ".schedule-day-content"
            );


        const classes =
            appData.emploiDuTemps
                .filter(
                    course =>
                        course.day === day
                )
                .sort(
                    (a, b) =>
                        a.start.localeCompare(
                            b.start
                        )
                );


        if (classes.length === 0) {

            content.innerHTML = `
                <div class="schedule-empty">
                    Aucun cours
                </div>
            `;

        }


        classes.forEach(course => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "schedule-class";


            card.innerHTML = `

                <div class="schedule-time">
                    ${course.start} - ${course.end}
                </div>

                <div class="schedule-subject">
                    ${escapeHTML(course.subject)}
                </div>

                ${
                    course.room
                    ? `
                        <div class="schedule-detail">
                            📍 ${escapeHTML(course.room)}
                        </div>
                    `
                    : ""
                }

                ${
                    course.teacher
                    ? `
                        <div class="schedule-detail">
                            👨‍🏫 ${escapeHTML(course.teacher)}
                        </div>
                    `
                    : ""
                }

                <button
                    class="delete-class"
                    data-id="${course.id}"
                >
                    🗑️
                </button>
            `;


            content.appendChild(card);

        });


        scheduleGrid.appendChild(
            column
        );

    });


    document
        .querySelectorAll(
            ".delete-class"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.id
                        );


                    appData.emploiDuTemps =
                        appData.emploiDuTemps.filter(
                            course =>
                                course.id !== id
                        );


                    saveData();

                    renderSchedule();

                    updateNextClass();

                    renderBag();

                }
            );

        });

}


/* =========================================
   PROCHAIN COURS
========================================= */

function updateNextClass() {

    const name =
        document.getElementById(
            "nextClassName"
        );


    const time =
        document.getElementById(
            "nextClassTime"
        );


    const room =
        document.getElementById(
            "nextClassRoom"
        );


    if (
        !name ||
        !time ||
        !room
    )
        return;


    if (
        appData.emploiDuTemps.length === 0
    ) {

        name.textContent =
            "Aucun cours";

        time.textContent =
            "--";

        room.textContent =
            "--";

        return;

    }


    const daysOrder = {

        "Lundi": 1,
        "Mardi": 2,
        "Mercredi": 3,
        "Jeudi": 4,
        "Vendredi": 5

    };


    const today =
        new Date().getDay();


    let currentDay =
        today;


    if (
        currentDay === 0 ||
        currentDay === 6
    ) {

        currentDay = 1;

    }


    let candidates =
        appData.emploiDuTemps
            .filter(
                course =>
                    daysOrder[course.day] >=
                    currentDay
            )
            .sort(
                (a, b) => {

                    const difference =
                        daysOrder[a.day] -
                        daysOrder[b.day];


                    if (difference !== 0)
                        return difference;


                    return a.start.localeCompare(
                        b.start
                    );

                }
            );


    if (candidates.length === 0) {

        candidates =
            appData.emploiDuTemps
                .slice()
                .sort(
                    (a, b) => {

                        const difference =
                            daysOrder[a.day] -
                            daysOrder[b.day];


                        if (difference !== 0)
                            return difference;


                        return a.start.localeCompare(
                            b.start
                        );

                    }
                );

    }


    const next =
        candidates[0];


    name.textContent =
        next.subject;

    time.textContent =
        `${next.start} - ${next.end}`;

    room.textContent =
        next.room || "--";

}


/* =========================================
   COMPTEURS
========================================= */

function updateCounters() {

    const homeworkCount =
        document.getElementById(
            "homeworkCount"
        );


    const reminderCount =
        document.getElementById(
            "reminderCount"
        );


    if (homeworkCount) {

        homeworkCount.textContent =
            appData.devoirs.filter(
                homework =>
                    !homework.completed
            ).length;

    }


    if (reminderCount) {

        reminderCount.textContent =
            appData.rappels.length;

    }

}


/* =========================================
   🎒 MON SAC
========================================= */

function getTomorrowInfo() {

    const tomorrow =
        new Date();


    tomorrow.setHours(
        0, 0, 0, 0
    );


    tomorrow.setDate(
        tomorrow.getDate() + 1
    );


    /*
       Si demain est samedi,
       on passe à lundi.
    */

    if (
        tomorrow.getDay() === 6
    ) {

        tomorrow.setDate(
            tomorrow.getDate() + 2
        );

    }


    if (
        tomorrow.getDay() === 0
    ) {

        tomorrow.setDate(
            tomorrow.getDate() + 1
        );

    }


    return tomorrow;

}


function getFrenchDay(date) {

    return date.toLocaleDateString(
        "fr-FR",
        {
            weekday: "long"
        }
    );

}


function renderBag() {

    const bagClasses =
        document.getElementById(
            "bagClasses"
        );


    const bagHomework =
        document.getElementById(
            "bagHomework"
        );


    const title =
        document.getElementById(
            "bagTomorrowTitle"
        );


    const dateElement =
        document.getElementById(
            "bagTomorrowDate"
        );


    if (
        !bagClasses ||
        !bagHomework
    )
        return;


    const tomorrow =
        getTomorrowInfo();


    const dayName =
        getFrenchDay(
            tomorrow
        );


    const dateString =
        tomorrow
            .toISOString()
            .split("T")[0];


    const dayCapitalized =
        dayName.charAt(0).toUpperCase() +
        dayName.slice(1);


    if (title) {

        title.textContent =
            `Pour ${dayCapitalized}`;

    }


    if (dateElement) {

        dateElement.textContent =
            tomorrow.toLocaleDateString(
                "fr-FR",
                {
                    day: "numeric",
                    month: "long"
                }
            );

    }


    /* COURS */

    const classes =
        appData.emploiDuTemps
            .filter(
                course =>
                    course.day === dayCapitalized
            )
            .sort(
                (a, b) =>
                    a.start.localeCompare(
                        b.start
                    )
            );


    bagClasses.innerHTML = "";


    if (classes.length === 0) {

        bagClasses.innerHTML = `
            <div class="bag-empty">
                🌿 Aucun cours prévu pour cette journée.
            </div>
        `;

    } else {

        classes.forEach(course => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "bag-course";


            item.innerHTML = `

                <div class="bag-course-left">

                    <div class="bag-course-icon">
                        📚
                    </div>

                    <div>

                        <strong>
                            ${escapeHTML(course.subject)}
                        </strong>

                        <small>
                            🕐 ${course.start} - ${course.end}
                            ${
                                course.room
                                ? ` · 📍 ${escapeHTML(course.room)}`
                                : ""
                            }
                        </small>

                    </div>

                </div>

                <span class="bag-subject-tag">
                    À prendre
                </span>
            `;


            bagClasses.appendChild(item);

        });

    }


    /* DEVOIRS */

    const tomorrowHomework =
        appData.devoirs.filter(
            homework =>
                homework.date === dateString &&
                !homework.completed
        );


    bagHomework.innerHTML = "";


    if (
        tomorrowHomework.length === 0
    ) {

        bagHomework.innerHTML = `
            <div class="bag-empty">
                🎉 Aucun devoir à rendre demain.
            </div>
        `;

    } else {

        tomorrowHomework.forEach(
            homework => {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "bag-course";


                item.innerHTML = `

                    <div class="bag-course-left">

                        <div class="bag-course-icon">
                            ✏️
                        </div>

                        <div>

                            <strong>
                                ${escapeHTML(homework.subject)}
                            </strong>

                            <small>
                                ${escapeHTML(homework.title)}
                            </small>

                        </div>

                    </div>

                    <span class="bag-subject-tag">
                        Devoir
                    </span>
                `;


                bagHomework.appendChild(
                    item
                );

            }
        );

    }

}


/* CHECKLIST SAC */

const bagChecklistIds = [

    "bagSchoolBag",
    "bagAgenda",
    "bagPencil",
    "bagWater"

];


bagChecklistIds.forEach(id => {

    const checkbox =
        document.getElementById(id);


    if (!checkbox)
        return;


    checkbox.checked =
        Boolean(
            appData.sacChecklist[id]
        );


    checkbox.addEventListener(
        "change",
        () => {

            appData.sacChecklist[id] =
                checkbox.checked;


            saveData();

        }
    );

});


/* =========================================
   📖 LECTURES
========================================= */

const addReadingButton =
    document.getElementById(
        "addReadingButton"
    );


if (addReadingButton) {

    addReadingButton.addEventListener(
        "click",
        addReading
    );

}


function addReading() {

    const title =
        document.getElementById(
            "readingTitle"
        ).value.trim();


    const author =
        document.getElementById(
            "readingAuthor"
        ).value.trim();


    const totalPages =
        Number(
            document.getElementById(
                "readingTotalPages"
            ).value
        );


    const pagesRead =
        Number(
            document.getElementById(
                "readingPagesRead"
            ).value
        );


    const startDate =
        document.getElementById(
            "readingStartDate"
        ).value;


    const deadline =
        document.getElementById(
            "readingDeadline"
        ).value;


    if (
        title === "" ||
        author === "" ||
        isNaN(totalPages) ||
        totalPages <= 0
    ) {

        alert(
            "Merci de renseigner le titre, l'auteur et le nombre total de pages."
        );

        return;

    }


    if (
        isNaN(pagesRead) ||
        pagesRead < 0 ||
        pagesRead > totalPages
    ) {

        alert(
            "Le nombre de pages lues doit être compris entre 0 et le nombre total de pages."
        );

        return;

    }


    if (
        deadline &&
        startDate &&
        deadline < startDate
    ) {

        alert(
            "La date de fin doit être après la date de début."
        );

        return;

    }


    appData.lectures.push({

        id: Date.now(),

        title,

        author,

        totalPages,

        pagesRead,

        startDate:
            startDate ||
            new Date()
                .toISOString()
                .split("T")[0],

        deadline,

        createdAt:
            new Date().toISOString()

    });


    saveData();


    document.getElementById(
        "readingTitle"
    ).value = "";

    document.getElementById(
        "readingAuthor"
    ).value = "";

    document.getElementById(
        "readingTotalPages"
    ).value = "";

    document.getElementById(
        "readingPagesRead"
    ).value = "0";

    document.getElementById(
        "readingStartDate"
    ).value = "";

    document.getElementById(
        "readingDeadline"
    ).value = "";


    renderReadings();

}


/* POURCENTAGE */

function getReadingPercentage(
    reading
) {

    if (
        !reading.totalPages
    )
        return 0;


    return Math.min(
        100,
        Math.max(
            0,
            Math.round(
                (
                    reading.pagesRead /
                    reading.totalPages
                ) * 100
            )
        )
    );

}


/* CALCUL DE L'OBJECTIF */

function getReadingDailyGoal(
    reading
) {

    const remaining =
        Math.max(
            0,
            reading.totalPages -
            reading.pagesRead
        );


    if (remaining === 0)
        return 0;


    if (!reading.deadline)
        return remaining;


    const today =
        new Date();


    today.setHours(
        0, 0, 0, 0
    );


    const deadline =
        new Date(
            reading.deadline +
            "T00:00:00"
        );


    const difference =
        Math.ceil(
            (
                deadline -
                today
            )
            /
            (
                1000 *
                60 *
                60 *
                24
            )
        );


    if (difference <= 0)
        return remaining;


    return Math.ceil(
        remaining /
        difference
    );

}


/* OBJECTIF GLOBAL DU JOUR */

function updateReadingGoal() {

    const goalElement =
        document.getElementById(
            "readingDailyGoal"
        );


    const messageElement =
        document.getElementById(
            "readingGoalMessage"
        );


    if (
        !goalElement ||
        !messageElement
    )
        return;


    const activeReadings =
        appData.lectures.filter(
            reading =>
                reading.pagesRead <
                reading.totalPages
        );


    if (
        activeReadings.length === 0
    ) {

        goalElement.textContent =
            "-- pages";

        messageElement.textContent =
            appData.lectures.length === 0
            ? "Ajoute une lecture pour commencer."
            : "Toutes tes lectures sont terminées ! 🎉";

        return;

    }


    const totalGoal =
        activeReadings.reduce(
            (
                total,
                reading
            ) =>
                total +
                getReadingDailyGoal(
                    reading
                ),
            0
        );


    goalElement.textContent =
        `${totalGoal} page${totalGoal > 1 ? "s" : ""}`;


    if (
        activeReadings.length === 1
    ) {

        messageElement.textContent =
            "C'est ton objectif quotidien pour terminer ton livre à temps. 🎯";

    } else {

        messageElement.textContent =
            "C'est ton objectif quotidien pour toutes tes lectures en cours. 🎯";

    }

}


/* AFFICHER LES LECTURES */

function renderReadings() {

    const list =
        document.getElementById(
            "readingList"
        );


    if (!list)
        return;


    list.innerHTML = "";


    if (
        appData.lectures.length === 0
    ) {

        list.innerHTML = `
            <div class="glass-card">
                <div class="empty-state">
                    <span>📖</span>
                    <p>
                        Aucune lecture pour le moment.
                        Ajoute ton premier livre !
                    </p>
                </div>
            </div>
        `;

        updateReadingGoal();

        return;

    }


    const sorted =
        appData.lectures
            .slice()
            .sort(
                (a, b) => {

                    const aCompleted =
                        a.pagesRead >=
                        a.totalPages;

                    const bCompleted =
                        b.pagesRead >=
                        b.totalPages;


                    if (
                        aCompleted !==
                        bCompleted
                    ) {

                        return aCompleted
                            ? 1
                            : -1;

                    }


                    return (
                        new Date(
                            a.deadline || "9999-12-31"
                        )
                        -
                        new Date(
                            b.deadline || "9999-12-31"
                        )
                    );

                }
            );


    sorted.forEach(reading => {

        const percentage =
            getReadingPercentage(
                reading
            );


        const remaining =
            Math.max(
                0,
                reading.totalPages -
                reading.pagesRead
            );


        const dailyGoal =
            getReadingDailyGoal(
                reading
            );


        const completed =
            percentage >= 100;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "glass-card reading-card";


        if (completed) {

            card.classList.add(
                "reading-completed"
            );

        }


        card.innerHTML = `

            <div class="reading-card-top">

                <div class="book-cover">
                    📖
                </div>

                <div class="reading-title">

                    <h3>
                        ${escapeHTML(reading.title)}
                    </h3>

                    <div class="reading-author">
                        ${escapeHTML(reading.author)}
                    </div>

                </div>

                <button
                    class="delete-reading"
                    data-id="${reading.id}"
                    title="Supprimer"
                >
                    🗑️
                </button>

            </div>


            <div class="reading-stats">

                <div class="reading-stat">

                    <strong>
                        ${reading.pagesRead}
                    </strong>

                    <span>
                        pages lues
                    </span>

                </div>


                <div class="reading-stat">

                    <strong>
                        ${reading.totalPages}
                    </strong>

                    <span>
                        pages
                    </span>

                </div>


                <div class="reading-stat">

                    <strong>
                        ${remaining}
                    </strong>

                    <span>
                        restantes
                    </span>

                </div>

            </div>


            <div class="progress-container">

                <div class="progress-header">

                    <span>
                        Progression
                    </span>

                    <strong>
                        ${percentage}%
                    </strong>

                </div>


                <div class="progress-bar">

                    <div
                        class="progress-fill"
                        style="width:${percentage}%"
                    ></div>

                </div>

            </div>


            ${
                completed

                ?

                `
                <div class="reading-completed-label">
                    🎉 Lecture terminée !
                </div>
                `

                :

                `
                <div class="reading-goal">

                    <span>
                        🎯 Objectif quotidien
                    </span>

                    <strong>
                        ${dailyGoal}
                        page${dailyGoal > 1 ? "s" : ""}
                    </strong>

                </div>


                <div class="reading-actions">

                    <input
                        type="number"
                        class="reading-page-input"
                        data-id="${reading.id}"
                        min="0"
                        max="${reading.totalPages}"
                        value="${reading.pagesRead}"
                        placeholder="Pages lues"
                    >

                    <button
                        class="reading-update-button"
                        data-id="${reading.id}"
                    >
                        Mettre à jour
                    </button>

                </div>
                `
            }


            ${
                reading.deadline
                ?
                `
                <div
                    style="
                        margin-top:12px;
                        color:var(--muted);
                        font-size:11px;
                    "
                >
                    📅 À terminer le
                    ${formatDate(reading.deadline)}
                </div>
                `
                :
                ""
            }

        `;


        list.appendChild(card);

    });


    /* SUPPRIMER */

    document
        .querySelectorAll(
            ".delete-reading"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.id
                        );


                    appData.lectures =
                        appData.lectures.filter(
                            reading =>
                                reading.id !== id
                        );


                    saveData();

                    renderReadings();

                }
            );

        });


    /* METTRE À JOUR */

    document
        .querySelectorAll(
            ".reading-update-button"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.id
                        );


                    const input =
                        document.querySelector(
                            `.reading-page-input[data-id="${id}"]`
                        );


                    if (!input)
                        return;


                    const pagesRead =
                        Number(
                            input.value
                        );


                    const reading =
                        appData.lectures.find(
                            item =>
                                item.id === id
                        );


                    if (!reading)
                        return;


                    if (
                        isNaN(pagesRead) ||
                        pagesRead < 0 ||
                        pagesRead >
                        reading.totalPages
                    ) {

                        alert(
                            `Entre un nombre de pages compris entre 0 et ${reading.totalPages}.`
                        );

                        return;

                    }


                    reading.pagesRead =
                        pagesRead;


                    saveData();

                    renderReadings();

                }
            );

        });


    updateReadingGoal();

}


/* =========================================
   CALENDRIER
========================================= */

let calendarDate =
    new Date();


const calendarMonth =
    document.getElementById(
        "calendarMonth"
    );


const homeworkCalendar =
    document.getElementById(
        "homeworkCalendar"
    );


const previousMonth =
    document.getElementById(
        "previousMonth"
    );


const nextMonth =
    document.getElementById(
        "nextMonth"
    );


const todayMonth =
    document.getElementById(
        "todayMonth"
    );


const calendarHomeworkDetails =
    document.getElementById(
        "calendarHomeworkDetails"
    );


function renderHomeworkCalendar() {

    if (
        !calendarMonth ||
        !homeworkCalendar
    )
        return;


    const year =
        calendarDate.getFullYear();


    const month =
        calendarDate.getMonth();


    const monthName =
        calendarDate.toLocaleDateString(
            "fr-FR",
            {
                month: "long",
                year: "numeric"
            }
        );


    calendarMonth.textContent =
        monthName.charAt(0).toUpperCase() +
        monthName.slice(1);


    homeworkCalendar.innerHTML =
        "";


    const firstDay =
        new Date(
            year,
            month,
            1
        );


    const daysInMonth =
        new Date(
            year,
            month + 1,
            0
        ).getDate();


    let startingDay =
        firstDay.getDay();


    if (startingDay === 0)
        startingDay = 7;


    const previousDays =
        startingDay - 1;


    const previousMonthLastDay =
        new Date(
            year,
            month,
            0
        ).getDate();


    for (
        let i = previousDays;
        i > 0;
        i--
    ) {

        homeworkCalendar.appendChild(
            createCalendarDay(
                previousMonthLastDay - i + 1,
                true,
                year,
                month - 1
            )
        );

    }


    for (
        let day = 1;
        day <= daysInMonth;
        day++
    ) {

        homeworkCalendar.appendChild(
            createCalendarDay(
                day,
                false,
                year,
                month
            )
        );

    }


    const totalCells =
        homeworkCalendar.children.length;


    const remaining =
        totalCells % 7 === 0
        ? 0
        : 7 - (
            totalCells % 7
        );


    for (
        let day = 1;
        day <= remaining;
        day++
    ) {

        homeworkCalendar.appendChild(
            createCalendarDay(
                day,
                true,
                year,
                month + 1
            )
        );

    }

}


function createCalendarDay(
    dayNumber,
    otherMonth,
    year,
    month
) {

    const cell =
        document.createElement(
            "div"
        );


    cell.className =
        "calendar-day";


    if (otherMonth) {

        cell.classList.add(
            "other-month"
        );

    }


    const cellDate =
        new Date(
            year,
            month,
            dayNumber
        );


    const dateString =
        cellDate
            .toISOString()
            .split("T")[0];


    const today =
        new Date();


    const todayString =
        today
            .toISOString()
            .split("T")[0];


    if (
        dateString === todayString
    ) {

        cell.classList.add(
            "today"
        );

    }


    cell.innerHTML = `
        <div class="calendar-day-number">
            ${dayNumber}
        </div>
    `;


    const homework =
        appData.devoirs.filter(
            devoir =>
                devoir.date === dateString
        );


    homework.forEach(devoir => {

        const button =
            document.createElement(
                "button"
            );


        button.className =
            "calendar-homework";


        if (devoir.completed) {

            button.classList.add(
                "completed"
            );

        }


        button.textContent =
            devoir.subject;


        button.title =
            devoir.title;


        button.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                showCalendarHomework(
                    devoir
                );

            }
        );


        cell.appendChild(button);

    });


    return cell;

}


function showCalendarHomework(
    homework
) {

    if (
        !calendarHomeworkDetails
    )
        return;


    calendarHomeworkDetails.innerHTML = `

        <div class="calendar-details-title">
            ${escapeHTML(homework.subject)}
        </div>

        <div class="calendar-details-date">
            📅 ${formatDate(homework.date)}
        </div>

        <div>
            ${escapeHTML(homework.title)}
        </div>

        <div style="margin-top:8px;">
            ${
                homework.completed
                ? "✅ Devoir terminé"
                : "📚 Devoir à faire"
            }
        </div>
    `;


    calendarHomeworkDetails.style.display =
        "block";

}


if (previousMonth) {

    previousMonth.addEventListener(
        "click",
        () => {

            calendarDate.setMonth(
                calendarDate.getMonth() - 1
            );

            renderHomeworkCalendar();

            if (calendarHomeworkDetails)
                calendarHomeworkDetails.style.display =
                    "none";

        }
    );

}


if (nextMonth) {

    nextMonth.addEventListener(
        "click",
        () => {

            calendarDate.setMonth(
                calendarDate.getMonth() + 1
            );

            renderHomeworkCalendar();

            if (calendarHomeworkDetails)
                calendarHomeworkDetails.style.display =
                    "none";

        }
    );

}


if (todayMonth) {

    todayMonth.addEventListener(
        "click",
        () => {

            calendarDate =
                new Date();

            renderHomeworkCalendar();

            if (calendarHomeworkDetails)
                calendarHomeworkDetails.style.display =
                    "none";

        }
    );

}


/* =========================================
   PROFIL
========================================= */

const profileButton =
    document.getElementById(
        "profileButton"
    );


const profileModal =
    document.getElementById(
        "profileModal"
    );


const profileModalOverlay =
    document.getElementById(
        "profileModalOverlay"
    );


const closeProfileButton =
    document.getElementById(
        "closeProfileButton"
    );


const saveProfileButton =
    document.getElementById(
        "saveProfileButton"
    );


const profileName =
    document.getElementById(
        "profileName"
    );


const profileClass =
    document.getElementById(
        "profileClass"
    );


if (profileButton) {

    profileButton.addEventListener(
        "click",
        openProfile
    );

}


if (closeProfileButton) {

    closeProfileButton.addEventListener(
        "click",
        closeProfile
    );

}


if (profileModalOverlay) {

    profileModalOverlay.addEventListener(
        "click",
        closeProfile
    );

}


if (saveProfileButton) {

    saveProfileButton.addEventListener(
        "click",
        saveProfile
    );

}


function openProfile() {

    if (!profileModal)
        return;


    if (appData.profile) {

        profileName.value =
            appData.profile.name || "";

        profileClass.value =
            appData.profile.className || "";

    }


    profileModal.style.display =
        "flex";

}


function closeProfile() {

    if (!profileModal)
        return;


    profileModal.style.display =
        "none";

}


function saveProfile() {

    const name =
        profileName.value.trim();


    const className =
        profileClass.value.trim();


    if (name === "") {

        alert(
            "Merci de renseigner ton prénom."
        );

        profileName.focus();

        return;

    }


    appData.profile = {

        name,

        className

    };


    saveData();

    updateWelcomeMessage();

    closeProfile();


    alert(
        "Ton profil a été enregistré ! 👋"
    );

}


function updateWelcomeMessage() {

    const welcomeTitle =
        document.querySelector(
            ".welcome h2"
        );


    const welcomeText =
        document.querySelector(
            ".welcome > p:not(.eyebrow)"
        );


    if (
        !appData.profile ||
        !appData.profile.name
    ) {

        if (welcomeTitle)
            welcomeTitle.textContent =
                "Bonjour !";

        return;

    }


    if (welcomeTitle) {

        welcomeTitle.textContent =
            `Bonjour ${appData.profile.name} !`;

    }


    if (welcomeText) {

        if (
            appData.profile.className
        ) {

            welcomeText.textContent =
                `Voici ton espace pour organiser ta vie en ${appData.profile.className}.`;

        } else {

            welcomeText.textContent =
                "Voici ton espace pour organiser ta vie au collège.";

        }

    }

}


/* =========================================
   OUTILS
========================================= */

function formatDate(date) {

    if (!date)
        return "";


    return new Date(
        date + "T12:00:00"
    ).toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}


function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;

}


/* =========================================
   INITIALISATION
========================================= */

function initializeApp() {

    updateAverage();

    renderGrades();

    renderReminders();

    renderHomework();

    renderHomeworkCalendar();

    renderTodayList();

    updateCounters();

    renderSchedule();

    updateNextClass();

    updateWelcomeMessage();

    renderBag();

    renderReadings();

}


initializeApp();
