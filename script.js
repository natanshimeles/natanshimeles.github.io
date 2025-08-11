document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const mainMenu = document.getElementById('main-menu');
    const gameContainer = document.getElementById('game-container');
    const gameTitle = document.getElementById('game-title');
    const scoreDisplay = document.getElementById('score');
    const questionCounterDisplay = document.getElementById('question-counter');
    const questionArea = document.getElementById('question-area');
    const answerArea = document.getElementById('answer-area');
    const feedback = document.getElementById('feedback');
    const checkBtn = document.getElementById('check-btn');
    const nextBtn = document.getElementById('next-btn');
    const mainMenuBtn = document.getElementById('main-menu-btn');

    let vocabulary = [];
    let fillInTheBlanks = [
        { sentence: "Dit is Mustafa, mijn buurman. ___ woont in de Emmastraat.", answer: "Hij" },
        { sentence: "Waar kom je ____? Ik kom uit China.", answer: "vandaan" },
        { sentence: "Ze heeft kort, blond ____.", answer: "haar" },
        { sentence: "Welk ____ is het daar nu? Is het de zomer?", answer: "seizoen" },
        { sentence: "Mijn naam is Shirley en ____ kom uit Australië.", answer: "ik" },
        { sentence: "Zijn je ouders op ____ in Indonesië?", answer: "vakantie" },
        { sentence: "Ik weet het ____. Vertel eens over jouw familie.", answer: "niet" },
        { sentence: "Het is 11.00 uur. We ____ naar de les.", answer: "moeten" }
    ];
    let currentWords = [];
    let currentQuestion = {};
    let score = 0;
    let questionCounter = 0;
    const TOTAL_QUESTIONS = 10;
    let currentGameMode = '';

    // Load vocabulary from JSON file
    fetch('words.json')
        .then(response => response.json())
        .then(data => {
            vocabulary = data;
        })
        .catch(error => console.error("Could not load words.json:", error));

    // Shuffle array function
    const shuffleArray = (array) => {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    };

    window.startGame = (gameMode) => {
        currentGameMode = gameMode;
        mainMenu.style.display = 'none';
        gameContainer.style.display = 'block';
        
        score = 0;
        questionCounter = 0;
        
        if (gameMode === 'fill-in-the-blanks') {
            currentWords = shuffleArray([...fillInTheBlanks]);
        } else {
            currentWords = shuffleArray([...vocabulary]);
        }
        
        nextQuestion();
    };

    const nextQuestion = () => {
        if (questionCounter >= TOTAL_QUESTIONS || currentWords.length === 0) {
            endGame();
            return;
        }

        questionCounter++;
        feedback.textContent = '';
        checkBtn.style.display = 'inline-block';
        nextBtn.style.display = 'none';
        answerArea.innerHTML = '';

        scoreDisplay.textContent = `Score: ${score}`;
        questionCounterDisplay.textContent = `${questionCounter} / ${TOTAL_QUESTIONS}`;

        switch (currentGameMode) {
            case 'flashcards':
                displayFlashcardQuestion();
                break;
            case 'fill-in-the-blanks':
                displayFillTheBlankQuestion();
                break;
            case 'lightning-round':
                displayLightningRoundQuestion();
                break;
        }
    };

    const displayFlashcardQuestion = () => {
        gameTitle.textContent = 'Flashcards';
        currentQuestion = currentWords.pop();
        
        const showDutch = Math.random() < 0.5;
        if (showDutch) {
            questionArea.textContent = currentQuestion.dutch;
            currentQuestion.answer = currentQuestion.english;
        } else {
            questionArea.textContent = currentQuestion.english;
            currentQuestion.answer = currentQuestion.dutch;
        }
        answerArea.innerHTML = '<input type="text" class="answer-input" placeholder="Type your answer...">';
    };

    const displayFillTheBlankQuestion = () => {
        gameTitle.textContent = 'Fill in the Blanks';
        currentQuestion = currentWords.pop();
        questionArea.innerHTML = `<p>${currentQuestion.sentence.replace('___', '_____')}</p>`;
        answerArea.innerHTML = '<input type="text" class="answer-input" placeholder="Type the missing word...">';
    };

    const displayLightningRoundQuestion = () => {
        gameTitle.textContent = 'Lightning Round';
        checkBtn.style.display = 'none';
        
        const correctWord = currentWords.pop();
        currentQuestion = { answer: correctWord.english };
        questionArea.textContent = correctWord.dutch;

        let options = [correctWord];
        while (options.length < 4) {
            const randomWord = vocabulary[Math.floor(Math.random() * vocabulary.length)];
            if (!options.some(opt => opt.english === randomWord.english)) {
                options.push(randomWord);
            }
        }
        
        options = shuffleArray(options);
        options.forEach(option => {
            const button = document.createElement('button');
            button.textContent = option.english;
            button.classList.add('option-btn');
            button.onclick = () => checkLightningAnswer(option.english);
            answerArea.appendChild(button);
        });
    };

    const checkAnswer = () => {
        const userAnswer = document.querySelector('.answer-input').value.trim().toLowerCase();
        const correctAnswer = currentQuestion.answer.toLowerCase();

        if (userAnswer === correctAnswer) {
            score++;
            feedback.textContent = 'Correct!';
            feedback.className = 'feedback correct';
        } else {
            feedback.textContent = `Sorry, the correct answer was: ${currentQuestion.answer}`;
            feedback.className = 'feedback incorrect';
        }
        scoreDisplay.textContent = `Score: ${score}`;
        checkBtn.style.display = 'none';
        nextBtn.style.display = 'inline-block';
    };

    const checkLightningAnswer = (selectedAnswer) => {
        document.querySelectorAll('.option-btn').forEach(btn => btn.disabled = true);
        
        if (selectedAnswer === currentQuestion.answer) {
            score++;
            feedback.textContent = 'Correct!';
            feedback.className = 'feedback correct';
        } else {
            feedback.textContent = `Sorry, the correct answer was: ${currentQuestion.answer}`;
            feedback.className = 'feedback incorrect';
        }
        scoreDisplay.textContent = `Score: ${score}`;
        nextBtn.style.display = 'inline-block';
    };

    const endGame = () => {
        questionArea.textContent = `Game Over!`;
        answerArea.innerHTML = `Your final score is ${score} out of ${questionCounter}.`;
        feedback.textContent = '';
        nextBtn.style.display = 'none';
        mainMenuBtn.style.display = 'inline-block';
    };

    checkBtn.addEventListener('click', checkAnswer);
    nextBtn.addEventListener('click', nextQuestion);
    mainMenuBtn.addEventListener('click', () => {
        gameContainer.style.display = 'none';
        mainMenu.style.display = 'block';
        mainMenuBtn.style.display = 'none';
    });
});