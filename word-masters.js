const letters = document.querySelectorAll(".scoreboard-letter");
const loadingdiv = document.querySelector(".info-bar");
const ANSWER_LENGTH = 5;
const ROUNDS = 6;
function isLetter(letter) {
  return /^[a-zA-Z]$/.test(letter);
}
function setLoading(isLoading) {
  loadingdiv.classList.toggle("show", isLoading);
}
function makeMap(array) {
  const obj = {};
  for (let i = 0; i < array.length; i++) {
    letter = array[i];
    if (obj[letter]) {
      obj[letter]++;
    } else {
      obj[letter] = 1;
    }
  }
  return obj;
}
async function init() {
  let current_guess = "";
  let current_row = 0;
  let isLoading = true;
  setLoading(isLoading);
  let done = false;
  const res = await fetch("https://words.dev-apis.com/word-of-the-day");
  const resObj = await res.json();
  const word = resObj.word.toUpperCase();
  const wordParts = word.split("");
  const wordMap = makeMap(wordParts);
  console.log(word);
  isLoading = false;
  setLoading(isLoading);
  function addLetter(letter) {
    if (current_guess.length < ANSWER_LENGTH) {
      current_guess += letter;
    } else {
      current_guess =
        current_guess.substring(0, current_guess.length - 1) + letter;
    }
    letters[
      ANSWER_LENGTH * current_row + current_guess.length - 1
    ].textContent = letter;
  }
  function backspace() {
    current_guess = current_guess.substring(0, current_guess.length - 1);
    letters[ANSWER_LENGTH * current_row + current_guess.length].innerText = "";
  }
  async function commit() {
    if (current_guess.length !== ANSWER_LENGTH) {
      return;
    }
    isLoading = true;
    setLoading(isLoading);
    const res = await fetch("https://words.dev-apis.com/validate-word", {
      method: "POST",
      body: JSON.stringify({ word: current_guess }),
    });
    const resObj = await res.json();
    const validWord = resObj.validWord;
    isLoading = false;
    setLoading(isLoading);
    if (!validWord) {
      markInvalidWord();
      return;
    }
    const guessParts = current_guess.split("");
    for (let i = 0; i < ANSWER_LENGTH; i++) {
      if (guessParts[i] === wordParts[i]) {
        letters[ANSWER_LENGTH * current_row + i].classList.add("correct");
        wordMap[guessParts[i]]--;
      }
    }
    for (let i = 0; i < ANSWER_LENGTH; i++) {
      if (guessParts[i] === wordParts[i]) {
        // do nothing, already marked as correct
      } else if (
        wordParts.includes(guessParts[i]) &&
        wordMap[guessParts[i]] > 0
      ) {
        letters[ANSWER_LENGTH * current_row + i].classList.add("close");
        wordMap[guessParts[i]]--;
      } else {
        letters[ANSWER_LENGTH * current_row + i].classList.add("wrong");
      }
    }
    current_row++;
    if (current_guess === word) {
      alert("You win!");
      done = true;
      document.querySelector(".brand").classList.add("winner");
      return;
    } else if (current_row === ROUNDS) {
      alert(`You lose, the word was ${word}`);
      done = true;
    }
    current_guess = "";
  }

  function markInvalidWord() {
    for (let i = 0; i < ANSWER_LENGTH; i++) {
      letters[ANSWER_LENGTH * current_row + i].classList.remove("invalid");
      setTimeout(function () {
        letters[ANSWER_LENGTH * current_row + i].classList.add("invalid");
      }, 100);
    }
  }

  document.addEventListener("keydown", function handlekeypress(event) {
    if (done || isLoading) {
      return;
    }
    const action = event.key;
    console.log(action);
    if (action === "Enter") {
      commit();
    } else if (action === "Backspace") {
      backspace();
    } else if (isLetter(action)) {
      addLetter(action.toUpperCase());
    } else {
      // do nothing
    }
  });
}

init();
