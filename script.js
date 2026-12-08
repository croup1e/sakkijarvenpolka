$(function () {
  const dictionary = [
    { word: "aina",    answers: ["завжди"], hint: "протилежність до «ніколи»" },
    { word: "koira",   answers: ["собака", "пес"], hint: "домашня тварина, яка гавкає" },
    { word: "kissa",   answers: ["кіт", "кішка"], hint: "домашня тварина, яка нявкає" },
    { word: "talo",    answers: ["будинок", "дім", "хата"], hint: "споруда, в якій живуть люди" },
    { word: "vesi",    answers: ["вода"], hint: "рідина, яку п’ють щодня" },
    { word: "leipä",   answers: ["хліб"], hint: "його печуть із борошна" },
    { word: "kirja",   answers: ["книга", "книжка"], hint: "має сторінки, її читають" },
    { word: "ystävä",  answers: ["друг", "подруга", "приятель"], hint: "близька людина, не родич" },
    { word: "koulu",   answers: ["школа"], hint: "тут навчаються учні" },
    { word: "aurinko", answers: ["сонце"], hint: "світить удень" },
    { word: "metsä",   answers: ["ліс"], hint: "тут росте багато дерев" },
    { word: "järvi",   answers: ["озеро"], hint: "водойма, оточена суходолом" },
    { word: "omena",   answers: ["яблуко"], hint: "фрукт, що росте в саду" },
    { word: "äiti",    answers: ["мама", "мати", "матір"], hint: "найрідніша жінка для дитини" },
    { word: "ikkuna",  answers: ["вікно"], hint: "крізь нього дивляться на вулицю" },
    { word: "lumi",    answers: ["сніг"], hint: "біле й холодне, падає взимку" },
    { word: "kiitos",  answers: ["дякую", "спасибі"], hint: "ввічливе слово за допомогу" }
  ];
  const TOTAL = 10;
  let cards, current, timer;

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function start() {
    cards = shuffle(dictionary).slice(0, TOTAL)
      .map(item => ({ ...item, userAnswer: "", result: null }));
    current = 0;
    $("#overlay").hide();
    render();
  }

  function count(value) {
    return cards.filter(c => c.result === value).length;
  }

  function render() {
    clearTimeout(timer);
    const c = cards[current];
    const done = c.result !== null;

    $("#card").removeClass("correct wrong").text(c.word);
    if (done) {
      $("#card").addClass(c.result ? "correct" : "wrong")
        .append($("<span>").text(c.result ? "Вірно!" : "Правильно: " + c.answers.join(", ")));
    }
    $("#answer").val(c.userAnswer).prop("disabled", done);
    if (!done) $("#answer").trigger("focus");

    $("#hint").text("");
    $("#step").text((current + 1) + "/" + TOTAL);
    $("#right").text(count(true));
    $("#wrong").text(count(false));
    $("#prev").prop("disabled", current === 0);
    $("#next").prop("disabled", current === TOTAL - 1);
  }

  function check() {
    const c = cards[current];
    const value = $("#answer").val().trim().toLowerCase();
    if (c.result !== null) return;
    if (!value) {
      $("#answer").trigger("focus");
      return;
    }
    c.userAnswer = value;
    c.result = c.answers.includes(value);
    render();
    timer = setTimeout(count(null) === 0 ? showLevel : goToNext, 1500);
  }

  function goToNext() {
    const after = cards.findIndex((c, i) => i > current && c.result === null);
    current = after !== -1 ? after : cards.findIndex(c => c.result === null);
    render();
  }

  function showLevel() {
    const right = count(true);
    const percent = Math.round(right / TOTAL * 100);
    let level = "Початковий рівень";
    if (percent >= 90) level = "Відмінний рівень";
    else if (percent >= 70) level = "Добрий рівень";
    else if (percent >= 50) level = "Середній рівень";

    $("#level").text(level);
    $("#summary").text("Вірно: " + right + " з " + TOTAL + " (" + percent + "%)");
    $("#overlay").fadeIn(200);
    $("#restart").trigger("focus");
  }

  $("#hintButton").on("click", () => $("#hint").text(cards[current].hint));
  $("#card").on("click", check);
  $("#answer").on("keydown", e => { if (e.key === "Enter") check(); });
  $("#prev").on("click", () => { current--; render(); });
  $("#next").on("click", () => { current++; render(); });
  $("#restart").on("click", start);
  $("#close").on("click", () => $("#overlay").hide());

  [...dictionary]
    .sort((a, b) => a.word.localeCompare(b.word, "fi"))
    .forEach(item => {
      $("<li>")
        .append($("<b>").text(item.word), document.createTextNode(": " + item.hint))
        .appendTo("#hints");
    });

  start();
});