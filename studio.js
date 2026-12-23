const form = $("reserve");
const fields = form.elements;
const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const isOpenDay = (day) => day === 0 || day >= 4;
let bookings = read("bookings");
let today, minutes;
for (let hour = 10; hour < 18; hour++)
  fields.time.add(new Option(hour + ":00", hour + ":00"));

// Keep booking dates in Kandy time, even for visitors overseas.
function refreshHours() {
  const clock = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const [date, time] = clock.format(new Date()).split(" ");
  today = date;
  minutes = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const day = new Date(today + "T12:00:00").getDay();
  const open = isOpenDay(day) && minutes >= 600 && minutes < 1080;
  let next = minutes < 600 ? day : (day + 1) % 7;
  while (!isOpenDay(next)) next = (next + 1) % 7;
  $("status").textContent = open
    ? "Open now · " + (minutes >= 1050 ? "Closing soon" : "Closes at 6 pm")
    : "Closed · Opens " + (next === day ? "today" : days[next]) + " at 10 am";
  $("status").className = open ? "text-green-700" : "accent";
  $("hours").innerHTML = days
    .map(
      (name, i) =>
        `<li class="flex justify-between py-2 border-b ${day === i ? "accent font-bold" : ""}">${name} ${day === i ? "(today)" : ""}<span>${isOpenDay(i) ? "10 am – 6 pm" : "Closed"}</span></li>`,
    )
    .join("");
  fields.date.min = today;
  update();
}
function update() {
  const pottery = fields.experience.value === "pottery";
  const guests = Number(fields.guests.value);
  $("total").textContent = pottery
    ? 90
    : fields.experience.value === "style" && guests > 0 && guests <= 6
      ? guests * 35
      : 0;
  $("counter").textContent = fields.message.value.length + "/300";
  for (const slot of fields.time.options) {
    if (!slot.value) continue;
    const hour = parseInt(slot.value, 10);
    slot.disabled =
      (fields.date.value === today && hour * 60 <= minutes) ||
      (pottery && hour > 16);
    if (slot.disabled && slot.selected) fields.time.value = "";
  }
}
form.oninput = update;
fields.experience.onchange = () => {
  if (fields.experience.value === "pottery") fields.guests.value = 2;
  update();
};
for (const card of document.querySelectorAll("[data-pick]")) {
  card.onclick = () => {
    fields.experience.value = card.dataset.pick;
    fields.experience.onchange();
    $("booking").scrollIntoView({ behavior: "smooth" });
  };
}
function listBookings() {
  $("bookings").replaceChildren();
  bookings.sort((a, b) => a.date.localeCompare(b.date));
  if (!bookings.length) $("bookings").textContent = "No bookings yet.";
  for (const entry of bookings) {
    const row = document.createElement("article");
    row.className = "border-b py-5";
    const text = document.createElement("p");
    text.textContent =
      entry.date +
      " · " +
      entry.time +
      " — " +
      entry.title +
      " · " +
      entry.guests +
      " guest(s) · $" +
      entry.total;
    const button = document.createElement("button");
    button.className = "soft";
    button.textContent = "Cancel booking";
    button.onclick = () => {
      bookings = bookings.filter((item) => item.date !== entry.date);
      save("bookings", bookings);
      listBookings();
      showToast("Booking cancelled");
    };
    row.append(text, button);
    $("bookings").append(row);
  }
}
form.onsubmit = (event) => {
  event.preventDefault();
  refreshHours();
  const data = Object.fromEntries(new FormData(form));
  const errors = {};
  if (
    !/^[\p{L}][\p{L}\p{M} ]*$/u.test(data.fullName.trim()) ||
    (data.fullName.match(/\p{L}/gu) || []).length < 2
  )
    errors.fullName = "Use at least two letters and spaces only.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = "Enter a valid email address.";
  if (data.phone && !/^\d{9,15}$/.test(data.phone))
    errors.phone = "Enter 9 to 15 digits.";
  if (!data.experience) errors.experience = "Choose an experience.";
  if (!/^[1-6]$/.test(data.guests)) errors.guests = "Choose 1 to 6 guests.";
  if (data.experience === "pottery" && data.guests !== "2")
    errors.guests = "Pottery requires exactly two guests.";
  if (!data.date || data.date < today)
    errors.date = "Select today or a future date.";
  else if (!isOpenDay(new Date(data.date + "T12:00:00").getDay()))
    errors.date = "Choose Thursday through Sunday.";
  else if (bookings.some((b) => b.date === data.date))
    errors.date = "You already have a visit on this date.";
  if (!data.time) errors.time = "Choose an available time.";
  form.querySelectorAll(".error").forEach((el) => el.remove());
  for (const input of form.querySelectorAll("[name]")) {
    const error = errors[input.name];
    input.setAttribute("aria-invalid", Boolean(error));
    if (!error) continue;
    const message = document.createElement("span");
    message.className = "error";
    message.textContent = error;
    input.after(message);
  }
  if (Object.keys(errors).length) {
    form.querySelector("[aria-invalid=true]").focus();
    return;
  }
  bookings.push({
    ...data,
    title: fields.experience.selectedOptions[0].text,
    total: $("total").textContent,
  });
  save("bookings", bookings);
  listBookings();
  form.reset();
  update();
  showToast("Visit saved on this browser");
};
refreshHours();
setInterval(refreshHours, 30000);
listBookings();


const questions = [...document.querySelectorAll("details")];
for (const question of questions) {
  question.querySelector("summary").onclick = () => {
    for (const other of questions) if (other !== question) other.open = false;
    $("toggle").textContent = "Open all";
  };
}
$("toggle").onclick = () => {
  const open = !questions.every((question) => question.open);
  questions.forEach((question) => (question.open = open));
  $("toggle").textContent = open ? "Close all" : "Open all";
};

