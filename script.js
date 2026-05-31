// This file has only the basic logic for the project.
// No backend is needed, so the site can be opened as a normal HTML page.

const form = document.getElementById("studyForm");
const clearButton = document.getElementById("clearButton");
const copyButton = document.getElementById("copyButton");
const printButton = document.getElementById("printButton");

const placeholder = document.getElementById("placeholder");
const result = document.getElementById("result");

const planTitle = document.getElementById("planTitle");
const hoursBadge = document.getElementById("hoursBadge");

const timeList = document.getElementById("timeList");
const taskList = document.getElementById("taskList");
const questionList = document.getElementById("questionList");
const checklist = document.getElementById("checklist");
const progressText = document.getElementById("progressText");
const copiedMessage = document.getElementById("copiedMessage");

let currentPlanText = "";

const subjectQuestions =
{
    programming:
    [
        "Can you explain the main concept in simple words?",
        "Can you write a small code example?",
        "What is one common mistake in this topic?",
        "How would you use this in a real program?"
    ],

    math:
    [
        "Which formulas do you need to remember?",
        "Can you solve one easy task without help?",
        "Can you explain every step of the solution?",
        "Where do you usually make calculation mistakes?"
    ],

    theory:
    [
        "What are the main definitions?",
        "Can you explain this topic in 5 sentences?",
        "What examples can you give?",
        "What question would a teacher probably ask?"
    ],

    general:
    [
        "What are the most important points?",
        "What part is still unclear?",
        "Can you answer a short exam question now?",
        "What should you repeat right before the exam?"
    ]
};

form.addEventListener("submit", function(event)
{
    event.preventDefault();

    const data = getFormData();
    const plan = makePlan(data);

    showPlan(data, plan);
});

clearButton.addEventListener("click", function()
{
    form.reset();

    result.classList.add("hidden");
    placeholder.classList.remove("hidden");

    currentPlanText = "";
});

copyButton.addEventListener("click", function()
{
    if (currentPlanText === "")
    {
        return;
    }

    navigator.clipboard.writeText(currentPlanText).then(function()
    {
        copiedMessage.classList.add("visible");

        setTimeout(function()
        {
            copiedMessage.classList.remove("visible");
        }, 1500);
    });
});

printButton.addEventListener("click", function()
{
    window.print();
});

function getFormData()
{
    const topic = document.getElementById("topic").value.trim();
    const hours = Number(document.getElementById("hours").value);
    const level = document.getElementById("level").value;
    const subject = document.getElementById("subject").value;
    const weak = document.getElementById("weak").value.trim();

    return {
        topic: topic,
        hours: Math.max(1, Math.min(hours, 72)),
        level: level,
        subject: subject,
        weak: weak
    };
}

function makePlan(data)
{
    return {
        time: makeTimePlan(data.hours),
        tasks: makeTasks(data),
        questions: makeQuestions(data),
        checklist: makeChecklist(data)
    };
}

function makeTimePlan(hours)
{
    if (hours <= 2)
    {
        return [
            "First 20 minutes: choose only the most important topics.",
            "Next hour: review theory and one simple example.",
            "Last part: answer quick questions and repeat weak points."
        ];
    }

    if (hours <= 6)
    {
        return [
            "Hour 1: read the main theory and write a short summary.",
            "Hour 2: look at examples or solved tasks.",
            "Hour 3: practice without notes.",
            "Hour 4: return to weak topics.",
            "Final part: repeat definitions and likely questions."
        ];
    }

    return [
        "Block 1: make a topic list and mark priorities.",
        "Block 2: review the main theory.",
        "Block 3: practice examples or short questions.",
        "Block 4: spend extra time on weak topics.",
        "Block 5: do a timed self-check.",
        "Final block: repeat summaries and rest a bit."
    ];
}

function makeTasks(data)
{
    const tasks =
    [
        "Write a short summary for " + data.topic + ".",
        "Pick 5 things that are most likely to be on the exam.",
        "Practice at least 3 examples or questions.",
        "Write down mistakes you should avoid."
    ];

    if (data.level === "advanced")
    {
        tasks.push("Try to explain the hardest part without looking at notes.");
    }

    if (data.weak !== "")
    {
        tasks.push("Spend extra time on: " + data.weak + ".");
    }

    return tasks;
}

function makeQuestions(data)
{
    const questions = subjectQuestions[data.subject] || subjectQuestions.general;

    const resultQuestions =
    [
        "What is the main idea of " + data.topic + "?"
    ];

    questions.forEach(function(question)
    {
        resultQuestions.push(question);
    });

    if (data.weak !== "")
    {
        resultQuestions.push("Can you explain your weak topic clearly: " + data.weak + "?");
    }

    return resultQuestions;
}

function makeChecklist(data)
{
    const items =
    [
        "Review the main theory",
        "Write a short summary",
        "Practice examples",
        "Answer self-check questions",
        "Repeat weak topics",
        "Do a final quick review"
    ];

    if (data.subject === "programming")
    {
        items.splice(3, 0, "Read or write one code example");
    }

    return items;
}

function showPlan(data, plan)
{
    placeholder.classList.add("hidden");
    result.classList.remove("hidden");

    planTitle.textContent = data.topic + " plan";
    hoursBadge.textContent = data.hours + "h left";

    fillList(timeList, plan.time);
    fillList(taskList, plan.tasks);
    fillNumberedList(questionList, plan.questions);
    fillChecklist(plan.checklist);

    currentPlanText = makeTextVersion(data, plan);
}

function fillList(element, items)
{
    element.innerHTML = "";

    items.forEach(function(item)
    {
        const li = document.createElement("li");

        li.textContent = item;
        element.appendChild(li);
    });
}

function fillNumberedList(element, items)
{
    element.innerHTML = "";

    items.forEach(function(item)
    {
        const li = document.createElement("li");

        li.textContent = item;
        element.appendChild(li);
    });
}

function fillChecklist(items)
{
    checklist.innerHTML = "";

    items.forEach(function(item)
    {
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        const span = document.createElement("span");

        label.className = "check-item";

        checkbox.type = "checkbox";
        checkbox.addEventListener("change", updateProgress);

        span.textContent = item;

        label.appendChild(checkbox);
        label.appendChild(span);

        checklist.appendChild(label);
    });

    updateProgress();
}

function updateProgress()
{
    const boxes = checklist.querySelectorAll("input");
    let done = 0;

    boxes.forEach(function(box)
    {
        if (box.checked)
        {
            done = done + 1;
        }
    });

    progressText.textContent = done + " of " + boxes.length + " done";
}

function makeTextVersion(data, plan)
{
    let text = "";

    text += "StudySprint plan for " + data.topic + "\n";
    text += "Hours left: " + data.hours + "\n\n";

    text += "Time plan:\n";
    plan.time.forEach(function(item)
    {
        text += "- " + item + "\n";
    });

    text += "\nMain tasks:\n";
    plan.tasks.forEach(function(item)
    {
        text += "- " + item + "\n";
    });

    text += "\nSelf-check questions:\n";
    plan.questions.forEach(function(item, index)
    {
        text += (index + 1) + ". " + item + "\n";
    });

    return text;
}
