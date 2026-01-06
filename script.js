// Get references to DOM elements
let startBtn = document.getElementById('startBtn');
let palyer1 = document.getElementById('player1');
let palyer2 = document.getElementById('player2');
let startRoundBtn = document.getElementById('startRoundBtn');
let categories = document.getElementById("categories");
let playerSetup = document.getElementById("playerSetup");
let categoryScreen = document.getElementById("categoryScreen");
let optionsDiv = document.getElementById("options");
let roundInfo = document.getElementById("roundInfo");
let turnInfo = document.getElementById("turnInfo");
let difficultyInfo = document.getElementById("difficultyInfo");
let questionText = document.getElementById("questionText");
let nextBtn = document.getElementById("nextBtn");
let gameplayScreen = document.getElementById("gameplayScreen");
let roundSummaryScreen = document.getElementById("roundSummaryScreen");
let finalResultScreen = document.getElementById("finalResultScreen");
let roundScoreInfo = document.getElementById("roundScoreInfo");
let finalScoreInfo = document.getElementById("finalScoreInfo");
let nextRoundBtn = document.getElementById("nextRoundBtn");
let winnerInfo = document.getElementById("winnerInfo");
let endGameBtn = document.getElementById("endGameBtn");

// Category to API slug mapping
const categoryMap = {
    Science: "science",
    History: "history",
    Sports: "sport_and_leisure",
    Geography: "geography",
    GK: "general_knowledge",
    Music: "music",
    Film: "film_and_tv",
    Art: "arts_and_literature"
};

// Game state object
let game = {
    players: [
        { name: "", score: 0 },
        { name: "", score: 0 }
    ],
    currentScreen: "playerSetup",
    categories: [
        "Science",
        "History",
        "Sports",
        "Geography",
        "GK",
        "Music",
        "Film",
        "Art"
    ],
    usedCategories: [],
    selectedCategory: null,
    round: 1,
    questions: [],
    currentQuestionIndex: 0,
    currentPlayerIndex: 0
};

// Points mapping based on difficulty
const pointsMap = {
    Easy: 10,
    Medium: 15,
    Hard: 20
};

//function to shuffle options
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

//fetch questions by difficulty
async function fetchByDifficulty(categorySlug, difficulty, limit) {
    const url = `https://the-trivia-api.com/v2/questions?` + `categories=${categorySlug}&` + `difficulties=${difficulty}&` + `limit=${limit}&` + `type=multiple_choice`;
    const res = await fetch(url);
    return await res.json();
}

//fetch 6 questions for the round
async function fetchRoundQuestions(selectedCategory) {
    const slug = categoryMap[selectedCategory];

    const [easy, medium, hard] = await Promise.all([
        fetchByDifficulty(slug, "easy", 2),
        fetchByDifficulty(slug, "medium", 2),
        fetchByDifficulty(slug, "hard", 2)
    ]);

    const combined = [...easy, ...medium, ...hard];

    // normalize to your gameplay format
    return combined.map(q => ({
        question: q.question.text,
        answer: q.correctAnswer,
        difficulty: q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1),
        options: shuffle([q.correctAnswer, ...q.incorrectAnswers])
    }));
}

//start game
function renderCategories() {
    categories.innerHTML = "";
    for (let category of game.categories) {
        if (!game.usedCategories.includes(category)) {
            let btn = document.createElement('button');
            btn.innerText = category;
            btn.classList.add("category-btn");

            btn.addEventListener('click', function () {
                // remove selection from all category buttons
                const allBtns = document.querySelectorAll(".category-btn");
                allBtns.forEach(b => b.classList.remove("selected"));

                // mark this one as selected
                btn.classList.add("selected");
                game.selectedCategory = category;
            });
            categories.appendChild(btn);
        }
    }
}

//render question
function renderQuestion() {
    let q = game.questions[game.currentQuestionIndex];
    roundInfo.innerText = `Round ${game.round}`;
    turnInfo.innerText = `Turn: ${game.players[game.currentPlayerIndex].name}`;
    difficultyInfo.innerText = `Difficulty: ${q.difficulty}`;
    questionText.innerText = q.question;
    optionsDiv.innerHTML = "";

    document.getElementById("scoreInfo").innerText = `${game.players[0].name}: ${game.players[0].score} | ` + `${game.players[1].name}: ${game.players[1].score}`;

    for (let opt of q.options) {
        let btn = document.createElement("button");
        btn.innerText = opt;

        btn.addEventListener("click", function () {
            handleAnswer(opt, btn);
        });
        optionsDiv.appendChild(btn);
    }

    nextBtn.disabled = true;
}

//handle answer selection
function handleAnswer(selectedOption, selectedBtn) {
    let q = game.questions[game.currentQuestionIndex];
    let optionButtons = document.querySelectorAll("#options button");
    // disable all options
    optionButtons.forEach(btn => btn.disabled = true);
    if (selectedOption === q.answer) {
        selectedBtn.style.backgroundColor = "lightgreen";
        const points = pointsMap[q.difficulty];
        game.players[game.currentPlayerIndex].score += points;
    } else {
        selectedBtn.style.backgroundColor = "lightcoral";
        optionButtons.forEach(btn => {
            if (btn.innerText === q.answer) {
                btn.style.backgroundColor = "lightgreen";
            }
        });
    }
    nextBtn.disabled = false;
}

//show round summary
function showRoundSummary() {
    gameplayScreen.style.display = "none";
    roundSummaryScreen.style.display = "block";

    roundScoreInfo.innerText = `${game.players[0].name}: ${game.players[0].score} points\n` + `${game.players[1].name}: ${game.players[1].score} points`;
}

//show final result
function showFinalResult() {
    roundSummaryScreen.style.display = "none";
    finalResultScreen.style.display = "block";

    const p1 = game.players[0];
    const p2 = game.players[1];

    finalScoreInfo.innerText = `${p1.name}: ${p1.score} points\n` + `${p2.name}: ${p2.score} points`;

    if (p1.score > p2.score) {
        winnerInfo.innerText = `${p1.name} wins`;
    } else if (p2.score > p1.score) {
        winnerInfo.innerText = `${p2.name} wins`;
    } else {
        winnerInfo.innerText = `It's a Draw!`;
    }
}


//start game after player names are entered
startBtn.addEventListener('click', function () {
    if (palyer1.value.trim() !== '' && palyer2.value.trim() !== '' && palyer1.value.trim() !== palyer2.value.trim()) {
        game.players[0].name = palyer1.value.trim();
        game.players[1].name = palyer2.value.trim();

        playerSetup.style.display = "none";
        categoryScreen.style.display = "block";
        game.currentScreen = "category";
        renderCategories();
    }
    else {
        alert('Please enter different names for both players.');
    }
});

//start round after category is selected
startRoundBtn.addEventListener("click", async function () {
    if (!game.selectedCategory) {
        alert("Please select a category");
        return;
    }
    try {
        // fetch 6 questions from Trivia API
        game.questions = await fetchRoundQuestions(game.selectedCategory);
        game.usedCategories.push(game.selectedCategory);
    } catch (error) {
        alert("Failed to load questions. Please try again.");
        return;
    }

    // reset round state
    game.selectedCategory = null;
    game.currentQuestionIndex = 0;
    game.currentPlayerIndex = 0;

    // screen switch
    categoryScreen.style.display = "none";
    gameplayScreen.style.display = "block";

    renderQuestion();
});

//next question or round
document.getElementById("nextBtn").addEventListener("click", function () {
    game.currentQuestionIndex++;

    // switch player turn
    game.currentPlayerIndex = game.currentPlayerIndex === 0 ? 1 : 0;

    if (game.currentQuestionIndex < game.questions.length) {
        renderQuestion();
    } else {
        game.round++;
        showRoundSummary();
    }
});

//next round
nextRoundBtn.addEventListener("click", function () {
    roundSummaryScreen.style.display = "none";
    categoryScreen.style.display = "block";

    game.currentScreen = "category";
    game.currentQuestionIndex = 0;
    game.currentPlayerIndex = 0;

    renderCategories();

    if (game.usedCategories.length === game.categories.length) {
        alert("No categories left. Game will end.");
        showFinalResult();
        return;
    }

});

//end game
endGameBtn.addEventListener("click", function () {
    showFinalResult();
});

