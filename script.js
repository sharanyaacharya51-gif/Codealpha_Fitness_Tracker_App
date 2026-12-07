
// ===================================
// FITNESS TRACKER APP
// ===================================

// Get HTML elements
const form = document.getElementById("fitnessForm");

let activities = JSON.parse(
    localStorage.getItem("fitnessActivities")
) || [];

let chart = null;


// ===================================
// SAVE DATA TO LOCAL STORAGE
// ===================================

function saveData() {
    localStorage.setItem(
        "fitnessActivities",
        JSON.stringify(activities)
    );
}


// ===================================
// UPDATE DASHBOARD
// ===================================

function updateDashboard() {

    const today = new Date().toDateString();

    const todayActivities = activities.filter(
        item => item.date === today
    );

    const totalSteps = todayActivities.reduce(
        (sum, item) => sum + item.steps, 0
    );

    const totalCalories = todayActivities.reduce(
        (sum, item) => sum + item.calories, 0
    );

    const totalMinutes = todayActivities.reduce(
        (sum, item) => sum + item.minutes, 0
    );

    document.getElementById("steps").textContent =
        totalSteps.toLocaleString();

    document.getElementById("calories").textContent =
        totalCalories.toLocaleString();

    document.getElementById("minutes").textContent =
        totalMinutes.toLocaleString();

    displayHistory();

    updateChart();
}


// ===================================
// ADD FITNESS ACTIVITY
// ===================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const activity =
        document.getElementById("activity").value;

    const steps =
        Number(document.getElementById("stepInput").value);

    const calories =
        Number(document.getElementById("calorieInput").value);

    const minutes =
        Number(document.getElementById("minuteInput").value);


    if (
        !activity ||
        !Number.isSafeInteger(steps) ||
        !Number.isSafeInteger(calories) ||
        !Number.isSafeInteger(minutes) ||
        steps < 0 ||
        calories < 0 ||
        minutes < 0
    ) {
        alert("Please enter valid activity details.");
        return;
    }


    // Create new activity

    const newActivity = {

        id: Date.now(),

        activity: activity,

        steps: steps,

        calories: calories,

        minutes: minutes,

        date: new Date().toDateString()

    };


    // Add activity to array

    activities.push(newActivity);


    // Save and update

    saveData();

    updateDashboard();


    // Reset form

    form.reset();

    alert("Activity added successfully! 🎉");

});


// ===================================
// DISPLAY WORKOUT HISTORY
// ===================================

function displayHistory() {

    const historyList =
        document.getElementById("historyList");

    historyList.innerHTML = "";


    if (activities.length === 0) {

        historyList.textContent = "No activities added yet.";

        return;
    }


    // Display newest activity first

    activities.slice().reverse().forEach(item => {

        const div = document.createElement("div");

        div.className = "history-item";


        const heading = document.createElement("strong");

        heading.textContent = "🏃 " + item.activity;


        const details = document.createElement("p");

        details.textContent =
            `${item.steps} steps | ${item.calories} calories | ${item.minutes} minutes`;


        const date = document.createElement("small");

        date.textContent = "📅 " + item.date;


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete Activity";

        deleteButton.style.marginTop = "12px";

        deleteButton.style.background = "#e85d75";

        deleteButton.style.width = "100%";

        deleteButton.addEventListener("click", function() {

            deleteActivity(item.id);

        });


        div.append(
            heading,
            details,
            date,
            deleteButton
        );

        historyList.appendChild(div);

    });

}


// ===================================
// DELETE ACTIVITY
// ===================================

function deleteActivity(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this activity?"
    );

    if (!confirmDelete) return;


    activities = activities.filter(
        item => item.id !== id
    );


    saveData();

    updateDashboard();

}


// ===================================
// WEEKLY PROGRESS GRAPH
// ===================================

function updateChart() {

    const labels = [];

    const stepsData = [];

    const caloriesData = [];


    // Get last seven days

    for (let i = 6; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const dateString = date.toDateString();


        labels.push(

            date.toLocaleDateString("en-US", {
                weekday: "short"
            })

        );


        const dailyActivities = activities.filter(
            item => item.date === dateString
        );


        const totalSteps = dailyActivities.reduce(
            (sum, item) => sum + item.steps, 0
        );


        const totalCalories = dailyActivities.reduce(
            (sum, item) => sum + item.calories, 0
        );


        stepsData.push(totalSteps);

        caloriesData.push(totalCalories);

    }


    // Remove previous graph

    if (chart) {

        chart.destroy();

    }


    // Create new graph

    const ctx = document.getElementById("fitnessChart");

    chart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: labels,

            datasets: [

                {

                    label: "Steps",

                    data: stepsData,

                    backgroundColor: "#a16be0",

                    borderRadius: 8,

                    yAxisID: "y"

                },

                {

                    label: "Calories",

                    data: caloriesData,

                    backgroundColor: "#f18aaf",

                    borderRadius: 8,

                    yAxisID: "y1"

                }

            ]

        },


        options: {

            responsive: true,

            maintainAspectRatio: true,

            interaction: {

                mode: "index",

                intersect: false

            },

            plugins: {

                legend: {

                    display: true,

                    position: "top"

                },

                title: {

                    display: true,

                    text: "Your Weekly Fitness Progress"

                }

            },


            scales: {

                y: {

                    beginAtZero: true,

                    position: "left",

                    title: {

                        display: true,

                        text: "Steps"

                    }

                },

                y1: {

                    beginAtZero: true,

                    position: "right",

                    grid: {

                        drawOnChartArea: false

                    },

                    title: {

                        display: true,

                        text: "Calories"

                    }

                }

            }

        }

    });

}


// ===================================
// INITIALIZE APPLICATION
// ===================================

updateDashboard();

