// ====================================
// ТРЕНЕР — TELEGRAM MINI APP
// ====================================


// ------------------------------------
// Telegram
// ------------------------------------

if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
}


// ------------------------------------
// Данные
// ------------------------------------

var clients = [];
var workouts = [];

async function loadClients() {
    try {
        var response = await fetch("/api/clients");

        if (!response.ok) {
            throw new Error("Не удалось загрузить клиентов");
        }

        var data = await response.json();

        clients = data.map(function(client) {
            return {
                id: client.id,
                name: client.name,
                note: client.note || "",
                goal: client.goal || "",
                gender: client.gender || "",
                age: client.age || "",
                height: client.height || "",
                workoutsPerWeek: client.workouts_per_week || "",
                telegramId: client.telegram_id || "",

                payment_status:
                client.payment_status || "unpaid",

            payment_date:
                client.payment_date || null,

            payment_package:
                client.payment_package
                    ? Number(client.payment_package)
                    : null,

                createdAt: client.created_at
            };
        });

    } catch (error) {
        console.error(
            "Ошибка загрузки клиентов:",
            error
        );

        clients = [];
    }
}
async function loadWorkouts() {
    try {
        var response = await fetch("/api/workouts");

        if (!response.ok) {
            throw new Error("Не удалось загрузить тренировки");
        }

        var data = await response.json();

        workouts = data.map(function(workout) {
            return {
                id: workout.id,
                clientId: workout.client_id,
                testName: workout.test_name || "",
                date: workout.date,
                time: workout.time,
                status: workout.status || "planned",
                recurringId: workout.recurring_id || null,
                exercises: []
            };
        });

        // Загружаем упражнения и подходы каждой тренировки
        await Promise.all(
            workouts.map(async function(workout) {
                try {
                    var workoutResponse = await fetch(
                        "/api/workouts/" + workout.id
                    );

                    if (!workoutResponse.ok) {
                        return;
                    }

                    var workoutData =
                        await workoutResponse.json();

                    workout.exercises =
                        workoutData.exercises || [];
                } catch (error) {
                    console.error(
                        "Ошибка загрузки содержимого тренировки:",
                        error
                    );
                }
            })
        );
    } catch (error) {
        console.error(
            "Ошибка загрузки тренировок:",
            error
        );

        workouts = [];
    }
}
// ------------------------------------
// Сохранение
// ------------------------------------

function saveData() {
    localStorage.setItem(
        "trainer_clients",
        JSON.stringify(clients)
    );

    localStorage.setItem(
        "trainer_workouts",
        JSON.stringify(workouts)
    );
}
async function saveWorkoutExercises(workout) {
    try {
        var response = await fetch(
            "/api/workouts/" + workout.id,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    exercises: workout.exercises || []
                })
            }
        );

        if (!response.ok) {
            throw new Error(
                "Не удалось сохранить упражнения"
            );
        }

        return true;

    } catch (error) {
        console.error(
            "Ошибка сохранения упражнений:",
            error
        );

        alert(
            "Не удалось сохранить изменения тренировки"
        );

        return false;
    }
}

// ------------------------------------
// Переменные
// ------------------------------------

var currentWeekOffset = 0;
// ------------------------------------
// Каталог упражнений
// ------------------------------------

// ------------------------------------
// Каталог упражнений
// ------------------------------------

var exerciseCatalog = {

    "Ноги": [

        "Приседания",

        "Приседания со штангой на плечах",

        "Выпады со штангой, с гантелями",

        "Зашагивания",

        "Разгибания ног в тренажере",

        "Сведение ног в тренажере сидя",

        "Приведение ног на блоке стоя",

        "Отведение ног в тренажере сидя",

        "Отведение ног на блоке стоя (в сторону)",

        "Сгибания ног в тренажере",

        "Подъем на носках",

        "Румынская тяга",

        "Румынская тяга с гантелями на одной ноге",

        "Наклоны со штангой на плечах",

        "Становая тяга",

        "Становая тяга, применяемая в пауэрлифтинге (стиль сумо)"

    ],


    "Ягодицы": [

        "Отведение ног назад в тренажере",

        "Отведение ног назад на блоке",

        "Гиперэкстензия",

        "Ягодичный мостик",

        "ягодичный мост",

        "Махи в кроссовере"

    ],


    "Грудь": [

        "Жим штанги лежа на горизонтальной скамье (жим лежа)",

        "Жим штанги лежа на наклонной скамье головой вниз",

        "Жим штанги лежа на наклонной скамье головой вверх (жим в наклоне)",

        "Жим штанги лежа узким хватом",

        "Жим гантелей лежа на горизонтальной скамье",

        "Жим гантелей лежа на наклонной скамье головой вверх",

        "Разведение гантелей лежа на горизонтальной скамье («разводки»)",

        "Отжимания в упоре лежа",

        "Сведение рук в блочной раме Пэк-дэк",

        "Бабочка",

        "Отжимания на брусьях"

    ],


    "Спина": [

        "Тяга на вертикальном блоке широким хватом",

        "Тяга на вертикальном блоке узким хватом",

        "Подтягивания на перекладине",

        "Тяга штанги в наклоне",

        "Тяга на Т-грифе («Рычажная тяга»)",

        "Тяга гантели в наклоне",

        "Тяга на горизонтальном блоке",

        "Тяга троса в наклоне одной рукой"

    ],


    "Плечи": [

        "Подъем плеч («Шраги»)",

        "Жим штанги стоя",

        "Жим гантелей сидя",

        "Подъем штанги к подбородку («Протяжка»)",

        "Подъем гантелей через стороны Махи",

        "Подъем гантелей через стороны в наклоне",

        "V-подъемы",

        "Подъем гантелей вперед",

        "Супинация плеча лежа на боку",

        "Супинация плеч лежа на животе",

        "Супинация плеча на блоке",

        "Пронация плеча на блоке"

    ],


    "Бицепс": [

        "Сгибания рук со штангой стоя Бицепс",

        "Сгибание рук с гантелями сидя бицепс",

        "Сгибания рук со штангой на скамье Скотта"

    ],


    "Трицепс": [

        "Французский жим со штангой лежа",

        "Французский жим с гантелями лежа",

        "Французский жим с гантелью (трицепсовые разгибания с гантелью)",

        "Разгибания рук на вертикальном блоке"

    ],


    "Пресс": [

        "Подъем корпуса на римской скамье",

        "Подъем ног в упоре на брусьях или в висе на перекладине",

        "Скручивания",

        "Обратные сжимания",

        "Наклоны в сторону лежа",

        "Планка",

        "Боковая планка",

        "Гиперэкстензия на фитболе"

    ]

};
var dayNames = [
    "Понедельник",
    "Вторник",
    "Среда",
    "Четверг",
    "Пятница",
    "Суббота",
    "Воскресенье"
];


// ------------------------------------
// Дата
// ------------------------------------

function getMonday(date) {

    var result = new Date(date);

    var day = result.getDay();

    if (day === 0) {
        day = 7;
    }

    result.setDate(
        result.getDate() - day + 1
    );

    result.setHours(0, 0, 0, 0);

    return result;
}


function getCurrentWeek() {

    var today = new Date();

    var monday = getMonday(today);

    monday.setDate(
        monday.getDate() +
        currentWeekOffset * 7
    );

    var week = [];

    for (var i = 0; i < 7; i++) {

        var date = new Date(monday);

        date.setDate(
            monday.getDate() + i
        );

        week.push(date);
    }

    return week;
}


function formatDate(date) {

    var day = String(
        date.getDate()
    ).padStart(2, "0");

    var month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    return day + "." + month;
}


function formatShortDate(date) {

    var months = [
        "января",
        "февраля",
        "марта",
        "апреля",
        "мая",
        "июня",
        "июля",
        "августа",
        "сентября",
        "октября",
        "ноября",
        "декабря"
    ];

    return (
        date.getDate() +
        " " +
        months[date.getMonth()]
    );
}


function getDateString(date) {

    var year =
        date.getFullYear();

    var month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    var day =
        String(
            date.getDate()
        ).padStart(2, "0");

    return (
        year +
        "-" +
        month +
        "-" +
        day
    );
}


function parseLocalDate(dateString) {

    var parts =
        dateString.split("-");

    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );
}
function formatDateForStorage(date) {

    var year =
        date.getFullYear();

    var month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    var day =
        String(
            date.getDate()
        ).padStart(2, "0");

    return (
        year +
        "-" +
        month +
        "-" +
        day
    );
}

// ------------------------------------
// Заголовок недели
// ------------------------------------

function updateWeekTitle(week) {

    var firstDay =
        week[0];

    var lastDay =
        week[6];

    var title =
        formatShortDate(firstDay) +
        "–" +
        formatShortDate(lastDay);

    document
        .getElementById("week-title")
        .textContent = title;
}


// ------------------------------------
// Клиенты
// ------------------------------------

function getClientById(id) {

    return clients.find(
        function(client) {
            return client.id === id;
        }
    );
}


function findClientByName(name) {

    var normalized =
        name.trim().toLowerCase();

    return clients.find(
        function(client) {

            return (
                client.name
                    .trim()
                    .toLowerCase() ===
                normalized
            );
        }
    );
}


async function createClient(name) {

    try {

        var response =
            await fetch("/api/clients", {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    name: name.trim()
                })
            });


        if (!response.ok) {
            throw new Error(
                "Не удалось добавить клиента"
            );
        }


        var data =
            await response.json();

        var client =
            data.client;


        var mappedClient = {

            id:
                client.id,

            name:
                client.name,

            note:
                client.note || "",

            goal:
                client.goal || "",

            gender:
                client.gender || "",

            age:
                client.age || "",

            height:
                client.height || "",

            workoutsPerWeek:
                client.workouts_per_week || "",

            telegramId:
                client.telegram_id || "",

            createdAt:
                client.created_at
        };


        clients.push(mappedClient);


        return mappedClient;

    } catch (error) {

        console.error(
            "Ошибка добавления клиента:",
            error
        );

        alert(
            "Не удалось добавить клиента"
        );

        return null;
    }
}
// ------------------------------------
// РАСПИСАНИЕ
// ------------------------------------

function renderCalendar() {

    var calendar =
        document.getElementById(
            "calendar"
        );

    if (!calendar) {
        return;
    }

    calendar.innerHTML = "";

    var week =
        getCurrentWeek();

    updateWeekTitle(week);


    week.forEach(
        function(date, index) {

            var day =
                document.createElement(
                    "div"
                );

            day.className =
                "day";


            // Заголовок дня

            var header =
                document.createElement(
                    "div"
                );

            header.className =
                "day-header";


            var dayInfo =
                document.createElement(
                    "div"
                );

            dayInfo.className =
                "day-info";

            dayInfo.innerHTML =
                '<div class="day-name">' +
                    dayNames[index] +
                '</div>' +

                '<div class="day-date">' +
                    formatDate(date) +
                '</div>';


            // Кнопка +

var addButton =
    document.createElement("button");

addButton.type = "button";
addButton.className = "add-workout";
addButton.textContent = "+";

addButton.setAttribute(
    "data-date",
    getDateString(date)
);

addButton.addEventListener(
    "click",
    function(event) {

        event.preventDefault();
        event.stopPropagation();

        console.log(
            "КНОПКА + НАЖАТА",
            this.getAttribute("data-date")
        );

        var dateString =
            this.getAttribute("data-date");

        try {

            addWorkout(dateString);

        } catch (error) {

            console.error(
                "ОШИБКА addWorkout:",
                error
            );

            alert(
                "Ошибка: " +
                error.message
            );
        }
    }
);

header.appendChild(dayInfo);

header.appendChild(addButton);

day.appendChild(header);
// Тренировки дня

            var dateString =
                getDateString(date);

            var dayWorkouts =
                workouts.filter(
                    function(workout) {

                        return (
                            workout.date ===
                            dateString
                        );
                    }
                );


           dayWorkouts.sort(
    function(a, b) {

        function timeToMinutes(time) {

            var parts =
                time.split(":");

            var hours =
                Number(parts[0]);

            var minutes =
                Number(parts[1]);

            return (
                hours * 60 +
                minutes
            );
        }

        return (
            timeToMinutes(a.time) -
            timeToMinutes(b.time)
        );
    }
);

            dayWorkouts.forEach(
                function(workout) {

                    var workoutElement =
                        document.createElement(
                            "div"
                        );

                    workoutElement.className =
                        "workout";

                    var timeElement =
                        document.createElement(
                            "div"
                        );

                    timeElement.className =
                        "workout-time";

                    timeElement.textContent =
                        workout.time;


                    var clientElement =
                        document.createElement(
                            "div"
                        );

                    clientElement.className =
                        "workout-client";

                    clientElement.textContent =
                        workout.testName
                            ? workout.testName
                            : workout.clientName;

                    workoutElement.appendChild(
                        timeElement
                    );

                    workoutElement.appendChild(
                        clientElement
                    );


                    workoutElement.addEventListener(
                        "click",
                        function() {

                            openWorkout(
                                workout.id
                            );
                        }
                    );


                    day.appendChild(
                        workoutElement
                    );
                }
            );


            calendar.appendChild(
                day
            );
        }
    );
}


function addWorkout(dateString) {

    closeExistingModal();

    var modal =
        document.createElement("div");

    modal.className =
        "workout-modal";


    var content =
        document.createElement("div");

    content.className =
        "workout-modal-content";


    // --------------------------------
    // Закрытие
    // --------------------------------

    var closeButton =
        document.createElement("button");

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";

    closeButton.addEventListener(
        "click",
        function() {
            modal.remove();
        }
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h2");

    title.textContent =
        "Добавить тренировку";


    // --------------------------------
    // Дата
    // --------------------------------

    var dateLabel =
        document.createElement("label");

    dateLabel.textContent =
        "Дата";

    var dateInput =
        document.createElement("input");

    dateInput.type =
        "date";

    dateInput.value =
        dateString;

    dateLabel.appendChild(
        dateInput
    );


    // --------------------------------
    // Время
    // --------------------------------

    var timeLabel =
        document.createElement("label");

    timeLabel.textContent =
        "Время";

    var timeInput =
        document.createElement("input");

    timeInput.type =
        "time";

    timeLabel.appendChild(
        timeInput
    );


    // --------------------------------
    // Клиент
    // --------------------------------

    var clientLabel =
        document.createElement("label");

    clientLabel.textContent =
        "Клиент";

    var clientSelect =
        document.createElement("select");


    var emptyOption =
        document.createElement("option");

    emptyOption.value =
        "";

    emptyOption.textContent =
        "Выберите клиента";

    clientSelect.appendChild(
        emptyOption
    );


    clients.forEach(
        function(client) {

            var option =
                document.createElement("option");

            option.value =
                client.id;

            option.textContent =
                client.name;

            clientSelect.appendChild(
                option
            );
        }
    );


    clientLabel.appendChild(
        clientSelect
    );


    // --------------------------------
    // Повторение
    // --------------------------------

    var repeatLabel =
        document.createElement("label");

    repeatLabel.style.display =
        "flex";

    repeatLabel.style.alignItems =
        "center";

    repeatLabel.style.gap =
        "8px";

    repeatLabel.style.marginTop =
        "16px";


    var repeatCheckbox =
        document.createElement("input");

    repeatCheckbox.type =
        "checkbox";


    var repeatText =
        document.createElement("span");

    repeatText.textContent =
        "Повторять каждую неделю в течение месяца";


    repeatLabel.appendChild(
        repeatCheckbox
    );

    repeatLabel.appendChild(
        repeatText
    );


    // --------------------------------
    // Новый клиент
    // --------------------------------

    var newClientButton =
        document.createElement("button");

    newClientButton.className =
        "primary-button";

    newClientButton.style.marginTop =
        "10px";

    newClientButton.textContent =
        "Добавить нового клиента";


    newClientButton.addEventListener(
    "click",
    async function() {

        var name =
            prompt("Введите имя клиента");

        if (!name) {
            return;
        }


        var newClient =
            await createClient(name);

        if (!newClient) {
            return;
        }


        // Добавляем нового клиента
        // прямо в открытый список

        var option =
            document.createElement("option");

        option.value =
            newClient.id;

        option.textContent =
            newClient.name;

        clientSelect.appendChild(
            option
        );


        // Автоматически выбираем
        // только что созданного клиента

        clientSelect.value =
            newClient.id;


        // Обновляем список клиентов
        // в основном интерфейсе

        renderClients();
    }
);
    // --------------------------------
    // Добавить тренировку
    // --------------------------------

    var saveButton =
        document.createElement("button");

    saveButton.className =
        "primary-button";

    saveButton.style.marginTop =
        "16px";

    saveButton.textContent =
        "Добавить тренировку";


    saveButton.addEventListener(
        "click",
        async function() {

            if (!clientSelect.value) {

                alert(
                    "Выберите клиента"
                );

                return;
            }


            if (!dateInput.value) {

                alert(
                    "Укажите дату"
                );

                return;
            }


            if (!timeInput.value) {

                alert(
                    "Укажите время"
                );

                return;
            }


            var client =
                getClientById(
                    clientSelect.value
                );

            if (!client) {
                return;
            }


            try {

                // --------------------------------
                // Формируем даты
                // --------------------------------

                var startDate =
                    new Date(
                        dateInput.value +
                        "T00:00:00"
                    );


                var dates = [
                    dateInput.value
                ];


                if (repeatCheckbox.checked) {

                    for (
                        var i = 1;
                        i <= 3;
                        i++
                    ) {

                        var nextDate =
                            new Date(
                                startDate
                            );

                        nextDate.setDate(
                            startDate.getDate() +
                            (i * 7)
                        );


                        var year =
                            nextDate.getFullYear();

                        var month =
                            String(
                                nextDate.getMonth() + 1
                            ).padStart(
                                2,
                                "0"
                            );

                        var day =
                            String(
                                nextDate.getDate()
                            ).padStart(
                                2,
                                "0"
                            );


                        dates.push(
                            year +
                            "-" +
                            month +
                            "-" +
                            day
                        );
                    }
                }


                // --------------------------------
                // Общий ID повторения
                // --------------------------------

                var recurringId =
                    repeatCheckbox.checked
                        ? (
                            "recurring-" +
                            Date.now() +
                            "-" +
                            Math.random()
                                .toString(36)
                                .substring(2, 9)
                        )
                        : null;


                // --------------------------------
                // Создаём тренировки
                // --------------------------------

                for (
                    var i = 0;
                    i < dates.length;
                    i++
                ) {

                    var workoutDate =
                        dates[i];


                    var response =
                        await fetch(
                            "/api/workouts",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify({

                                        client_id:
                                            client.id,

                                        date:
                                            workoutDate,

                                        time:
                                            timeInput.value,

                                        status:
                                            "planned",

                                        recurring_id:
                                            recurringId
                                    })
                            }
                        );


                    if (!response.ok) {

                        throw new Error(
                            "Не удалось сохранить тренировку"
                        );
                    }
                    await loadClients();
                    renderClients();

                    var data =
                        await response.json();


                    var workout =
                        {

                            id:
                                data.workout.id,

                            clientId:
                                client.id,

                            clientName:
                                client.name,

                            date:
                                workoutDate,

                            time:
                                timeInput.value,

                            status:
                                "planned",

                            recurringId:
                                recurringId,

                            exercises:
                                []
                        };


                    workouts.push(
                        workout
                    );
                }


                // --------------------------------
                // Сохраняем и обновляем календарь
                // --------------------------------

                saveData();

                modal.remove();

                renderCalendar();


            } catch (error) {

                console.error(
                    "Ошибка добавления тренировки:",
                    error
                );

                alert(
                    "Не удалось добавить тренировку"
                );
            }
        }
    );


    // --------------------------------
    // Старт-тест
    // --------------------------------

    var testButton =
        document.createElement("button");

    testButton.className =
        "primary-button";

    testButton.style.marginTop =
        "10px";

    testButton.textContent =
        "Старт-тест";


    testButton.addEventListener(
        "click",
        async function() {

            if (!dateInput.value) {

                alert(
                    "Укажите дату"
                );

                return;
            }


            if (!timeInput.value) {

                alert(
                    "Укажите время"
                );

                return;
            }


            var testName =
                prompt("Введите имя");

            if (!testName) {
                return;
            }


            testName =
                testName.trim();


            if (!testName) {
                return;
            }


            var workout = {

                clientId:
                    null,

                clientName:
                    "",

                testName:
                    testName,

                date:
                    dateInput.value,

                time:
                    timeInput.value,

                status:
                    "planned",

                recurringId:
                    null,

                exercises:
                    []
            };


            try {

                var response =
                    await fetch(
                        "/api/workouts",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    client_id:
                                        null,

                                    date:
                                        workout.date,

                                    time:
                                        workout.time,

                                    status:
                                        workout.status,

                                    recurring_id:
                                        null,

                                    test_name:
                                        workout.testName
                                })
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        "Не удалось сохранить старт-тест"
                    );
                }


                var data =
                    await response.json();


                workout.id =
                    data.workout.id;


                workouts.push(
                    workout
                );


                saveData();

                modal.remove();

                renderCalendar();


            } catch (error) {

                console.error(
                    "Ошибка добавления старт-теста:",
                    error
                );

                alert(
                    "Не удалось добавить старт-тест"
                );
            }
        }
    );


    // --------------------------------
    // Собираем окно
    // --------------------------------

    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );

    content.appendChild(
        dateLabel
    );

    content.appendChild(
        timeLabel
    );

    content.appendChild(
        clientLabel
    );

    content.appendChild(
        repeatLabel
    );

    content.appendChild(
    newClientButton
);

content.appendChild(
    testButton
);

content.appendChild(
    saveButton
);


    modal.appendChild(
        content
    );

    document.body.appendChild(
        modal
    );
}

// ------------------------------------
// Клиенты — список
// ------------------------------------

function renderClients() {

    var list =
        document.getElementById(
            "clients-list"
        );

    if (!list) {
        return;
    }


    list.innerHTML = "";


    if (clients.length === 0) {

        var empty =
            document.createElement(
                "p"
            );

        empty.className =
            "empty-state";

        empty.textContent =
            "Клиентов пока нет";

        list.appendChild(
            empty
        );

        return;
    }


    clients.forEach(
        function(client) {

            var item =
                document.createElement(
                    "div"
                );

            item.className =
                "workout";

            item.style.marginBottom =
                "8px";

            item.textContent =
                client.name;


            item.addEventListener(
                "click",
                function() {

                    openClientCard(
                        client.id
                    );
                }
            );


            list.appendChild(
                item
            );
        }
    );
}
function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
// ===============================
// ===============================
// ПРОГРАММЫ
// ===============================
function renderPrograms() {

    var container =
        document.getElementById(
            "programs-list"
        );

    if (!container) {
        return;
    }


    if (
        !clients ||
        clients.length === 0
    ) {

        container.innerHTML = `
            <p class="empty-state">
                Клиентов пока нет
            </p>
        `;

        return;
    }


    container.innerHTML = "";


    clients.forEach(
        function(client) {

            var card =
                document.createElement(
                    "div"
                );

            card.className =
                "workout";

            card.style.marginBottom =
                "8px";

            card.style.cursor =
                "pointer";


            var name =
                document.createElement(
                    "div"
                );

            name.textContent =
                client.name ||
                "Без имени";


            card.appendChild(
                name
            );


            if (client.goal) {

                var goal =
                    document.createElement(
                        "div"
                    );

                goal.textContent =
                    client.goal;

                goal.style.fontSize =
                    "13px";

                goal.style.opacity =
                    "0.6";

                goal.style.marginTop =
                    "4px";


                card.appendChild(
                    goal
                );
            }


            card.addEventListener(
                "click",
                function() {

                    openProgramClient(
                        client.id
                    );
                }
            );


            container.appendChild(
                card
            );
        }
    );
}


async function openProgramClient(
    clientId
) {

    var client =
        getClientById(
            clientId
        );

    if (!client) {
        return;
    }


    var container =
        document.getElementById(
            "programs-list"
        );

    if (!container) {
        return;
    }


    container.innerHTML = "";


    // Назад

    var backButton =
        document.createElement(
            "button"
        );

    backButton.className =
        "primary-button";

    backButton.style.marginBottom =
        "16px";

    backButton.textContent =
        "← Назад";


    backButton.addEventListener(
        "click",
        function() {

            renderPrograms();

        }
    );


    container.appendChild(
        backButton
    );


    // Заголовок

    var title =
        document.createElement(
            "h2"
        );

    title.textContent =
        client.name;


    container.appendChild(
        title
    );


    // Загрузка

    var loading =
        document.createElement(
            "p"
        );

    loading.className =
        "empty-state";

    loading.textContent =
        "Загрузка программы...";


    container.appendChild(
        loading
    );


    try {

        var response =
            await fetch(
                "/api/programs/" +
                encodeURIComponent(
                    clientId
                )
            );


        var data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Не удалось загрузить программу"
            );
        }


        loading.remove();


        renderProgramEditor(
            container,
            client,
            data
        );


    } catch (error) {

        console.error(
            "Ошибка загрузки программы:",
            error
        );


        loading.textContent =
            "Не удалось загрузить программу";
    }
}


function renderProgramEditor(
    container,
    client,
    program
) {

    var programTitle =
        document.createElement("h3");

    programTitle.textContent =
        "Программа";

    container.appendChild(
        programTitle
    );


    var blocks =
        program.blocks || [];


    // --------------------------------
    // Уже существующие блоки
    // --------------------------------

    if (blocks.length === 0) {

        var empty =
            document.createElement("p");

        empty.className =
            "empty-state";

        empty.textContent =
            "Блоков программы пока нет";

        container.appendChild(
            empty
        );

    } else {

        blocks.forEach(
            function(block) {

                var blockCard =
                    document.createElement("div");

                blockCard.className =
                    "exercise-card";


                // Заголовок блока

                var blockTitle =
                    document.createElement("div");

                blockTitle.className =
                    "exercise-card-title";

                blockTitle.textContent =
                    "Блок " +
                    block.blockOrder;

                blockCard.appendChild(
                    blockTitle
                );
// --------------------------------
// Кнопки управления блоком
// --------------------------------

var blockActions =
    document.createElement("div");

blockActions.style.display =
    "flex";

blockActions.style.gap =
    "8px";

blockActions.style.marginTop =
    "12px";


// Изменить блок

var editBlockButton =
    document.createElement("button");

editBlockButton.className =
    "primary-button";

editBlockButton.textContent =
    "Изменить блок";

editBlockButton.style.flex =
    "1";

editBlockButton.addEventListener(
    "click",
    function() {

        openProgramBlockEditor(
            client.id,
            block
        );

    }
);


// Удалить блок

var deleteBlockButton =
    document.createElement("button");

deleteBlockButton.className =
    "primary-button";

deleteBlockButton.textContent =
    "Удалить блок";

deleteBlockButton.style.flex =
    "1";

deleteBlockButton.style.background =
    "#f1f1f1";

deleteBlockButton.style.color =
    "#d32f2f";

deleteBlockButton.addEventListener(
    "click",
    async function() {

        var confirmed =
            confirm(
                "Удалить этот блок программы?"
            );

        if (!confirmed) {
            return;
        }

        try {

            var response =
                await fetch(
                    "/api/program-blocks/" +
                    encodeURIComponent(
                        block.id
                    ),
                    {
                        method: "DELETE"
                    }
                );

            var data =
                await response.json();

            if (!response.ok) {

                throw new Error(
                    data.error ||
                    "Не удалось удалить блок"
                );
            }

            openProgramClient(
                client.id
            );

        } catch (error) {

            console.error(
                "Ошибка удаления блока:",
                error
            );

            alert(
                error.message ||
                "Не удалось удалить блок"
            );
        }
    }
);

blockActions.appendChild(
    editBlockButton
);

blockActions.appendChild(
    deleteBlockButton
);

blockCard.appendChild(
    blockActions
);
                // Упражнения

                if (
                    block.exercises &&
                    block.exercises.length > 0
                ) {

                    block.exercises.forEach(
                        function(exercise, index) {

                            var exerciseRow =
                                document.createElement("div");

                            exerciseRow.style.marginTop =
                                "12px";

                            exerciseRow.style.paddingTop =
                                "10px";

                            exerciseRow.style.borderTop =
                                "1px solid #eee";


                            var exerciseName =
                                document.createElement("div");

                            exerciseName.style.fontWeight =
                                "600";

                            exerciseName.textContent =
                                (index + 1) +
                                ". " +
                                exercise.name;


                            exerciseRow.appendChild(
                                exerciseName
                            );


                            var exerciseInfo =
                                document.createElement("div");

                            exerciseInfo.style.fontSize =
                                "13px";

                            exerciseInfo.style.opacity =
                                "0.7";

                            exerciseInfo.style.marginTop =
                                "5px";

                            var displayedWeight =
    exercise.weight !== null &&
    exercise.weight !== undefined &&
    exercise.weight !== ""
        ? exercise.weight
        : exercise.clientWeight !== null &&
          exercise.clientWeight !== undefined &&
          exercise.clientWeight !== ""
            ? exercise.clientWeight
            : null;

exerciseInfo.textContent =
    "Вес: " +
    (
        displayedWeight !== null
            ? displayedWeight + " кг"
            : "не указан"
    ) +
    " · Подходов: " +
    exercise.setsCount +
    " · Количество: " +
    (
        exercise.reps ||
        "—"
    );
                            exerciseRow.appendChild(
                                exerciseInfo
                            );

                            // Вес клиента
if (
    exercise.clientWeight !== null &&
    exercise.clientWeight !== undefined &&
    exercise.clientWeight !== ""
) {

    var clientWeightInfo =
        document.createElement("div");

    clientWeightInfo.style.fontSize =
        "13px";

    clientWeightInfo.style.marginTop =
        "4px";

    clientWeightInfo.style.opacity =
        "0.7";

    clientWeightInfo.textContent =
        "Вес клиента: " +
        exercise.clientWeight +
        " кг";

    exerciseRow.appendChild(
        clientWeightInfo
    );
}
                            if (exercise.comment) {

                                var comment =
                                    document.createElement("div");

                                comment.style.fontSize =
                                    "13px";

                                comment.style.marginTop =
                                    "5px";

                                comment.style.opacity =
                                    "0.7";

                                comment.textContent =
                                    "Комментарий: " +
                                    exercise.comment;

                                exerciseRow.appendChild(
                                    comment
                                );
                            }


                            blockCard.appendChild(
                                exerciseRow
                            );
                        }
                    );

                } else {

                    var emptyExercises =
                        document.createElement("p");

                    emptyExercises.className =
                        "empty-state";

                    emptyExercises.textContent =
                        "Упражнений пока нет";

                    blockCard.appendChild(
                        emptyExercises
                    );
                }


                container.appendChild(
                    blockCard
                );
            }
        );
    }


    // --------------------------------
    // Добавить блок
    // --------------------------------

    var addBlockButton =
        document.createElement("button");

    addBlockButton.className =
        "primary-button";

    addBlockButton.style.marginTop =
        "16px";

    addBlockButton.textContent =
        "+ Добавить блок";


    addBlockButton.addEventListener(
        "click",
        function() {

            openProgramBlockConstructor(
                client.id
            );

        }
    );


    container.appendChild(
        addBlockButton
    );
}
function openProgramExerciseCatalog(
    onSelect
) {

    var modal =
        document.createElement("div");

    modal.className =
        "workout-modal";


    var content =
        document.createElement("div");

    content.className =
        "workout-modal-content";


    // --------------------------------
    // Закрытие каталога
    // --------------------------------

    var closeButton =
        document.createElement("button");

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";


    closeButton.addEventListener(
        "click",
        function() {

            modal.remove();
        }
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h2");

    title.textContent =
        "Выберите упражнение";


    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );


    // --------------------------------
    // Поиск
    // --------------------------------

    var searchInput =
        document.createElement("input");

    searchInput.type =
        "text";

    searchInput.placeholder =
        "Поиск упражнения";

    searchInput.className =
        "exercise-search";


    content.appendChild(
        searchInput
    );


    // --------------------------------
    // Каталог
    // --------------------------------

    var catalog =
        document.createElement("div");

    catalog.className =
        "exercise-catalog";


    content.appendChild(
        catalog
    );


    // --------------------------------
    // Добавленные упражнения
    // --------------------------------

    var customExercises =
        [];


    // --------------------------------
    // Рендер каталога
    // --------------------------------

    function renderCatalog(
        searchText
    ) {

        catalog.innerHTML =
            "";


        var query =
            String(
                searchText || ""
            )
                .trim()
                .toLowerCase();


        var categories =
            {};


        // Стандартные упражнения

        Object.keys(
            exerciseCatalog
        ).forEach(
            function(category) {

                categories[
                    category
                ] =
                    exerciseCatalog[
                        category
                    ].slice();
            }
        );


        // Добавленные упражнения

        categories[
            "Добавленные упражнения"
        ] =
            customExercises.map(
                function(exercise) {

                    return exercise.name;
                }
            );


        Object.keys(
            categories
        ).forEach(
            function(category) {

                var exercises =
                    categories[
                        category
                    ] || [];


                exercises =
                    exercises.filter(
                        function(exerciseName) {

                            return exerciseName
                                .toLowerCase()
                                .includes(
                                    query
                                );
                        }
                    );


                // Пустую категорию не показываем.
                // Для "Добавленных упражнений"
                // кнопка "+" находится отдельно.

                if (
                    !exercises.length
                ) {

                    return;
                }


                var categoryBlock =
                    document.createElement(
                        "div"
                    );

                categoryBlock.className =
                    "exercise-category";


                var categoryTitle =
                    document.createElement(
                        "div"
                    );

                categoryTitle.className =
                    "exercise-category-title";

                categoryTitle.textContent =
                    category;


                categoryBlock.appendChild(
                    categoryTitle
                );


                var exerciseList =
                    document.createElement(
                        "div"
                    );

                exerciseList.className =
                    "exercise-list";


                exercises.forEach(
                    function(exerciseName) {

                        var button =
                            document.createElement(
                                "button"
                            );

                        button.className =
                            "exercise-option";

                        button.textContent =
                            exerciseName;


                        button.addEventListener(
                            "click",
                            function() {

                                modal.remove();

                                onSelect(
                                    exerciseName,
                                    category
                                );
                            }
                        );


                        exerciseList.appendChild(
                            button
                        );
                    }
                );


                categoryBlock.appendChild(
                    exerciseList
                );


                catalog.appendChild(
                    categoryBlock
                );
            }
        );
    }


    // --------------------------------
    // Плавающая кнопка "+"
    // --------------------------------

    var addButton =
        document.createElement("button");

    addButton.type =
        "button";

    addButton.textContent =
        "+";

    addButton.setAttribute(
        "aria-label",
        "Добавить упражнение"
    );


    addButton.style.position =
        "fixed";

    addButton.style.right =
        "20px";

    addButton.style.bottom =
        "20px";

    addButton.style.width =
        "56px";

    addButton.style.height =
        "56px";

    addButton.style.borderRadius =
        "50%";

    addButton.style.border =
        "none";

    addButton.style.background =
        "#4da6ff";

    addButton.style.color =
        "#ffffff";

    addButton.style.fontSize =
        "32px";

    addButton.style.fontWeight =
        "400";

    addButton.style.lineHeight =
        "56px";

    addButton.style.padding =
        "0";

    addButton.style.textAlign =
        "center";

    addButton.style.cursor =
        "pointer";

    addButton.style.zIndex =
        "10001";

    addButton.style.boxShadow =
        "0 4px 14px rgba(0, 0, 0, 0.2)";


    // --------------------------------
    // Окно добавления упражнения
    // --------------------------------

    function openAddExerciseModal() {

        var overlay =
            document.createElement("div");

        overlay.style.position =
            "fixed";

        overlay.style.inset =
            "0";

        overlay.style.background =
            "rgba(0, 0, 0, 0.45)";

        overlay.style.display =
            "flex";

        overlay.style.alignItems =
            "center";

        overlay.style.justifyContent =
            "center";

        overlay.style.padding =
            "20px";

        overlay.style.zIndex =
            "10002";


        var addWindow =
            document.createElement("div");

        addWindow.style.width =
            "100%";

        addWindow.style.maxWidth =
            "360px";

        addWindow.style.background =
            "#ffffff";

        addWindow.style.borderRadius =
            "18px";

        addWindow.style.padding =
            "22px";

        addWindow.style.boxSizing =
            "border-box";

        addWindow.style.boxShadow =
            "0 10px 40px rgba(0, 0, 0, 0.25)";


        var addTitle =
            document.createElement("h3");

        addTitle.textContent =
            "Новое упражнение";

        addTitle.style.margin =
            "0 0 16px 0";


        var addInput =
            document.createElement("input");

        addInput.type =
            "text";

        addInput.placeholder =
            "Название упражнения";

        addInput.enterKeyHint =
            "done";

        addInput.autocomplete =
            "off";

        addInput.style.width =
            "100%";

        addInput.style.boxSizing =
            "border-box";

        addInput.style.padding =
            "13px 14px";

        addInput.style.border =
            "1px solid #d0d0d0";

        addInput.style.borderRadius =
            "10px";

        addInput.style.fontSize =
            "16px";

        addInput.style.outline =
            "none";


        var saveButton =
            document.createElement("button");

        saveButton.type =
            "button";

        saveButton.textContent =
            "Добавить";

        saveButton.style.width =
            "100%";

        saveButton.style.marginTop =
            "12px";

        saveButton.style.padding =
            "13px";

        saveButton.style.border =
            "none";

        saveButton.style.borderRadius =
            "10px";

        saveButton.style.background =
            "#4da6ff";

        saveButton.style.color =
            "#ffffff";

        saveButton.style.fontSize =
            "16px";

        saveButton.style.cursor =
            "pointer";


        addWindow.appendChild(
            addTitle
        );

        addWindow.appendChild(
            addInput
        );

        addWindow.appendChild(
            saveButton
        );


        overlay.appendChild(
            addWindow
        );


        document.body.appendChild(
            overlay
        );


        // --------------------------------
        // Сохранение
        // --------------------------------

        async function saveExercise() {

            var name =
                addInput.value.trim();


            if (!name) {

                addInput.focus();

                return;
            }


            saveButton.disabled =
                true;

            saveButton.textContent =
                "Сохранение...";


            try {

                var response =
                    await fetch(
                        "/api/exercises/custom",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    {
                                        name:
                                            name
                                    }
                                )
                        }
                    );


                var data =
                    await response.json();


                if (
                    !response.ok ||
                    !data.success
                ) {

                    alert(
                        data.error ||
                        "Не удалось добавить упражнение"
                    );

                    saveButton.disabled =
                        false;

                    saveButton.textContent =
                        "Добавить";

                    addInput.focus();

                    return;
                }


                // Добавляем в локальный список

                customExercises.push(
                    data.exercise
                );


                // Закрываем окно добавления

                overlay.remove();


                // Закрываем каталог

                modal.remove();


                // Сразу добавляем упражнение
                // в текущую программу

                onSelect(
                    data.exercise.name,
                    data.exercise.category
                );


            } catch (
                error
            ) {

                console.error(
                    error
                );


                alert(
                    "Ошибка при добавлении упражнения"
                );


                saveButton.disabled =
                    false;

                saveButton.textContent =
                    "Добавить";

                addInput.focus();
            }
        }


        // --------------------------------
        // Кнопка "Готово" на клавиатуре
        // --------------------------------

        addInput.addEventListener(
            "keydown",
            function(event) {

                if (
                    event.key ===
                    "Enter"
                ) {

                    event.preventDefault();

                    saveExercise();
                }
            }
        );


        saveButton.addEventListener(
            "click",
            saveExercise
        );


        // Закрытие по нажатию
        // вне окна

        overlay.addEventListener(
            "click",
            function(event) {

                if (
                    event.target ===
                    overlay
                ) {

                    overlay.remove();
                }
            }
        );


        // Сразу открываем клавиатуру

        setTimeout(
            function() {

                addInput.focus();

            },
            100
        );
    }


    addButton.addEventListener(
        "click",
        openAddExerciseModal
    );


    // --------------------------------
    // Загрузка добавленных упражнений
    // --------------------------------

    fetch(
        "/api/exercises/custom"
    )
        .then(
            function(response) {

                return response.json();
            }
        )
        .then(
            function(data) {

                if (
                    data &&
                    data.success &&
                    Array.isArray(
                        data.exercises
                    )
                ) {

                    customExercises =
                        data.exercises;
                }


                renderCatalog(
                    searchInput.value
                );
            }
        )
        .catch(
            function(error) {

                console.error(
                    error
                );

                renderCatalog(
                    searchInput.value
                );
            }
        );


    // --------------------------------
    // Поиск
    // --------------------------------

    searchInput.addEventListener(
        "input",
        function() {

            renderCatalog(
                searchInput.value
            );
        }
    );


    // --------------------------------
    // Вывод
    // --------------------------------

    modal.appendChild(
        content
    );

    modal.appendChild(
        addButton
    );


    document.body.appendChild(
        modal
    );
}  // --------------------------------
function openProgramBlockConstructor(
    clientId
) {

    var client =
        getClientById(clientId);

    if (!client) {
        return;
    }


    closeExistingModal();


    var modal =
        document.createElement("div");

    modal.className =
        "workout-modal";


    var content =
        document.createElement("div");

    content.className =
        "workout-modal-content";

    // Закрытие
    // --------------------------------

    var closeButton =
        document.createElement("button");

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";


    closeButton.addEventListener(
        "click",
        function() {

            modal.remove();

            openProgramClient(
                clientId
            );
        }
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h2");

    title.textContent =
        "Новый блок";

    // --------------------------------
    // Заголовок упражнений
    // --------------------------------

    var exercisesTitle =
        document.createElement("h3");

    exercisesTitle.style.marginTop =
        "20px";

    exercisesTitle.textContent =
        "Упражнения";


    // --------------------------------
    // Контейнер упражнений
    // --------------------------------

    var exercisesContainer =
        document.createElement("div");

    exercisesContainer.id =
        "program-builder-exercises";


    // --------------------------------
    // Данные конструктора
    // --------------------------------

    var exercises = [];


    // --------------------------------
    // Рендер упражнений
    // --------------------------------

    function renderBuilderExercises() {

        exercisesContainer.innerHTML = "";


        if (exercises.length === 0) {

            var empty =
                document.createElement("p");

            empty.className =
                "empty-state";

            empty.textContent =
                "Добавьте упражнения в блок";

            exercisesContainer.appendChild(
                empty
            );

            return;
        }


        exercises.forEach(
            function(exercise, index) {

                var card =
                    document.createElement("div");

                card.className =
                    "exercise-card";

                card.style.marginTop =
                    "12px";


                // --------------------------------
                // Верхняя строка
                // --------------------------------

                var header =
                    document.createElement("div");

                header.className =
                    "exercise-card-header";


                var name =
                    document.createElement("div");

                name.className =
                    "exercise-card-title";

                name.textContent =
                    (index + 1) +
                    ". " +
                    exercise.name;


                var deleteButton =
                    document.createElement("button");

                deleteButton.className =
                    "exercise-delete";

                deleteButton.textContent =
                    "×";


                deleteButton.addEventListener(
                    "click",
                    function() {

                        exercises.splice(
                            index,
                            1
                        );

                        renderBuilderExercises();
                    }
                );


                header.appendChild(
                    name
                );

                header.appendChild(
                    deleteButton
                );

                card.appendChild(
                    header
                );


                // --------------------------------
                // Вес
                // --------------------------------

                var weightLabel =
                    document.createElement("label");

                weightLabel.textContent =
                    "Вес, кг";


                var weightInput =
                    document.createElement("input");

                weightInput.type =
                    "text";

                weightInput.inputMode =
                    "decimal";

                weightInput.placeholder =
                    "Например, 2/3/3/4";

                weightInput.placeholder =
                    "Оставить пустым";

                weightInput.value =
                    exercise.weight;

                weightInput.disabled = false;

weightInput.addEventListener(
    "input",
    function() {

        exercise.weight =
            weightInput.value;

        var parts =
            weightInput.value
                .split("/")
                .map(function(value) {
                    return value.trim();
                })
                .filter(function(value) {
                    return value !== "";
                });

        if (
            parts.length === 3 ||
            parts.length === 4
        ) {
            exercise.setsCount =
                parts.length;

            setsSelect.value =
                String(parts.length);
        }
    }
);

                weightLabel.appendChild(
                    weightInput
                );

                card.appendChild(
                    weightLabel
                );
// Вес клиента

if (
    exercise.clientWeight !== null &&
    exercise.clientWeight !== undefined &&
    exercise.clientWeight !== ""
) {

    var clientWeightInfo =
        document.createElement("div");

    clientWeightInfo.style.fontSize =
        "13px";

    clientWeightInfo.style.marginTop =
        "6px";

    clientWeightInfo.style.opacity =
        "0.7";

    clientWeightInfo.textContent =
        "Вес клиента: " +
        exercise.clientWeight +
        " кг";

    card.appendChild(
        clientWeightInfo
    );
}

                // --------------------------------
                // Подходы
                // --------------------------------

                var setsLabel =
                    document.createElement("label");

                setsLabel.textContent =
                    "Подход";


                var setsSelect =
                    document.createElement("select");


                [3, 4].forEach(
                    function(value) {

                        var option =
                            document.createElement("option");

                        option.value =
                            value;

                        option.textContent =
                            value;

                        if (
                            Number(exercise.setsCount) ===
                            value
                        ) {

                            option.selected =
                                true;
                        }

                        setsSelect.appendChild(
                            option
                        );
                    }
                );


                setsSelect.addEventListener(
                    "change",
                    function() {

                        exercise.setsCount =
                            Number(
                                setsSelect.value
                            );
                    }
                );


                setsLabel.appendChild(
                    setsSelect
                );

                card.appendChild(
                    setsLabel
                );


                // --------------------------------
                // Количество
                // --------------------------------

                var repsLabel =
                    document.createElement("label");

                repsLabel.textContent =
                    "Количество";


                var repsInput =
                    document.createElement("input");

                repsInput.type = "text";
                repsInput.inputMode = "text";
                repsInput.enterKeyHint = "done";
                repsInput.placeholder = "Например, 10 или 12/10/10/8";

                repsInput.value =
                    exercise.reps;


                repsInput.addEventListener(
    "input",
    function() {

        exercise.reps =
            repsInput.value;

        var parts =
            repsInput.value
                .split("/")
                .map(function(value) {
                    return value.trim();
                })
                .filter(function(value) {
                    return value !== "";
                });

        if (
            parts.length === 3 ||
            parts.length === 4
        ) {
            exercise.setsCount =
                parts.length;

            setsSelect.value =
                String(parts.length);
        }
    }
);


                repsLabel.appendChild(
                    repsInput
                );

                card.appendChild(
                    repsLabel
                );


                // --------------------------------
                // Комментарий
                // --------------------------------

                var commentLabel =
                    document.createElement("label");

                commentLabel.textContent =
                    "Комментарий";


                var commentInput =
                    document.createElement("textarea");

                commentInput.placeholder =
                    "Комментарий к упражнению";

                commentInput.value =
                    exercise.comment;


                commentInput.addEventListener(
                    "input",
                    function() {

                        exercise.comment =
                            commentInput.value;
                    }
                );


                commentLabel.appendChild(
                    commentInput
                );

                card.appendChild(
                    commentLabel
                );


                exercisesContainer.appendChild(
                    card
                );
            }
        );
    }


    // --------------------------------
    // Добавить упражнение
    // --------------------------------

    var addExerciseButton =
        document.createElement("button");

    addExerciseButton.className =
        "primary-button";

    addExerciseButton.style.marginTop =
        "12px";

    addExerciseButton.textContent =
        "+ Добавить упражнение";


    addExerciseButton.addEventListener(
        "click",
        function() {

            openProgramExerciseCatalog(
                function(exerciseName, category) {

                    exercises.push({

                        name:
                            exerciseName,

                        category:
                            category,

                        weight:
                            "",

                        setsCount:
                            3,

                        reps:
                            "",

                        comment:
                            ""
                    });


                    renderBuilderExercises();
                }
            );

        }
    );


    // --------------------------------
    // Сохранить блок
    // --------------------------------

    var saveButton =
        document.createElement("button");

    saveButton.className =
        "primary-button";

    saveButton.style.marginTop =
        "20px";

    saveButton.textContent =
        "Сохранить блок";


    saveButton.addEventListener(
        "click",
        async function() {

            if (exercises.length === 0) {

                alert(
                    "Добавьте хотя бы одно упражнение"
                );

                return;
            }


            try {

                var response =
                    await fetch(
                        "/api/programs/" +
                        encodeURIComponent(
                            clientId
                        ) +
                        "/blocks",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    exercises:
                                        exercises.map(
                                            function(exercise) {

                                                return {

                                                    name:
                                                        exercise.name,

                                                    weight:
                                                    exercise.weight === ""
                                                        ? null
                                                        : String(
                                                            exercise.weight
                                                        ).trim(),
                                                    setsCount:
                                                        Number(
                                                            exercise.setsCount
                                                        ),


                                                        reps:
                                                        exercise.reps === ""
                                                            ? null
                                                            : String(
                                                                exercise.reps
                                                            ).trim(),

                                                    comment:
                                                        exercise.comment ||
                                                        ""
                                                };
                                            }
                                        )
                                })
                        }
                    );


                var data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.error ||
                        "Не удалось сохранить блок"
                    );
                }


                modal.remove();


                openProgramClient(
                    clientId
                );


            } catch (error) {

                console.error(
                    "Ошибка сохранения блока:",
                    error
                );

                alert(
                    error.message ||
                    "Не удалось сохранить блок"
                );
            }
        }
    );


    // --------------------------------
    // Собираем окно
    // --------------------------------

    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );

    content.appendChild(
        exercisesTitle
    );

    content.appendChild(
        exercisesContainer
    );

    content.appendChild(
        addExerciseButton
    );

    content.appendChild(
        saveButton
    );


    modal.appendChild(
        content
    );


    document.body.appendChild(
        modal
    );


    renderBuilderExercises();
}
function openProgramBlockEditor(
    clientId,
    block
) {

    var client =
        getClientById(clientId);

    if (!client || !block) {
        return;
    }

    closeExistingModal();

    var modal =
        document.createElement("div");

    modal.className =
        "workout-modal";

    var content =
        document.createElement("div");

    content.className =
        "workout-modal-content";


    // --------------------------------
    // Закрытие
    // --------------------------------

    var closeButton =
        document.createElement("button");

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";

    closeButton.addEventListener(
        "click",
        function() {

            modal.remove();

            openProgramClient(
                clientId
            );

        }
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h2");

    title.textContent =
        "Изменить блок";

   // --------------------------------
    // Заголовок упражнений
    // --------------------------------

    var exercisesTitle =
        document.createElement("h3");

    exercisesTitle.style.marginTop =
        "20px";

    exercisesTitle.textContent =
        "Упражнения";


    // --------------------------------
    // Данные упражнений
    // --------------------------------

    var exercises =
        (block.exercises || []).map(
            function(exercise) {

                return {

    name:
        exercise.name,

    category:
        exercise.category || "",

    weight:
        exercise.weight || "",

    clientWeight:
        exercise.clientWeight || "",

    setsCount:
        Number(
            exercise.setsCount
        ) || 3,

    reps:
        exercise.reps || "",

    comment:
        exercise.comment || ""
};
            }
        );


    var exercisesContainer =
        document.createElement("div");


    // --------------------------------
    // Рендер упражнений
    // --------------------------------

    function renderEditorExercises() {

        exercisesContainer.innerHTML =
            "";

        if (
            exercises.length === 0
        ) {

            var empty =
                document.createElement("p");

            empty.className =
                "empty-state";

            empty.textContent =
                "Добавьте упражнения в блок";

            exercisesContainer.appendChild(
                empty
            );

            return;
        }


        exercises.forEach(
            function(exercise, index) {

                var card =
                    document.createElement("div");

                card.className =
                    "exercise-card";

                card.style.marginTop =
                    "12px";


                // Верхняя строка

                var header =
                    document.createElement("div");

                header.className =
                    "exercise-card-header";


                var name =
                    document.createElement("div");

                name.className =
                    "exercise-card-title";

                name.textContent =
                    (index + 1) +
                    ". " +
                    exercise.name;


                var deleteButton =
                    document.createElement("button");

                deleteButton.className =
                    "exercise-delete";

                deleteButton.textContent =
                    "×";

                deleteButton.addEventListener(
                    "click",
                    function() {

                        exercises.splice(
                            index,
                            1
                        );

                        renderEditorExercises();
                    }
                );


                header.appendChild(
                    name
                );

                header.appendChild(
                    deleteButton
                );

                card.appendChild(
                    header
                );


                // Вес

                var weightLabel =
                    document.createElement("label");

                weightLabel.textContent =
                    "Вес, кг";


                var weightInput =
                    document.createElement("input");

                weightInput.type =
                    "text";

                weightInput.inputMode =
                    "decimal";

                weightInput.placeholder =
                    "Например, 2/3/3/4";

                weightInput.value =
                    exercise.weight || "";


                weightInput.addEventListener(
                    "input",
                    function() {

                        exercise.weight =
                            weightInput.value;

                        var parts =
                            weightInput.value
                                .split("/")
                                .map(
                                    function(value) {
                                        return value.trim();
                                    }
                                )
                                .filter(
                                    function(value) {
                                        return value !== "";
                                    }
                                );

                        if (
                            parts.length === 3 ||
                            parts.length === 4
                        ) {

                            exercise.setsCount =
                                parts.length;

                            setsSelect.value =
                                String(
                                    parts.length
                                );
                        }
                    }
                );


                weightLabel.appendChild(
                    weightInput
                );

                card.appendChild(
                    weightLabel
                );

// Вес клиента

if (
    exercise.clientWeight !== null &&
    exercise.clientWeight !== undefined &&
    exercise.clientWeight !== ""
) {

    var clientWeightInfo =
        document.createElement("div");

    clientWeightInfo.style.fontSize =
        "13px";

    clientWeightInfo.style.marginTop =
        "6px";

    clientWeightInfo.style.opacity =
        "0.7";

    clientWeightInfo.textContent =
        "Вес клиента: " +
        exercise.clientWeight +
        " кг";

    card.appendChild(
        clientWeightInfo
    );
}
                // Подходы

                var setsLabel =
                    document.createElement("label");

                setsLabel.textContent =
                    "Подход";


                var setsSelect =
                    document.createElement("select");


                [3, 4].forEach(
                    function(value) {

                        var option =
                            document.createElement("option");

                        option.value =
                            value;

                        option.textContent =
                            value;

                        if (
                            Number(
                                exercise.setsCount
                            ) === value
                        ) {

                            option.selected =
                                true;
                        }

                        setsSelect.appendChild(
                            option
                        );
                    }
                );


                setsSelect.addEventListener(
                    "change",
                    function() {

                        exercise.setsCount =
                            Number(
                                setsSelect.value
                            );
                    }
                );


                setsLabel.appendChild(
                    setsSelect
                );

                card.appendChild(
                    setsLabel
                );


                // Количество

                var repsLabel =
                    document.createElement("label");

                repsLabel.textContent =
                    "Количество";


                var repsInput =
                    document.createElement("input");

                repsInput.type =
                    "text";

                repsInput.inputMode =
                    "text";
                    repsInput.enterKeyHint = "done";

                repsInput.placeholder =
                    "Например, 10 или 12/10/10/8";

                repsInput.value =
                    exercise.reps || "";


                repsInput.addEventListener(
                    "input",
                    function() {

                        exercise.reps =
                            repsInput.value;

                        var parts =
                            repsInput.value
                                .split("/")
                                .map(
                                    function(value) {
                                        return value.trim();
                                    }
                                )
                                .filter(
                                    function(value) {
                                        return value !== "";
                                    }
                                );

                        if (
                            parts.length === 3 ||
                            parts.length === 4
                        ) {

                            exercise.setsCount =
                                parts.length;

                            setsSelect.value =
                                String(
                                    parts.length
                                );
                        }
                    }
                );


                repsLabel.appendChild(
                    repsInput
                );

                card.appendChild(
                    repsLabel
                );


                // Комментарий

                var commentLabel =
                    document.createElement("label");

                commentLabel.textContent =
                    "Комментарий";


                var commentInput =
                    document.createElement("textarea");

                commentInput.placeholder =
                    "Комментарий к упражнению";

                commentInput.value =
                    exercise.comment || "";


                commentInput.addEventListener(
                    "input",
                    function() {

                        exercise.comment =
                            commentInput.value;
                    }
                );


                commentLabel.appendChild(
                    commentInput
                );

                card.appendChild(
                    commentLabel
                );


                exercisesContainer.appendChild(
                    card
                );
            }
        );
    }


    // --------------------------------
    // Добавить упражнение
    // --------------------------------

    var addExerciseButton =
        document.createElement("button");

    addExerciseButton.className =
        "primary-button";

    addExerciseButton.style.marginTop =
        "12px";

    addExerciseButton.textContent =
        "+ Добавить упражнение";


    addExerciseButton.addEventListener(
        "click",
        function() {

            openProgramExerciseCatalog(
                function(
                    exerciseName,
                    category
                ) {

                    exercises.push({

                        name:
                            exerciseName,

                        category:
                            category,

                        weight:
                            "",

                        setsCount:
                            3,

                        reps:
                            "",

                        comment:
                            ""
                    });

                    renderEditorExercises();
                }
            );
        }
    );


    // --------------------------------
    // Сохранить изменения
    // --------------------------------

    var saveButton =
        document.createElement("button");

    saveButton.className =
        "primary-button";

    saveButton.style.marginTop =
        "20px";

    saveButton.textContent =
        "Сохранить изменения";


    saveButton.addEventListener(
        "click",
        async function() {

            if (
                exercises.length === 0
            ) {

                alert(
                    "Добавьте хотя бы одно упражнение"
                );

                return;
            }


            try {

                var response =
                    await fetch(
                        "/api/program-blocks/" +
                        encodeURIComponent(
                            block.id
                        ),
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({
                                    exercises:
                                        exercises.map(
                                            function(exercise) {

                                                return {

                                                    name:
                                                        exercise.name,

                                                    category:
                                                        exercise.category,

                                                   weight:
    exercise.weight === ""
        ? null
        : String(
            exercise.weight
        ).trim(),

clientWeight:
    exercise.clientWeight === ""
        ? null
        : String(
            exercise.clientWeight
        ).trim(),

setsCount:
    Number(
        exercise.setsCount
    ),

                                                    reps:
                                                        exercise.reps === ""
                                                            ? null
                                                            : String(
                                                                exercise.reps
                                                            ).trim(),

                                                    comment:
                                                        exercise.comment || ""
                                                };
                                            }
                                        )
                                })
                        }
                    );


                var data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.error ||
                        "Не удалось изменить блок"
                    );
                }


                modal.remove();

                openProgramClient(
                    clientId
                );


            } catch (error) {

                console.error(
                    "Ошибка изменения блока:",
                    error
                );

                alert(
                    error.message ||
                    "Не удалось изменить блок"
                );
            }
        }
    );


    // --------------------------------
    // Собираем окно
    // --------------------------------

    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );


    content.appendChild(
        exercisesTitle
    );

    content.appendChild(
        exercisesContainer
    );

    content.appendChild(
        addExerciseButton
    );

    content.appendChild(
        saveButton
    );


    modal.appendChild(
        content
    );

    document.body.appendChild(
        modal
    );


    renderEditorExercises();
}
function showProgramsList() {
    renderPrograms();
}
// ------------------------------------
// Добавление клиента
// ------------------------------------

var addClientButton =
    document.getElementById(
        "add-client"
    );


if (addClientButton) {

    addClientButton.addEventListener("click", async function() {

    var name =
        prompt("Введите имя клиента");

    if (!name) return;


    var newClient =
        await createClient(name);

    if (!newClient) return;


    renderClients();
    renderPrograms();
    renderCalendar();
});
}

// ------------------------------------
// Модальные окна
// ------------------------------------

function closeExistingModal() {

    var existing =
        document.querySelector(
            ".workout-modal"
        );

    if (existing) {
        existing.remove();
    }
}


// ------------------------------------
// ------------------------------------
// Карточка клиента
// ------------------------------------

function openClientCard(clientId) {

    var client =
        getClientById(clientId);

    if (!client) {
        return;
    }


    closeExistingModal();


    var modal =
        document.createElement(
            "div"
        );

    modal.className =
        "workout-modal";


    var content =
        document.createElement(
            "div"
        );

    content.className =
        "workout-modal-content";


    // --------------------------------
    // Кнопка закрытия
    // --------------------------------

    var closeButton =
        document.createElement(
            "button"
        );

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";


    closeButton.addEventListener(
        "click",
        function() {

            modal.remove();
        }
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement(
            "h2"
        );

    title.textContent =
        client.name;


    // --------------------------------
    // Поля клиента
    // --------------------------------

    var fields =
        document.createElement(
            "div"
        );

    fields.className =
        "client-fields";


    // Имя

    var nameLabel =
        document.createElement(
            "label"
        );

    nameLabel.textContent =
        "Имя";


    var nameInput =
        document.createElement(
            "input"
        );

    nameInput.value =
        client.name;


    nameLabel.appendChild(
        nameInput
    );

    fields.appendChild(
        nameLabel
    );


    // Заметка

    var noteLabel =
        document.createElement(
            "label"
        );

    noteLabel.textContent =
        "Заметка";


    var noteInput =
        document.createElement(
            "textarea"
        );

    noteInput.value =
        client.note || "";


    noteLabel.appendChild(
        noteInput
    );

    fields.appendChild(
        noteLabel
    );


    // Цель

    var goalLabel =
        document.createElement(
            "label"
        );

    goalLabel.textContent =
        "Цель";


    var goalInput =
        document.createElement(
            "input"
        );

    goalInput.value =
        client.goal || "";


    goalLabel.appendChild(
        goalInput
    );

    fields.appendChild(
        goalLabel
    );


    // Анамнез

    var genderLabel =
        document.createElement(
            "label"
        );

    genderLabel.textContent =
        "Анамнез";


    var genderInput =
        document.createElement(
            "input"
        );

    genderInput.value =
        client.gender || "";


    genderLabel.appendChild(
        genderInput
    );

    fields.appendChild(
        genderLabel
    );


    // Возраст

    var ageLabel =
        document.createElement(
            "label"
        );

    ageLabel.textContent =
        "Возраст";


    var ageInput =
        document.createElement(
            "input"
        );

    ageInput.type =
        "number";

    ageInput.min =
        "0";

    ageInput.value =
        client.age || "";


    ageLabel.appendChild(
        ageInput
    );

    fields.appendChild(
        ageLabel
    );


    // Рост

    var heightLabel =
        document.createElement(
            "label"
        );

    heightLabel.textContent =
        "Рост";


    var heightInput =
        document.createElement(
            "input"
        );

    heightInput.type =
        "number";

    heightInput.min =
        "0";

    heightInput.value =
        client.height || "";


    heightLabel.appendChild(
        heightInput
    );

    fields.appendChild(
        heightLabel
    );


    // Тренировок в неделю

    var workoutsLabel =
        document.createElement(
            "label"
        );

    workoutsLabel.textContent =
        "Тренировок в неделю";


    var workoutsInput =
        document.createElement(
            "input"
        );

    workoutsInput.type =
        "number";

    workoutsInput.min =
        "0";

    workoutsInput.value =
        client.workoutsPerWeek || "";


    workoutsLabel.appendChild(
        workoutsInput
    );

    fields.appendChild(
        workoutsLabel
    );

// --------------------------------
// --------------------------------
// Оплата
// --------------------------------

var paymentLabel =
    document.createElement(
        "label"
    );

paymentLabel.textContent =
    "Оплата";


// --------------------------------
// Строка переключателя
// --------------------------------

var paymentRow =
    document.createElement(
        "div"
    );

paymentRow.style.display =
    "flex";

paymentRow.style.alignItems =
    "center";

paymentRow.style.gap =
    "10px";

paymentRow.style.marginTop =
    "6px";


// --------------------------------
// Переключатель
// --------------------------------

var paymentSwitch = document.createElement("div");

paymentSwitch.style.position =
    "relative";

paymentSwitch.style.display =
    "inline-block";

paymentSwitch.style.width =
    "50px";

paymentSwitch.style.height =
    "30px";

paymentSwitch.style.flexShrink =
    "0";


var paymentToggle =
    document.createElement(
        "input"
    );

paymentToggle.type =
    "checkbox";

paymentToggle.checked =
    client.payment_status ===
    "paid";

paymentToggle.style.opacity =
    "0";

paymentToggle.style.width =
    "0";

paymentToggle.style.height =
    "0";

paymentToggle.style.position =
    "absolute";


var paymentSlider =
    document.createElement(
        "span"
    );

paymentSlider.style.position =
    "absolute";

paymentSlider.style.cursor =
    "pointer";

paymentSlider.style.top =
    "0";

paymentSlider.style.left =
    "0";

paymentSlider.style.right =
    "0";

paymentSlider.style.bottom =
    "0";

paymentSlider.style.background =
    "#d1d1d6";

paymentSlider.style.borderRadius =
    "30px";

paymentSlider.style.transition =
    "0.2s";


var paymentKnob =
    document.createElement(
        "span"
    );

paymentKnob.style.position =
    "absolute";

paymentKnob.style.width =
    "26px";

paymentKnob.style.height =
    "26px";

paymentKnob.style.left =
    "2px";

paymentKnob.style.top =
    "2px";

paymentKnob.style.background =
    "#fff";

paymentKnob.style.borderRadius =
    "50%";

paymentKnob.style.boxShadow =
    "0 1px 3px rgba(0,0,0,0.25)";

paymentKnob.style.transition =
    "0.2s";


paymentSlider.appendChild(
    paymentKnob
);

paymentSwitch.appendChild(
    paymentToggle
);

paymentSwitch.appendChild(
    paymentSlider
);


// --------------------------------
// Текст
// --------------------------------

var paymentToggleText =
    document.createElement(
        "span"
    );


// --------------------------------
// Дата оплаты
// --------------------------------

var paymentDateInput =
    document.createElement(
        "input"
    );

paymentDateInput.type =
    "date";

paymentDateInput.value =
    client.payment_date || "";

paymentDateInput.style.marginTop =
    "10px";


// --------------------------------
// Пакет
// --------------------------------

var paymentPackageSelect =
    document.createElement(
        "select"
    );

paymentPackageSelect.style.marginTop =
    "10px";

paymentPackageSelect.style.width =
    "100%";


var packageOptions = [];

for (
    var i = 1;
    i <= 12;
    i++
) {

    packageOptions.push(
        {
            value: String(i),
            label:
                i === 1
                    ? "1 тренировка"
                    : i >= 2 && i <= 4
                        ? i + " тренировки"
                        : i + " тренировок"
        }
    );
}
packageOptions.forEach(
    function(item) {

        var option =
            document.createElement(
                "option"
            );

        option.value =
            item.value;

        option.textContent =
            item.label;

        paymentPackageSelect.appendChild(
            option
        );
    }
);


if (
    client.payment_package &&
    Number(
        client.payment_package
    ) >= 1 &&
    Number(
        client.payment_package
    ) <= 12
) {

    paymentPackageSelect.value =
        String(
            client.payment_package
        );
}
// --------------------------------
// Прогресс
// --------------------------------

var paymentProgressCard =
    document.createElement(
        "div"
    );

paymentProgressCard.style.marginTop =
    "14px";

paymentProgressCard.style.padding =
    "14px";

paymentProgressCard.style.borderRadius =
    "16px";

paymentProgressCard.style.background =
    "#f5f5f7";


// Заголовок прогресса

var progressTitle =
    document.createElement(
        "div"
    );

progressTitle.textContent =
    "Прогресс";

progressTitle.style.fontWeight =
    "600";

progressTitle.style.marginBottom =
    "12px";


// --------------------------------
// Черточки
// --------------------------------

var progressLines =
    document.createElement(
        "div"
    );

progressLines.style.display =
    "flex";

progressLines.style.gap =
    "4px";

progressLines.style.width =
    "100%";


// --------------------------------
// Текст
// --------------------------------

var progressText =
    document.createElement(
        "div"
    );

progressText.style.marginTop =
    "10px";

progressText.style.fontSize =
    "14px";

progressText.style.opacity =
    "0.7";


// --------------------------------
// Функция подсчёта
// --------------------------------

function getPaymentProgress() {

    var startDate =
        client.payment_date;

    var packageSize =
        Number(
            client.payment_package
        );

    if (
        !startDate ||
        !packageSize
    ) {

        return {
            completed: 0,
            total: packageSize || 0
        };
    }

    var today =
        new Date()
            .toISOString()
            .slice(0, 10);


    var completed =
        workouts.filter(
            function(workout) {

                return (
                    workout.clientId ===
                        client.id &&

                    workout.date >=
                        startDate &&

                    workout.date <=
                        today
                );
            }
        ).length;


    return {
        completed:
            Math.min(
                completed,
                packageSize
            ),

        total:
            packageSize
    };
}


// --------------------------------
// Обновление прогресса
// --------------------------------

function updatePaymentProgress() {

    progressLines.innerHTML =
        "";

    var progress =
        getPaymentProgress();

    if (
        !progress.total
    ) {

        paymentProgressCard.style.display =
            "none";

        return;
    }

    paymentProgressCard.style.display =
        "block";


    for (
        var i = 0;
        i < progress.total;
        i++
    ) {

        var line =
            document.createElement(
                "div"
            );

        line.style.height =
            "6px";

        line.style.flex =
            "1";

        line.style.borderRadius =
            "4px";

        line.style.background =
            i < progress.completed
                ? "#34c759"
                : "#d8d8dc";

        progressLines.appendChild(
            line
        );
    }


    var remaining =
        progress.total -
        progress.completed;


    progressText.textContent =
        remaining === 1
            ? "Осталась 1 тренировка"
            : "Осталось " +
              remaining +
              " тренировок";
}


paymentProgressCard.appendChild(
    progressTitle
);

paymentProgressCard.appendChild(
    progressLines
);

paymentProgressCard.appendChild(
    progressText
);


// --------------------------------
// Обновление переключателя
// --------------------------------

function updatePaymentSwitch() {

    if (
        paymentToggle.checked
    ) {

        paymentSlider.style.background =
            "#34c759";

        paymentKnob.style.transform =
            "translateX(20px)";

    } else {

        paymentSlider.style.background =
            "#d1d1d6";

        paymentKnob.style.transform =
            "translateX(0)";

    }
}


// --------------------------------
// Интерфейс оплаты
// --------------------------------

function updatePaymentUI() {

    paymentToggleText.textContent =
        paymentToggle.checked
            ? "Оплачено"
            : "Не оплачено";


    paymentDateInput.style.display =
        paymentToggle.checked
            ? "block"
            : "none";


    paymentPackageSelect.style.display =
        paymentToggle.checked
            ? "block"
            : "none";


    paymentProgressCard.style.display =
        paymentToggle.checked
            ? "block"
            : "none";


    updatePaymentSwitch();

    updatePaymentProgress();
}


updatePaymentUI();


// --------------------------------
// Сохранение
// --------------------------------

async function savePayment(
    status,
    paymentDate,
    paymentPackage
) {

    try {

        var response =
            await fetch(
                "/api/clients/" +
                client.id +
                "/payment",
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({

                            payment_status:
                                status,

                            payment_date:
                                paymentDate,

                            payment_package:
                                paymentPackage
                        })
                }
            );


        var result =
            await response.json();


        if (
            !response.ok
        ) {

            throw new Error(
                result.error ||
                "Не удалось сохранить оплату"
            );
        }


        client.payment_status =
            result.client.payment_status;

        client.payment_date =
            result.client.payment_date;

        client.payment_package =
            result.client.payment_package;


        renderClients();

    } catch (error) {

        console.error(
            "Ошибка оплаты:",
            error
        );

        alert(
            error.message ||
            "Не удалось сохранить оплату"
        );
    }
}


// --------------------------------
// Переключение
// --------------------------------

paymentToggle.addEventListener(
    "change",
    async function() {

        updatePaymentUI();
        updatePaymentSwitch();

        if (
            !paymentToggle.checked
        ) {

            await savePayment(
                "unpaid",
                null,
                null
            );

            return;
        }
      // Если даты ещё нет —
        // открываем выбор даты

        if (
            !paymentDateInput.value
        ) {

            paymentDateInput.value =
                new Date()
                    .toISOString()
                    .slice(0, 10);
        }


        // Если пакет ещё не выбран

        if (
            !client.payment_package
        ) {

            paymentPackageSelect.value =
                "8";
        }


        client.payment_date =
            paymentDateInput.value;

        client.payment_package =
            Number(
                paymentPackageSelect.value
            );


        await savePayment(
            "paid",
            client.payment_date,
            client.payment_package
        );
    }
);


// --------------------------------
// Изменение даты
// --------------------------------

paymentDateInput.addEventListener(
    "change",
    async function() {

        if (
            !paymentToggle.checked
        ) {
            return;
        }


        if (
            !paymentDateInput.value
        ) {
            return;
        }


        await savePayment(
            "paid",
            paymentDateInput.value,
            Number(
                paymentPackageSelect.value
            )
        );
    }
);


// --------------------------------
// Изменение пакета
// --------------------------------

paymentPackageSelect.addEventListener(
    "change",
    async function() {

        if (
            !paymentToggle.checked
        ) {
            return;
        }


        await savePayment(
            "paid",
            paymentDateInput.value,
            Number(
                paymentPackageSelect.value
            )
        );
    }
);


paymentRow.appendChild(
    paymentSwitch
);

paymentRow.appendChild(
    paymentToggleText
);


paymentLabel.appendChild(
    paymentRow
);

paymentLabel.appendChild(
    paymentDateInput
);

paymentLabel.appendChild(
    paymentPackageSelect
);

paymentLabel.appendChild(
    paymentProgressCard
);

fields.appendChild(
    paymentLabel
);
// --------------------------------
    // Кнопка сохранения
    // --------------------------------

    var saveButton =
        document.createElement(
            "button"
        );

    saveButton.className =
        "primary-button";

    saveButton.textContent =
        "Сохранить";


    saveButton.addEventListener(
    "click",
    async function() {

        client.name =
            nameInput.value.trim();

        client.note =
            noteInput.value.trim();

        client.goal =
            goalInput.value.trim();

        client.gender =
            genderInput.value.trim();

        client.age =
            ageInput.value;

        client.height =
            heightInput.value;

        client.workoutsPerWeek =
            workoutsInput.value;


        try {

            saveButton.disabled = true;

            saveButton.textContent =
                "Сохранение...";


            var response =
                await fetch(
                    "/api/clients/" +
                    client.id,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                name:
                                    client.name,

                                note:
                                    client.note,

                                goal:
                                    client.goal,

                                gender:
                                    client.gender,

                                age:
                                    client.age,

                                height:
                                    client.height,

                                workouts_per_week:
                                    client.workoutsPerWeek
                            })
                    }
                );


            var result =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    result.error ||
                    "Не удалось сохранить клиента"
                );

            }


            // Обновляем имя клиента
            // во всех его тренировках

            workouts.forEach(
                function(workout) {

                    if (
                        workout.clientId ===
                        client.id
                    ) {

                        workout.clientName =
                            client.name;

                    }

                }
            );


            saveData();

            renderClients();

            renderCalendar();

            modal.remove();


        } catch (error) {

            console.error(
                "Ошибка сохранения клиента:",
                error
            );

            alert(
                error.message ||
                "Не удалось сохранить данные клиента"
            );

            saveButton.disabled =
                false;

            saveButton.textContent =
                "Сохранить";

        }

    }
);
    // --------------------------------
    // История тренировок
    // --------------------------------

    var sectionTitle =
        document.createElement(
            "h3"
        );

    sectionTitle.className =
        "client-section-title";

    sectionTitle.textContent =
        "Тренировки";


    var clientWorkouts =
        workouts.filter(
            function(workout) {

                return (
                    workout.clientId ===
                    client.id
                );
            }
        );


    var workoutsContainer =
        document.createElement(
            "div"
        );

    workoutsContainer.className =
        "client-workouts";


    if (clientWorkouts.length === 0) {

        var emptyWorkouts =
            document.createElement(
                "p"
            );

        emptyWorkouts.className =
            "empty-state";

        emptyWorkouts.textContent =
            "Тренировок пока нет";


        workoutsContainer.appendChild(
            emptyWorkouts
        );

    } else {

        clientWorkouts.forEach(
            function(workout) {

                var row =
                    document.createElement(
                        "div"
                    );

                row.className =
                    "client-workout-row";


                var rowLeft =
                    document.createElement(
                        "div"
                    );


                var rowDate =
                    document.createElement(
                        "strong"
                    );

                rowDate.textContent =
                    formatDate(
                        parseLocalDate(
                            workout.date
                        )
                    );


                var rowTime =
                    document.createElement(
                        "div"
                    );

                rowTime.textContent =
                    workout.time;


                rowLeft.appendChild(
                    rowDate
                );

                rowLeft.appendChild(
                    rowTime
                );


                row.appendChild(
                    rowLeft
                );


                row.addEventListener(
                    "click",
                    function() {

                        modal.remove();

                        openWorkout(
                            workout.id
                        );
                    }
                );


                workoutsContainer.appendChild(
                    row
                );
            }
        );
    }

// --------------------------------
// Ссылка для клиента
// --------------------------------

var clientLinkButton =
    document.createElement(
        "button"
    );

clientLinkButton.className =
    "primary-button";

clientLinkButton.style.marginTop =
    "10px";

clientLinkButton.textContent =
    "Сгенерировать ссылку для клиента";

clientLinkButton.addEventListener(
    "click",
    async function() {

        try {

            var response =
                await fetch(
                    "/api/clients/" +
                    client.id +
                    "/link",
                    {
                        method: "POST"
                    }
                );

            if (!response.ok) {
                throw new Error(
                    "Не удалось создать ссылку"
                );
            }

            var result =
                await response.json();

            if (!result.link) {
                throw new Error(
                    "Ссылка не получена"
                );
            }

            // Для копии на Netlify заменяем домен Cloudflare
            // на домен текущего сайта, сохраняя токен startapp.
            var generatedClientUrl = new URL(result.link);

            result.link =
                window.location.origin +
                generatedClientUrl.pathname +
                generatedClientUrl.search +
                generatedClientUrl.hash;

            try {
                await navigator.clipboard.writeText(
                    result.link
                );

                alert(
                    "Ссылка создана и скопирована"
                );

            } catch (clipboardError) {

                prompt(
                    "Скопируйте ссылку:",
                    result.link
                );
            }

        } catch (error) {

            console.error(
                "Ошибка создания ссылки:",
                error
            );

            alert(
                "Не удалось создать ссылку"
            );
        }
    }
);
    // --------------------------------
    // Удаление клиента
    // --------------------------------

    var deleteClientButton =
        document.createElement(
            "button"
        );

    deleteClientButton.className =
        "primary-button";

    deleteClientButton.style.marginTop =
        "10px";

    deleteClientButton.style.background =
        "#eee";

    deleteClientButton.style.color =
        "#111";

    deleteClientButton.textContent =
        "Удалить клиента";


    deleteClientButton.addEventListener(
    "click",
    async function() {

        var confirmed =
            confirm(
                "Удалить клиента и все его тренировки?"
            );

        if (!confirmed) {
            return;
        }

        try {
            var response =
                await fetch(
                    "/api/clients/" + client.id,
                    {
                        method: "DELETE"
                    }
                );

            if (!response.ok) {
                throw new Error(
                    "Не удалось удалить клиента"
                );
            }

            // Удаляем клиента из текущего интерфейса
            clients =
                clients.filter(
                    function(item) {
                        return (
                            item.id !==
                            client.id
                        );
                    }
                );

            // Удаляем его тренировки из текущего интерфейса
            workouts =
                workouts.filter(
                    function(workout) {
                        return (
                            workout.clientId !==
                            client.id
                        );
                    }
                );

            modal.remove();

            renderClients();

            renderCalendar();

        } catch (error) {
            console.error(
                "Ошибка удаления клиента:",
                error
            );

            alert(
                "Не удалось удалить клиента"
            );
        }
    }
);
    // --------------------------------
    // Собираем карточку
    // --------------------------------

    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );

    content.appendChild(
        fields
    );

    content.appendChild(
        saveButton
    );
    content.appendChild(
        clientLinkButton
    );
    content.appendChild(
        sectionTitle
    );

    content.appendChild(
        workoutsContainer
    );

    content.appendChild(
        deleteClientButton
    );


    modal.appendChild(
        content
    );

    document.body.appendChild(
        modal
    );
}
// ------------------------------------
// ------------------------------------
// Карточка тренировки
// ------------------------------------

function openWorkout(workoutId) {

    var workout =
        workouts.find(
            function(item) {
                return item.id === workoutId;
            }
        );

    if (!workout) {
        return;
    }

    closeExistingModal();


    var modal =
        document.createElement("div");

    modal.className =
        "workout-modal";


    var content =
        document.createElement("div");

    content.className =
        "workout-modal-content";


    // --------------------------------
    // Закрыть
    // --------------------------------

    var closeButton =
        document.createElement("button");

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";

    closeButton.addEventListener(
        "click",
        function() {
            modal.remove();
        }
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h2");

    title.textContent =
        workout.testName
            ? "Старт-тест"
            : (
                workout.clientName ||
                "Тренировка"
            );


    // --------------------------------
    // Информация
    // --------------------------------

    var details =
        document.createElement("div");

    details.className =
        "workout-details";


    var clientText =
        document.createElement("div");

    clientText.textContent =
        workout.testName
            ? "Имя: " + workout.testName
            : "Клиент: " +
              (
                  workout.clientName ||
                  "Не указан"
              );


    var dateText =
        document.createElement("div");

    dateText.textContent =
        "Дата: " +
        formatDate(
            parseLocalDate(
                workout.date
            )
        );


    var timeText =
        document.createElement("div");

    timeText.textContent =
        "Время: " +
        workout.time;


    details.appendChild(
        clientText
    );

    details.appendChild(
        dateText
    );

    details.appendChild(
        timeText
    );


    // --------------------------------
    // Изменить дату и время
    // --------------------------------

    var editButton =
        document.createElement("button");

    editButton.className =
        "primary-button";

    editButton.textContent =
        "Изменить дату и время";


    editButton.addEventListener(
        "click",
        function() {

            var editModal =
                document.createElement("div");

            editModal.className =
                "workout-modal";


            var editContent =
                document.createElement("div");

            editContent.className =
                "workout-modal-content";


            var editClose =
                document.createElement("button");

            editClose.className =
                "close-modal";

            editClose.textContent =
                "×";

            editClose.addEventListener(
                "click",
                function() {
                    editModal.remove();
                }
            );


            var editTitle =
                document.createElement("h2");

            editTitle.textContent =
                "Изменить дату и время";


            // Дата

            var dateLabel =
                document.createElement("label");

            dateLabel.textContent =
                "Дата";


            var dateInput =
                document.createElement("input");

            dateInput.type =
                "date";

            dateInput.value =
                workout.date;


            dateLabel.appendChild(
                dateInput
            );


            // Время

            var timeLabel =
                document.createElement("label");

            timeLabel.textContent =
                "Время";


            var timeInput =
                document.createElement("input");

            timeInput.type =
                "time";

            timeInput.value =
                workout.time;


            timeLabel.appendChild(
                timeInput
            );


            // Сохранить

            var saveButton =
                document.createElement("button");

            saveButton.className =
                "primary-button";

            saveButton.textContent =
                "Сохранить";


            saveButton.addEventListener(
                "click",
                async function() {

                    if (!dateInput.value) {
                        alert("Выберите дату");
                        return;
                    }

                    if (!timeInput.value) {
                        alert("Выберите время");
                        return;
                    }


                    try {

                        var response =
                            await fetch(
                                "/api/workouts/" +
                                workout.id,
                                {
                                    method: "PUT",

                                    headers: {
                                        "Content-Type":
                                            "application/json"
                                    },

                                    body:
                                        JSON.stringify({
                                            date:
                                                dateInput.value,

                                            time:
                                                timeInput.value,

                                            exercises:
                                                workout.exercises || []
                                        })
                                }
                            );


                        if (!response.ok) {
                            throw new Error(
                                "Не удалось сохранить изменения"
                            );
                        }


                        workout.date =
                            dateInput.value;

                        workout.time =
                            timeInput.value;


                        saveData();


                        editModal.remove();

                        modal.remove();

                        renderCalendar();

                        renderClients();


                    } catch (error) {

                        console.error(
                            "Ошибка изменения тренировки:",
                            error
                        );

                        alert(
                            "Не удалось сохранить изменения"
                        );
                    }
                }
            );


            editContent.appendChild(
                editClose
            );

            editContent.appendChild(
                editTitle
            );

            editContent.appendChild(
                dateLabel
            );

            editContent.appendChild(
                timeLabel
            );

            editContent.appendChild(
                saveButton
            );


            editModal.appendChild(
                editContent
            );

            document.body.appendChild(
                editModal
            );
        }
    );


    // --------------------------------
    // Удалить тренировку
    // --------------------------------

    var deleteButton =
        document.createElement("button");

    deleteButton.className =
        "primary-button";

    deleteButton.style.marginTop =
        "10px";

    deleteButton.style.background =
        "#eee";

    deleteButton.style.color =
        "#111";

    deleteButton.textContent =
        "Удалить тренировку";


    deleteButton.addEventListener(
        "click",
        async function() {

            var confirmed =
                confirm(
                    "Удалить эту тренировку?"
                );

            if (!confirmed) {
                return;
            }


            try {

                var response =
                    await fetch(
                        "/api/workouts/" +
                        workout.id,
                        {
                            method: "DELETE"
                        }
                    );


                if (!response.ok) {
                    throw new Error(
                        "Не удалось удалить тренировку"
                    );
                }


                workouts =
                    workouts.filter(
                        function(item) {
                            return (
                                item.id !==
                                workout.id
                            );
                        }
                    );


                saveData();

                modal.remove();

                renderCalendar();

                renderClients();


            } catch (error) {

                console.error(
                    "Ошибка удаления тренировки:",
                    error
                );

                alert(
                    "Не удалось удалить тренировку"
                );
            }
        }
    );


    // --------------------------------
    // Собираем окно
    // --------------------------------

    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );

    content.appendChild(
        details
    );

    content.appendChild(
        editButton
    );

    content.appendChild(
        deleteButton
    );


    modal.appendChild(
        content
    );

    document.body.appendChild(
        modal
    );
}
// ------------------------------------
// Каталог упражнений
// ------------------------------------

function openExerciseCatalog(workoutId) {

    var workout =
        workouts.find(
            function(item) {
                return item.id === workoutId;
            }
        );

    if (!workout) {
        return;
    }


    closeExistingModal();


    var modal =
        document.createElement(
            "div"
        );

    modal.className =
        "workout-modal";


    var content =
        document.createElement(
            "div"
        );

    content.className =
        "workout-modal-content";


    // Кнопка закрытия

    var closeButton =
        document.createElement(
            "button"
        );

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";


    closeButton.addEventListener(
        "click",
        function() {

            modal.remove();

            openWorkout(
                workoutId
            );
        }
    );


    // Заголовок

    var title =
        document.createElement(
            "h2"
        );

    title.textContent =
        "Добавить упражнение";


    content.appendChild(
        closeButton
    );

    content.appendChild(
        title
    );


    // Контейнер каталога

    var catalog =
        document.createElement(
            "div"
        );

    catalog.className =
        "exercise-catalog";


    // Создаём категории

    Object.keys(
        exerciseCatalog
    ).forEach(
        function(category) {

            var categoryBlock =
                document.createElement(
                    "div"
                );

            categoryBlock.className =
                "exercise-category";


            var categoryTitle =
                document.createElement(
                    "div"
                );

            categoryTitle.className =
                "exercise-category-title";

            categoryTitle.textContent =
                category;


            categoryBlock.appendChild(
                categoryTitle
            );


            var exercises =
                document.createElement(
                    "div"
                );

            exercises.className =
                "exercise-list";


            exerciseCatalog[
                category
            ].forEach(
                function(exerciseName) {

                    var exerciseButton =
                        document.createElement(
                            "button"
                        );

                    exerciseButton.className =
                        "exercise-option";

                    exerciseButton.textContent =
                        exerciseName;


                    exerciseButton.addEventListener(
    "click",
    async function() {

        if (!workout.exercises) {
            workout.exercises = [];
        }

        workout.exercises.push({
            id:
                "exercise_" +
                Date.now(),

            name:
                exerciseName,

            category:
                category,

            sets: [
                {
                    weight: "",
                    reps: ""
                }
            ]
        });

        saveData();

        var saved =
            await saveWorkoutExercises(workout);

        if (!saved) {
            return;
        }

        modal.remove();

        openWorkout(
            workoutId
        );
    }
);
                    exercises.appendChild(
                        exerciseButton
                    );
                }
            );


            categoryBlock.appendChild(
                exercises
            );

            catalog.appendChild(
                categoryBlock
            );
        }
    );


    content.appendChild(
        catalog
    );


    modal.appendChild(
        content
    );


    document.body.appendChild(
        modal
    );
}

// ------------------------------------
// Режим клиента
// ------------------------------------
var currentClientToken = "";

async function getClientStartParam() {

    // Сначала проверяем параметр Telegram
    if (
        window.Telegram &&
        window.Telegram.WebApp &&
        window.Telegram.WebApp.initDataUnsafe
    ) {
        var telegramParam =
            window.Telegram.WebApp.initDataUnsafe.start_param;

        if (telegramParam) {
            return telegramParam;
        }
    }

    // Если токена Telegram нет,
    // проверяем обычную ссылку в браузере
    var params = new URLSearchParams(
        window.location.search
    );

    return params.get("startapp") || "";
}
// ------------------------------------
// Загрузка данных клиента
// ------------------------------------

async function loadClientMode(token) {

    try {

        var response =
            await fetch(
                "/api/client-access/" +
                encodeURIComponent(token)
            );

        if (!response.ok) {
            throw new Error(
                "Клиент не найден"
            );
        }

        var data =
            await response.json();

        renderClientInterface(
            data.client,
            data.workouts
        );

    } catch (error) {

        console.error(
            "Ошибка загрузки клиента:",
            error
        );

        document.body.innerHTML = "";

        var errorTitle =
            document.createElement(
                "h2"
            );

        errorTitle.textContent =
            "Ссылка недействительна";

        errorTitle.style.textAlign =
            "center";

        errorTitle.style.marginTop =
            "80px";

        document.body.appendChild(
            errorTitle
        );
    }
}
// ------------------------------------
function openClientProgramBlock(
    block
) {

    closeExistingModal();

    var modal =
        document.createElement("div");

    modal.className =
        "workout-modal";


    var content =
        document.createElement("div");

    content.className =
        "workout-modal-content";


    // --------------------------------
    // Закрытие
    // --------------------------------

    var closeButton =
        document.createElement("button");

    closeButton.className =
        "close-modal";

    closeButton.textContent =
        "×";

    closeButton.addEventListener(
        "click",
        function() {
            modal.remove();
        }
    );


    content.appendChild(
        closeButton
    );


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h2");

    title.textContent =
        "Блок " +
        block.blockOrder;

    content.appendChild(
        title
    );
// --------------------------------
    // Упражнения
    // --------------------------------

    if (
        !block.exercises ||
        block.exercises.length === 0
    ) {

        var empty =
            document.createElement(
                "p"
            );

        empty.className =
            "empty-state";

        empty.textContent =
            "Упражнений пока нет";

        content.appendChild(
            empty
        );

    } else {

        block.exercises.forEach(
            function(
                exercise,
                index
            ) {

                var exerciseBlock =
                    document.createElement(
                        "div"
                    );

                exerciseBlock.style.marginTop =
                    "16px";

                exerciseBlock.style.paddingTop =
                    "12px";

                exerciseBlock.style.borderTop =
                    "1px solid #eee";


                // --------------------------------
                // Название
                // --------------------------------

                var exerciseName =
                    document.createElement(
                        "div"
                    );

                exerciseName.style.fontWeight =
                    "600";

                exerciseName.textContent =
                    (index + 1) +
                    ". " +
                    exercise.name;

                exerciseBlock.appendChild(
                    exerciseName
                );


                // --------------------------------
                // Повторы / подходы
                // --------------------------------

                var info =
                    document.createElement(
                        "div"
                    );

                info.style.fontSize =
                    "13px";

                info.style.opacity =
                    "0.7";

                info.style.marginTop =
                    "5px";

                info.textContent =
                    "Подходов: " +
                    (
                        exercise.setsCount ||
                        "—"
                    ) +
                    " · Количество: " +
                    (
                        exercise.reps ||
                        "—"
                    );

                exerciseBlock.appendChild(
                    info
                );


                // --------------------------------
                // Вес
                // --------------------------------

                var weightLabel =
                    document.createElement(
                        "label"
                    );

                weightLabel.style.display =
                    "block";

                weightLabel.style.marginTop =
                    "10px";

                weightLabel.textContent =
                    "Вес, кг";


                var weightInput =
                    document.createElement(
                        "input"
                    );

                weightInput.type =
                    "text";

                weightInput.inputMode =
                    "text";

                weightInput.enterKeyHint =
                    "done";
                weightInput.placeholder =
                    "Например, 2 или 2/3/3/4";

                weightInput.placeholder =
                    "Введите вес";
                    weightInput.className = "client-program-weight";

                weightInput.style.display =
    "block";

weightInput.style.width =
    "100%";

weightInput.style.boxSizing =
    "border-box";

weightInput.style.marginTop =
    "6px";

weightInput.style.padding =
    "10px";

weightInput.style.border =
    "1px solid #ccc";

weightInput.style.borderRadius =
    "8px";

weightInput.style.background =
    "#fff";

weightInput.style.color =
    "#111";

weightInput.style.fontSize =
    "16px";


                // --------------------------------
                // Вес тренера
                // --------------------------------

                var trainerWeightExists =
                    exercise.weight !== null &&
                    exercise.weight !== undefined &&
                    exercise.weight !== "";


                // --------------------------------
                // Вес клиента
                // --------------------------------

                var clientWeightExists =
                    exercise.clientWeight !== null &&
                    exercise.clientWeight !== undefined &&
                    exercise.clientWeight !== "";


                if (trainerWeightExists) {

    weightInput.value =
        exercise.weight;

    weightInput.disabled =
        true;

    weightInput.style.opacity =
        "0.6";

    weightInput.style.display =
        "block";

    weightInput.title =
        "Вес установлен тренером";

} else if (
    clientWeightExists
) {

    weightInput.value =
        exercise.clientWeight;

    weightInput.disabled =
        false;

    weightInput.style.display =
        "block";

} else {

    weightInput.value =
        "";

    weightInput.disabled =
        false;

    weightInput.style.display =
        "block";
}
                // --------------------------------
                // --------------------------------
// --------------------------------
// Поле веса
// --------------------------------

weightLabel.appendChild(
    weightInput
);

// --------------------------------
// Сохранение веса клиента
// --------------------------------

if (
    !trainerWeightExists
) {

    async function saveClientProgramWeight() {

        var value =
            weightInput.value
                .trim();

        if (
            value !== "" &&
            !/^[0-9]+([.,][0-9]+)?(\/[0-9]+([.,][0-9]+)?)*$/.test(value)
        ) {

            alert(
                "Введите вес, например: 10 или 10/12/14"
            );

            weightInput.focus();

            return;
        }

        try {

            var response =
                await fetch(
                    "/api/client-access/" +
                    encodeURIComponent(
                        currentClientToken
                    ) +
                    "/program-weight",
                    {
                        method:
                            "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                program_exercise_id:
                                    exercise.id,

                                weight:
                                    value
                            })
                    }
                );

            var result =
                await response.json();

            if (
                !response.ok
            ) {

                throw new Error(
                    result.error ||
                    "Не удалось сохранить вес"
                );
            }

            exercise.clientWeight =
                value === ""
                    ? null
                    : value;

        } catch (error) {

            console.error(
                "Ошибка сохранения веса:",
                error
            );

            alert(
                error.message ||
                "Не удалось сохранить вес"
            );
        }
    }


    weightInput.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Enter"
            ) {

                event.preventDefault();

                weightInput.blur();

                saveClientProgramWeight();
            }
        }
    );


    weightInput.addEventListener(
        "blur",
        function() {

            saveClientProgramWeight();

        }
    );
}

// Добавляем весь блок веса на экран
exerciseBlock.appendChild(
    weightLabel
);
// Добавляем блок веса на экран
exerciseBlock.appendChild(
    weightLabel
);

// --------------------------------
// Подсказка
// --------------------------------

                var weightHint =
                    document.createElement(
                        "div"
                    );

                weightHint.style.fontSize =
                    "12px";

                weightHint.style.marginTop =
                    "4px";

                weightHint.style.opacity =
                    "0.6";


                if (
                    trainerWeightExists
                ) {

                    weightHint.textContent =
                        "Вес установлен тренером";

                } else {

                    weightHint.textContent =
                        "Введите свой рабочий вес";
                }


                exerciseBlock.appendChild(
                    weightHint
                );


                // --------------------------------
                // Комментарий
                // --------------------------------

                if (
                    exercise.comment
                ) {

                    var comment =
                        document.createElement(
                            "div"
                        );

                    comment.style.fontSize =
                        "13px";

                    comment.style.marginTop =
                        "8px";

                    comment.style.opacity =
                        "0.7";

                    comment.textContent =
                        "Комментарий: " +
                        exercise.comment;

                    exerciseBlock.appendChild(
                        comment
                    );
                }


                content.appendChild(
                    exerciseBlock
                );
            }
        );
    }


    modal.appendChild(
        content
    );

    document.body.appendChild(
        modal
    );
}
// ------------------------------------
// Интерфейс клиента
// ------------------------------------
function renderClientInterface(
    client,
    clientWorkouts
) {

    document.body.innerHTML = "";

    document.body.className = "";


    // --------------------------------
    // Основной экран
    // --------------------------------

    var clientScreen =
        document.createElement("div");

    clientScreen.className =
        "client-screen";


    // --------------------------------
    // Заголовок
    // --------------------------------

    var title =
        document.createElement("h1");

    title.className =
        "client-title";

    title.textContent =
        "Привет, " +
        client.name;


    clientScreen.appendChild(
        title
    );
// --------------------------------
// Цель клиента
// --------------------------------

if (
    client.goal &&
    client.goal.trim()
) {

    var goalCard =
        document.createElement("div");

    goalCard.style.marginTop =
        "16px";

    goalCard.style.padding =
        "14px 16px";

    goalCard.style.borderRadius =
        "14px";

    goalCard.style.background =
        "#f5f5f5";

    goalCard.style.fontSize =
        "15px";

    var goalLabel =
        document.createElement("span");

    goalLabel.textContent =
        "Цель — ";

    var goalValue =
        document.createElement("strong");

    goalValue.textContent =
        client.goal.trim();

    goalCard.appendChild(
        goalLabel
    );

    goalCard.appendChild(
        goalValue
    );

    clientScreen.appendChild(
        goalCard
    );
}
// --------------------------------
// Оплата клиента
// --------------------------------

var paymentCard =
    document.createElement(
        "div"
    );

paymentCard.style.marginTop =
    "12px";

paymentCard.style.padding =
    "14px 16px";

paymentCard.style.borderRadius =
    "14px";

paymentCard.style.background =
    "#f5f5f5";


var paymentStatusText =
    document.createElement(
        "div"
    );

paymentStatusText.style.fontSize =
    "15px";

paymentStatusText.style.fontWeight =
    "600";


var isPaid =
    client.payment_status ===
    "paid";


paymentStatusText.textContent =
    isPaid
        ? "Оплачено"
        : "Не оплачено";


paymentCard.appendChild(
    paymentStatusText
);


// --------------------------------
// Следующая оплата
// --------------------------------

if (
    isPaid &&
    client.payment_date
) {

    var paymentDate =
        new Date(
            client.payment_date +
            "T00:00:00"
        );


    paymentDate.setMonth(
        paymentDate.getMonth() + 1
    );


    var nextPayment =
        document.createElement(
            "div"
        );

    nextPayment.style.marginTop =
        "8px";

    nextPayment.style.fontSize =
        "14px";

    nextPayment.style.opacity =
        "0.65";


    var day =
        String(
            paymentDate.getDate()
        ).padStart(2, "0");


    var month =
        String(
            paymentDate.getMonth() + 1
        ).padStart(2, "0");


    nextPayment.textContent =
        "Следующая оплата " +
        day +
        "." +
        month;


    paymentCard.appendChild(
        nextPayment
    );
}


clientScreen.appendChild(
    paymentCard
);
    // --------------------------------
    // Заголовок раздела
    // --------------------------------

    var sectionTitle =
        document.createElement("h2");

    sectionTitle.textContent =
        "Мои программы";

    sectionTitle.style.marginTop =
        "24px";


    clientScreen.appendChild(
        sectionTitle
    );


    // --------------------------------
    // Контейнер программ
    // --------------------------------

    var programsContainer =
        document.createElement("div");

    programsContainer.className =
        "client-programs";


    clientScreen.appendChild(
        programsContainer
    );


    // --------------------------------
    // Загрузка
    // --------------------------------

    var loading =
        document.createElement("p");

    loading.className =
        "empty-state";

    loading.textContent =
        "Загрузка программы...";


    programsContainer.appendChild(
        loading
    );


    document.body.appendChild(
        clientScreen
    );


    // --------------------------------
    // Ищем реальные упражнения
    // из тренировок клиента
    // --------------------------------

    var workoutExercises = [];


    (clientWorkouts || []).forEach(
        function(workout) {

            if (
                !workout.exercises ||
                !workout.exercises.length
            ) {
                return;
            }


            workout.exercises.forEach(
                function(exercise) {

                    workoutExercises.push(
                        exercise
                    );
                }
            );
        }
    );


    // --------------------------------
    // Загружаем программу
    // --------------------------------

    (async function() {

        try {

            var response =
                await fetch(
                    "/api/programs/" +
                    encodeURIComponent(
                        client.id
                    )
                );


            var data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.error ||
                    "Не удалось загрузить программу"
                );
            }


            loading.remove();


            var blocks =
                data.blocks || [];


            if (blocks.length === 0) {

                var empty =
                    document.createElement("p");

                empty.className =
                    "empty-state";

                empty.textContent =
                    "Программы пока нет";


                programsContainer.appendChild(
                    empty
                );

                return;
            }


            // --------------------------------
            // Блоки программы
            // --------------------------------

            blocks.forEach(
                function(block) {

                    var blockCard =
    document.createElement("div");

blockCard.className =
    "exercise-card";

blockCard.style.marginTop =
    "12px";

blockCard.style.cursor =
    "pointer";

blockCard.style.position =
    "relative";

blockCard.style.transition =
    "transform 0.15s ease";

blockCard.addEventListener(
    "click",
    function() {

        openClientProgramBlock(
            block
        );

    }
);

blockCard.addEventListener(
    "mousedown",
    function() {

        blockCard.style.transform =
            "scale(0.98)";

    }
);

blockCard.addEventListener(
    "mouseup",
    function() {

        blockCard.style.transform =
            "scale(1)";

    }
);

blockCard.addEventListener(
    "mouseleave",
    function() {

        blockCard.style.transform =
            "scale(1)";

    }
);

                    // --------------------------------
                    // Название блока
                    // --------------------------------

                    var blockTitle =
                        document.createElement("div");

                    blockTitle.className =
                        "exercise-card-title";

                    blockTitle.textContent =
                        "Блок " +
                        block.blockOrder;


                    blockCard.appendChild(
                        blockTitle
                    );
                  // --------------------------------
                    // Упражнения
                    // --------------------------------

                    if (
                        block.exercises &&
                        block.exercises.length > 0
                    ) {

                        block.exercises.forEach(
                            function(
                                exercise,
                                index
                            ) {

                                var exerciseRow =
                                    document.createElement(
                                        "div"
                                    );

                                exerciseRow.style.marginTop =
                                    "12px";

                                exerciseRow.style.paddingTop =
                                    "10px";

                                exerciseRow.style.borderTop =
                                    "1px solid #eee";


                                // --------------------------------
                                // Название
                                // --------------------------------

                                var exerciseName =
                                    document.createElement(
                                        "div"
                                    );

                                exerciseName.style.fontWeight =
                                    "600";

                                exerciseName.textContent =
                                    (
                                        index + 1
                                    ) +
                                    ". " +
                                    (
                                        exercise.name ||
                                        "Упражнение"
                                    );


                                exerciseRow.appendChild(
                                    exerciseName
                                );


                                // --------------------------------
                                // Ищем соответствующее упражнение
                                // в тренировках клиента
                                // --------------------------------

                                var workoutExercise =
                                    null;


                                for (
                                    var i = 0;
                                    i < workoutExercises.length;
                                    i++
                                ) {

                                    if (
                                        workoutExercises[i].name ===
                                        exercise.name
                                    ) {

                                        workoutExercise =
                                            workoutExercises[i];

                                        break;
                                    }
                                }


                                // --------------------------------
                                // --------------------------------
// Если есть реальные подходы
// --------------------------------

if (
    workoutExercise &&
    workoutExercise.sets &&
    workoutExercise.sets.length
) {

    var setsHeader =
        document.createElement("div");

    setsHeader.className =
        "client-sets-header";

    setsHeader.style.marginTop =
        "10px";


    var setHeader =
        document.createElement("div");

    setHeader.textContent =
        "Подход";


    var weightHeader =
        document.createElement("div");

    weightHeader.textContent =
        "Вес, кг";


    var repsHeader =
        document.createElement("div");

    repsHeader.textContent =
        "Повторы";


    setsHeader.appendChild(
        setHeader
    );

    setsHeader.appendChild(
        weightHeader
    );

    setsHeader.appendChild(
        repsHeader
    );


    exerciseRow.appendChild(
        setsHeader
    );


    // --------------------------------
    // Подходы
    // --------------------------------

    workoutExercise.sets.forEach(
        function(set) {

            var row =
                document.createElement("div");

            row.className =
                "client-set-row";


            // Номер подхода

            var setNumber =
                document.createElement("div");

            setNumber.className =
                "client-set-number";

            setNumber.textContent =
                set.setNumber;


            // Вес

            var weightInput =
                document.createElement("input");

            weightInput.className =
                "client-set-weight";

            weightInput.type =
                "text";

            weightInput.inputMode =
                "decimal";

            weightInput.placeholder =
                "—";

            weightInput.value =
                set.weight ?? "";


            // Если вес задал тренер —
            // клиент не может его изменить

            if (
                set.weightSource !== "client" &&
                set.weight !== null &&
                set.weight !== ""
            ) {

                weightInput.disabled =
                    true;
            }


            // Повторы

            var reps =
                document.createElement("div");

            reps.className =
                "client-set-reps";

            reps.textContent =
                (
                    set.reps !== "" &&
                    set.reps !== null &&
                    set.reps !== undefined
                )
                    ? set.reps
                    : (
                        exercise.reps ||
                        "—"
                    );


            // --------------------------------
            // Сохранение веса клиента
            // --------------------------------

            weightInput.addEventListener(
                "change",
                async function() {

                    if (
                        set.weightSource !== "client" &&
                        set.weight !== null &&
                        set.weight !== ""
                    ) {

                        return;
                    }


                    var value =
                        weightInput.value.trim();


                    if (
                        value !== "" &&
                        (
                            !Number.isFinite(
                                Number(value)
                            ) ||
                            Number(value) < 0
                        )
                    ) {

                        weightInput.value =
                            "";

                        return;
                    }


                    try {

                        var response =
                            await fetch(
                                "/api/client-access/" +
                                encodeURIComponent(
                                    currentClientToken
                                ) +
                                "/weight",
                                {
                                    method: "PUT",

                                    headers: {
                                        "Content-Type":
                                            "application/json"
                                    },

                                    body:
                                        JSON.stringify({
                                            set_id:
                                                set.id,

                                            weight:
                                                value
                                        })
                                }
                            );


                        var result =
                            await response.json();


                        if (!response.ok) {

                            throw new Error(
                                result.error ||
                                "Не удалось сохранить вес"
                            );
                        }


                        set.weight =
                            value === ""
                                ? null
                                : Number(value);

                        set.weightSource =
                            value === ""
                                ? ""
                                : "client";


                    } catch (error) {

                        console.error(
                            "Ошибка сохранения веса:",
                            error
                        );

                        alert(
                            error.message ||
                            "Не удалось сохранить вес"
                        );
                    }
                }
            );


            row.appendChild(
                setNumber
            );

            row.appendChild(
                weightInput
            );

            row.appendChild(
                reps
            );


            exerciseRow.appendChild(
                row
            );
        }
    );

} else {

    // --------------------------------
    // Если реальных подходов нет
    // --------------------------------

    var exerciseInfo =
        document.createElement("div");

    exerciseInfo.style.marginTop =
        "8px";

    exerciseInfo.style.fontSize =
        "14px";


var displayedWeight =
    exercise.weight !== null &&
    exercise.weight !== undefined &&
    exercise.weight !== ""
        ? exercise.weight
        : exercise.clientWeight !== null &&
          exercise.clientWeight !== undefined &&
          exercise.clientWeight !== ""
            ? exercise.clientWeight
            : null;

var weightText =
    displayedWeight !== null
        ? displayedWeight + " кг"
        : "не указан";

    var setsText =
        exercise.setsCount ||
        "—";


    var repsText =
        exercise.reps ||
        "—";


    exerciseInfo.textContent =
        "Вес: " +
        weightText +
        " · Подходов: " +
        setsText +
        " · Количество: " +
        repsText;


    exerciseRow.appendChild(
        exerciseInfo
    );
}
                                // --------------------------------
                                // Комментарий
                                // --------------------------------

                                if (
                                    exercise.comment
                                ) {

                                    var comment =
                                        document.createElement(
                                            "div"
                                        );

                                    comment.style.fontSize =
                                        "13px";

                                    comment.style.marginTop =
                                        "5px";

                                    comment.style.opacity =
                                        "0.7";

                                    comment.textContent =
                                        "Комментарий: " +
                                        exercise.comment;


                                    exerciseRow.appendChild(
                                        comment
                                    );
                                }


                                blockCard.appendChild(
                                    exerciseRow
                                );
                            }
                        );

                    } else {

                        var emptyExercises =
                            document.createElement(
                                "p"
                            );

                        emptyExercises.className =
                            "empty-state";

                        emptyExercises.textContent =
                            "Упражнений пока нет";


                        blockCard.appendChild(
                            emptyExercises
                        );
                    }


                    programsContainer.appendChild(
                        blockCard
                    );
                }
            );


        } catch (error) {

            console.error(
                "Ошибка загрузки программы:",
                error
            );


            loading.textContent =
                "Не удалось загрузить программу";
        }

    })();
}
// ------------------------------------
// Просмотр тренировки клиентом
// ------------------------------------
function openClientWorkout(
    workout,
    onClose
) {

    var modal =
        document.createElement("div");

    modal.className =
        "client-workout-screen";


    var content =
        document.createElement("div");

    content.className =
        "client-workout-content";


    // ------------------------------------
    // Верхняя панель
    // ------------------------------------

    var header =
        document.createElement("div");

    header.className =
        "client-workout-header";


    var backButton =
        document.createElement("button");

    backButton.className =
        "client-workout-back";

    backButton.textContent =
        "‹";


    backButton.addEventListener(
        "click",
        function() {

            modal.remove();

            if (onClose) {
                onClose();
            }

        }
    );


    var headerTitle =
        document.createElement("div");

    headerTitle.className =
        "client-workout-header-title";

    headerTitle.textContent =
        "Тренировка";


    header.appendChild(
        backButton
    );

    header.appendChild(
        headerTitle
    );


    modal.appendChild(
        header
    );


    // ------------------------------------
    // Информация о тренировке
    // ------------------------------------

    var info =
        document.createElement("div");

    info.className =
        "client-workout-info";

    info.textContent =
        formatDate(
            parseLocalDate(
                workout.date
            )
        ) +
        " · " +
        workout.time;


    content.appendChild(
        info
    );


    // ------------------------------------
    // Упражнения
    // ------------------------------------

    if (
        !workout.exercises ||
        workout.exercises.length === 0
    ) {

        var empty =
            document.createElement("p");

        empty.textContent =
            "Упражнения пока не добавлены";

        content.appendChild(
            empty
        );

    } else {

        workout.exercises.forEach(
            function(exercise) {

                var exerciseBlock =
                    document.createElement(
                        "div"
                    );

                exerciseBlock.className =
                    "client-exercise";


                // Название упражнения

                var exerciseName =
                    document.createElement(
                        "div"
                    );

                exerciseName.className =
                    "client-exercise-title";

                exerciseName.textContent =
                    exercise.name;


                exerciseBlock.appendChild(
                    exerciseName
                );


                if (
                    !exercise.sets ||
                    !exercise.sets.length
                ) {

                    var noSets =
                        document.createElement(
                            "p"
                        );

                    noSets.textContent =
                        "Подходы пока не добавлены";

                    exerciseBlock.appendChild(
                        noSets
                    );

                } else {

                    // --------------------------------
                    // Заголовки таблицы
                    // --------------------------------

                    var setsHeader =
                        document.createElement(
                            "div"
                        );

                    setsHeader.className =
                        "client-sets-header";


                    var setHeader =
                        document.createElement(
                            "div"
                        );

                    setHeader.textContent =
                        "Подход";


                    var weightHeader =
                        document.createElement(
                            "div"
                        );

                    weightHeader.textContent =
                        "Вес, кг";


                    var repsHeader =
                        document.createElement(
                            "div"
                        );

                    repsHeader.textContent =
                        "Повторы";


                    setsHeader.appendChild(
                        setHeader
                    );

                    setsHeader.appendChild(
                        weightHeader
                    );

                    setsHeader.appendChild(
                        repsHeader
                    );


                    exerciseBlock.appendChild(
                        setsHeader
                    );


                    // --------------------------------
                    // Подходы
                    // --------------------------------

                    exercise.sets.forEach(
                        function(set) {

                            var row =
                                document.createElement(
                                    "div"
                                );

                            row.className =
                                "client-set-row";


                            // Номер подхода

                            var setNumber =
                                document.createElement(
                                    "div"
                                );

                            setNumber.className =
                                "client-set-number";

                            setNumber.textContent =
                                set.setNumber;


                            // Вес

                            var weightInput =
                                document.createElement(
                                    "input"
                                );

                            weightInput.className =
                                "client-set-weight";

                           weightInput.type = "text";
                            weightInput.inputMode = "decimal";
                            weightInput.placeholder = "Например, 2 или 2/3/3/4";

                            weightInput.inputMode =
                                "decimal";

                            weightInput.placeholder =
                                "—";

                            weightInput.value =
                                set.weight ?? "";


                            // Если вес уже установлен тренером,
                            // клиент не может его изменить.

                            if (
                                set.weightSource !== "client" &&
                                set.weight !== null &&
                                set.weight !== ""
                            ) {

                                weightInput.disabled =
                                    true;
                            }


                            // --------------------------------
                            // Повторы
                            // --------------------------------

                            var reps =
                                document.createElement(
                                    "div"
                                );

                            reps.className =
                                "client-set-reps";

                            reps.textContent =
                                (
                                    set.reps !== "" &&
                                    set.reps !== null &&
                                    set.reps !== undefined
                                )
                                    ? set.reps
                                    : "—";


                            // --------------------------------
                            // Сохранение веса
                            // --------------------------------

                            weightInput.addEventListener(
                                "change",
                                async function() {

                                    // Вес тренера нельзя изменять

                                    if (
                                        set.weightSource !== "client" &&
                                        set.weight !== null &&
                                        set.weight !== ""
                                    ) {
                                        return;
                                    }


                                    var value =
                                        weightInput.value.trim();


                                    if (
                                        value !== "" &&
                                        (
                                            !Number.isFinite(
                                                Number(value)
                                            ) ||
                                            Number(value) < 0
                                        )
                                    ) {

                                        weightInput.value =
                                            "";

                                        return;
                                    }


                                    try {

                                        var response =
                                            await fetch(
                                                "/api/client-access/" +
                                                encodeURIComponent(
                                                    currentClientToken
                                                ) +
                                                "/weight",
                                                {
                                                    method: "PUT",

                                                    headers: {
                                                        "Content-Type":
                                                            "application/json"
                                                    },

                                                    body:
                                                        JSON.stringify({
                                                            set_id:
                                                                set.id,

                                                            weight:
                                                                value
                                                        })
                                                }
                                            );


                                        var result =
                                            await response.json();


                                        if (!response.ok) {

                                            throw new Error(
                                                result.error ||
                                                "Не удалось сохранить вес"
                                            );
                                        }


                                        set.weight =
                                            value === ""
                                                ? null
                                                : Number(value);

                                        set.weightSource =
                                            value === ""
                                                ? ""
                                                : "client";


                                    } catch (error) {

                                        console.error(
                                            "Ошибка сохранения веса:",
                                            error
                                        );

                                        alert(
                                            error.message ||
                                            "Не удалось сохранить вес"
                                        );
                                    }
                                }
                            );


                            row.appendChild(
                                setNumber
                            );

                            row.appendChild(
                                weightInput
                            );

                            row.appendChild(
                                reps
                            );


                            exerciseBlock.appendChild(
                                row
                            );
                        }
                    );
                }


                content.appendChild(
                    exerciseBlock
                );
            }
        );
    }


    modal.appendChild(
        content
    );


    document.body.appendChild(
        modal
    );
}
// ------------------------------------
// Запуск приложения
// ------------------------------------

(async function() {

    var startParam =
        await getClientStartParam();


    // Есть персональный токен
    // → открываем режим клиента

    if (startParam) {

    currentClientToken =
        startParam;

    await loadClientMode(
        startParam
    );

    return;
}
    // Нет токена
    // → обычный режим тренера

    await Promise.all([
        loadClients(),
        loadWorkouts()
    ]);


    workouts.forEach(
        function(workout) {

            var client =
                getClientById(
                    workout.clientId
                );

            if (client) {
                workout.clientName =
                    client.name;
            }
        }
    );


    renderCalendar();
    renderClients();
    // ------------------------------------
// Навигация по неделям
// ------------------------------------

document.addEventListener(
    "click",
    function(event) {

        var prevButton =
            event.target.closest(
                "#prev-week"
            );

        if (prevButton) {

            currentWeekOffset--;

            renderCalendar();

            return;
        }


        var nextButton =
            event.target.closest(
                "#next-week"
            );

        if (nextButton) {

            currentWeekOffset++;

            renderCalendar();

            return;
        }
    }
);

// ------------------------------------
// Переключение разделов
// ------------------------------------

document.addEventListener(
    "click",
    function(event) {

        var button =
            event.target.closest(
                ".nav-button"
            );

        if (!button) {
            return;
        }


        var targetScreen =
            button.getAttribute(
                "data-screen"
            );

        if (!targetScreen) {
            return;
        }


        // Скрываем все разделы

        document
            .querySelectorAll(
                ".screen"
            )
            .forEach(
                function(screen) {

                    screen.classList.remove(
                        "active"
                    );
                }
            );


        // Убираем active у кнопок

        document
            .querySelectorAll(
                ".nav-button"
            )
            .forEach(
                function(navButton) {

                    navButton.classList.remove(
                        "active"
                    );
                }
            );


        // Показываем выбранный раздел

        var target =
            document.getElementById(
                targetScreen
            );

        if (target) {

            target.classList.add(
                "active"
            );
        }


        // Делаем кнопку активной

        button.classList.add(
            "active"
        );


        // Обновляем программы

        if (
            targetScreen ===
            "programs-screen"
        ) {

            renderPrograms();
        }
    }
);


})();