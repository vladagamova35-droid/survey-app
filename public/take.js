const urlParams = new URLSearchParams(window.location.search);
const surveyId = urlParams.get('id');

async function loadSurvey() {
  try {
    const response = await fetch('/api/surveys');
    const surveys = await response.json();
    const survey = surveys.find(s => String(s.id) === String(surveyId));

    const container = document.getElementById('survey-content');

    if (!survey) {
      container.innerHTML = '<h2>Опрос не найден!</h2>';
      return;
    }

    let html = `<h2>${survey.title}</h2>`;
    if (survey.description) {
      html += `<p class="survey-desc">${survey.description}</p>`;
    }
    html += `<form id="quiz-form">`;

    survey.questions.forEach((q, qIndex) => {
      html += `<div class="question-block">`;
      html += `<p><b>Вопрос ${qIndex + 1}: ${q.title}</b></p>`;

      if (q.type === 'text') {
        html += `<input type="text" name="question_${qIndex}" placeholder="Ваш ответ..." required>`;
      } else {
        if (q.options && q.options.length > 0) {
          q.options.forEach((opt, optIndex) => {
            html += `
              <label class="radio-option">
                <input type="radio" name="question_${qIndex}" value="${optIndex}" required>
                ${opt}
              </label>
            `;
          });
        }
      }

      html += `</div>`;
    });

    html += `<button type="submit" class="btn-submit">Отправить ответы</button></form><div id="result" class="result-box"></div>`;
    container.innerHTML = html;

    document.getElementById('quiz-form').addEventListener('submit', async (e) => {
      e.preventDefault();

      let score = 0;
      let choiceQuestionsCount = 0;
      let hasCorrectAnswersDefined = false;
      const answers = [];

      survey.questions.forEach((q, qIndex) => {
        if (q.type === 'text') {
          const inputEl = document.querySelector(`input[name="question_${qIndex}"]`);
          answers.push(inputEl ? inputEl.value.trim() : '');
        } else {
          choiceQuestionsCount++;
          const selected = document.querySelector(`input[name="question_${qIndex}"]:checked`);
          const selectedIdx = selected ? parseInt(selected.value, 10) : null;
          answers.push(selectedIdx);

          if (q.correct !== undefined && q.correct !== null && q.correct !== '' && !isNaN(q.correct)) {
            hasCorrectAnswersDefined = true;
            if (selectedIdx === Number(q.correct)) {
              score++;
            }
          }
        }
      });

      const resultBox = document.getElementById('result');

      try {
        await fetch('/api/responses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            surveyId: survey.id,
            submittedAt: new Date().toISOString(),
            answers,
            score: hasCorrectAnswersDefined ? score : null
          })
        });
      } catch (err) {
        console.error('Ошибка отправки ответа:', err);
      }

      if (hasCorrectAnswersDefined) {
        resultBox.textContent = `Спасибо за ответы! Результат теста: ${score} из ${choiceQuestionsCount} правильных.`;
      } else {
        resultBox.textContent = 'Спасибо за ответы! Ваши ответы успешно отправлены!';
      }
    });
  } catch (err) {
    console.error('Ошибка загрузки опроса:', err);
    const container = document.getElementById('survey-content');
    if (container) {
      container.innerHTML = '<h2>Ошибка загрузки опроса</h2>';
    }
  }
}

loadSurvey();