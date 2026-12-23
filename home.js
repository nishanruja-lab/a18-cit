// Display greeting based on current time

const greeting = document.getElementById("greeting");

const currentHour = new Date().getHours();

if (currentHour < 12) {

    greeting.textContent = "Good Morning";

} else if (currentHour < 18) {

    greeting.textContent = "Good Afternoon";

} else {

    greeting.textContent = "Good Evening";

}
// Hero Finish Selector

const finishDots = document.querySelectorAll(".finish-dot");
const heroImage = document.getElementById("heroImage");
const finishLabel = document.getElementById("finishLabel");

const finishes = { peach: "Peach", sage: "Sage", blue: "Blue" };

finishDots.forEach((dot) => {
    dot.addEventListener("click", () => {
        const color = dot.dataset.color;
        heroImage.dataset.glaze = color;
        finishLabel.textContent = finishes[color] + " · 3 Finishes";
        heroImage.querySelector("img").alt =
            "White and " + color + " ceramic vases with leafy stems and fresh oranges";
        finishDots.forEach((button) => {
            button.classList.toggle("active", button === dot);
            button.setAttribute("aria-pressed", button === dot);
        });
    });
});

// Count up when the statistics enter the viewport.
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const el = entry.target;
    observer.unobserve(el);
    if (el.id === "homes") {
      const start = performance.now();
      function count(now) {
        const ratio = Math.min(1, Math.max(0, (now - start) / 1100));
        el.textContent = Math.round(12 * ratio) + "k+";
        $("pieces").textContent = Math.round(340 * ratio);
        if (ratio < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    } else el.classList.add("reveal");
  }
});
observer.observe($("homes"));
document.querySelectorAll("section").forEach((el) => observer.observe(el));

function dots(id, labels, show) {
  $(id).replaceChildren();
  labels.forEach((label, i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", label);
    button.textContent = "●";
    button.onclick = () => {
      for (const b of $(id).children)
        b.setAttribute("aria-pressed", b === button);
      show(i);
    };
    $(id).append(button);
  });
  $(id).firstChild.click();
}
const quotes = [
  "“The peach vase changed the whole mood of our living room. It feels like golden hour all day long.” — Amara L., Colombo",
  "“Our morning cups are the first things we reach for.” — Tara, Colombo",
  "“One small vase brought the entire shelf together.” — Arun, Kandy",
];
let current = 0;
dots("dots", ["Review 1", "Review 2", "Review 3"], (i) => {
  current = i;
  $("quote").textContent = quotes[i];
});
$("next").onclick = () =>
  $("dots").children[(current + 1) % quotes.length].click();
$("prev").onclick = () =>
  $("dots").children[(current + quotes.length - 1) % quotes.length].click();
setInterval(() => {
  if (!$("reviews").matches(":hover") && !document.hidden)
    $("next").click();
}, 5000);



const collections = [
  [
    "Small Rituals",
    "tableware",
    "rituals.webp",
    "Tableware, candles and trinket dishes for slow mornings.",
  ],
  [
    "Quiet Botanicals",
    "botanicals",
    "stems.webp",
    "Dried stems for a quiet corner.",
  ],
  [
    "Glow & Scent",
    "candles",
    "golden-hour-candle.png",
    "Soft candlelight for the evening.",
  ],
];
dots(
  "slides",
  collections.map((item) => item[0]),
  (i) => {
    const [name, category, image, text] = collections[i];
    $("collectionTitle").textContent = name;
    $("caption").textContent = text;
    $("collectionPic").src = "image/" + image;
    $("collection").href = "shop.html?cat=" + category;
  },
);
const fruits = [
  ["Valencia", 1, 0],
  ["Blood orange", 0.85, -28],
  ["Mandarin", 0.72, 13],
];
let fruit = 0;
function changeFruit(step) {
  fruit = (fruit + step + fruits.length) % fruits.length;
  const [name, size, hue] = fruits[fruit];
  $("variety").textContent = name;
  $("orange").style.transform = "scale(" + size + ")";
  $("orange").style.filter = "hue-rotate(" + hue + "deg)";
}
changeFruit(0);
$("fruitNext").onclick = () => changeFruit(1);
$("fruitPrev").onclick = () => changeFruit(-1);


// The selected finish is also included in the bag.
const vaseFilters = ["none", "hue-rotate(-18deg)", "hue-rotate(170deg) saturate(.4)", "grayscale(1) brightness(1.22)", "saturate(2.5)"];
const swatches = document.querySelectorAll("[data-finish]");
swatches.forEach((swatch, index) => {
    swatch.addEventListener("click", () => {
        swatches.forEach(button => button.setAttribute("aria-pressed", button === swatch));
        $("vase").style.filter = vaseFilters[index];
        $("vaseLabel").textContent = "Finish · " + swatch.dataset.finish;
        $("addVase").dataset.finish = swatch.dataset.finish;
    });
});

$("read").onclick = () => {
  const more = document.querySelector("#journal li:last-child").hidden;
  document
    .querySelectorAll("#journal li:nth-child(n+4)")
    .forEach((el) => (el.hidden = !more));
  $("read").setAttribute("aria-expanded",more);
  $("read").textContent = more ? "Show less" : "Read the journal";
  $("time").textContent = more ? "Journal · 5 min" : "Journal · 3 min";
};
$("newsletter").onsubmit = (event) => {
  event.preventDefault();
  const email = $("email").value.trim().toLowerCase();
  const list = read("emails");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $("feedback").textContent =
      "Enter a valid email, such as name@example.com.";
    $("email").animate(
      [{ translate: "-5px" }, { translate: "5px" }, { translate: "0" }],
      { duration: 160, iterations: 2 },
    );
  } else if (list.includes(email))
    $("feedback").textContent = "Already on the list.";
  else {
    save("emails", [...list, email]);
    $("feedback").textContent = "Welcome to the Citra letter!";
    $("email").value = "";
  }
};

