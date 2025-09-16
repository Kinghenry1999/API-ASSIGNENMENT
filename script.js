// Handle search button (index.html only)
document.addEventListener("DOMContentLoaded", () => {
    const searchBtn = document.getElementById("btn");
    if (searchBtn) {
        searchBtn.addEventListener("click", () => {
            let inputWord = document.getElementById("word").value.trim();
            if (!inputWord) {
                alert("Please enter a word.");
                return;
            }
            window.location.href = `results.html?word=${encodeURIComponent(inputWord)}`;
        });
    }

    // Handle results page
    const params = new URLSearchParams(window.location.search);
    const word = params.get("word");

    if (word) {
        document.getElementById("pageTitle").innerText = `Results for "${word}"`;
        let url = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
        fetchData(url, word);
    }
});

// Fetch dictionary data
function fetchData(url, word) {
    fetch(url)
        .then((response) => {
            if (!response.ok) throw new Error("Word not found");
            return response.json();
        })
        .then((data) => {
            let con = document.querySelector(".max");
            con.innerHTML = "";

            // Show phonetics
            if (data[0].phonetics && data[0].phonetics.length > 0) {
                data[0].phonetics.forEach((phonetic) => {
                    if (phonetic.text || phonetic.audio) {
                        con.innerHTML += `
              <div class="phonetic">
                ${phonetic.text ? `<span class="badge bg-secondary">${phonetic.text}</span>` : ""}
                ${phonetic.audio ? `<button class="btn btn-sm btn-outline-primary ms-2" onclick="playAudio('${phonetic.audio}')">🔊 Play</button>` : ""}
              </div>
            `;
                    }
                });
            }

            // Show meanings
            data[0].meanings.forEach((meaning) => {
                meaning.definitions.forEach((def) => {
                    let sentence = def.example ? def.example : `I just learned a new word: "${word}".`;

                    con.innerHTML += `
            <div class="card mb-3 shadow-white-lg border rounded-4 ">
              <div class="card-body text-start">
                <h5 class="card-title text-capitalize">${meaning.partOfSpeech}</h5>
                <p class="card-text"><strong>Definition:</strong> ${def.definition}</p>
                <p class="card-text"><strong>Sentence:</strong> <em>${sentence}</em></p>
                ${def.synonyms && def.synonyms.length > 0 ? `<p><strong>Synonyms:</strong> ${def.synonyms.join(", ")}</p>` : ""}
                ${def.antonyms && def.antonyms.length > 0 ? `<p><strong>Antonyms:</strong> ${def.antonyms.join(", ")}</p>` : ""}
              </div>
            </div>
          `;
                });
            });
        })
        .catch(() => {
            document.querySelector(".max").innerHTML = `<div class="alert alert-danger">No definition found for "${word}".</div>`;
        });
}

function playAudio(audioUrl) {
    let audio = new Audio(audioUrl);
    audio.play();
}
