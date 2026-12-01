        const questionsContainer = document.getElementById('questions-container')
        const addQuestionBtn = document.getElementById('add-question-btn')

        function addQuestion() {
            const qDiv = document.createElement('div')
            qDiv.className = 'question-block'
            
            qDiv.innerHTML = `
                <div class="form-group">
                    <label>Текст вопроса:</label>
                    <input type="text" class="q-title" placeholder="Введите вопрос" required>
                    </div>
                <div class="form-group">
                    <label>Варианты ответов:</label>
                    <div class="option-row"><input type="text" class="q-option" placeholder="Вариант 1" required></div>
                    <div class="option-row"><input type="text" class="q-option" placeholder="Вариант 2" required></div>
                    <div class="option-row"><input type="text" class="q-option" placeholder="Вариант 3"></div>
                    <div class="option-row"><input type="text" class="q-option" placeholder="Вариант 4"></div>
                </div>
                <div class="form-group">
                    <label>Номер правильного ответа (1, 2, 3 или 4):</label>
                    <input type="number" class="q-correct" min="1" max="4" placeholder="не обязательно" style="width: 120px; padding: 6px; border: 2px solid #fbcfe8; border-radius: 8px;">
                </div>
                 `
            questionsContainer.appendChild(qDiv)
        }
        addQuestion()

        addQuestionBtn.addEventListener('click', addQuestion)

        document.getElementById('builder-form').addEventListener('submit', async (e) => {
            e.preventDefault()

            const title = document.getElementById('survey-title').value
            const description = document.getElementById('survey-desc').value
            
            const questionBlocks = document.querySelectorAll('.question-block')
            const questions = []

            questionBlocks.forEach(block => {
                const qTitle = block.querySelector('.q-title').value;
                const optionInputs = block.querySelectorAll('.q-option');
                const options = [];
                
                optionInputs.forEach(input => {
                    if (input.value.trim() !== '') {
                        options.push(input.value.trim());
                    }
                });
                
                const correctInput = block.querySelector('.q-correct').value.trim();
                let correctVal = null;
                if (correctInput !== '') {
                    correctVal = parseInt(correctInput) - 1
                }

                questions.push({
                    title: qTitle,
                    type: 'choice',
                    options: options,
                    correct: correctVal
                });
            });

            const newSurvey = {
                id: 'survey_' + Date.now(),
                title: title,
                description: description,
                questions: questions
            };

            try {
                const response = await fetch('/api/surveys', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newSurvey)
                });

                if (response.ok) {
                    alert('Опрос успешно создан!')
                    window.location.href = 'index.html'
                } else {
                    alert('Ошибка при сохранении опроса')
                }
            } catch (err) {
                console.error('Ошибка:', err)
                alert('Не удалось отправить данные на сервер')
            }
        })