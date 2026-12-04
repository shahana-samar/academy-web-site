// ---------- Data ----------
// Monthly fee (in Rs.) for each course. Change a value here to change it everywhere.
const courseFees = {
  "Web Development": 5000,
  "Graphic Design": 4000,
  "AI Course": 7000,
  "Freelancing": 3500
};

// ---------- Helpers ----------
// localStorage can be blocked (private mode, strict privacy settings). These helpers never throw.
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (err) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (err) { /* ignore */ } }
};
const $ = (id) => document.getElementById(id);
const rs = (n) => "Rs. " + Math.round(n).toLocaleString("en-PK");

function fillCourses(selectEl) {
  selectEl.innerHTML = '<option value="">Select a course</option>' +
    Object.keys(courseFees).map(c => `<option value="${c}">${c}</option>`).join("");
}
function showError(input, errEl, msg) {
  errEl.textContent = msg;
  input.classList.toggle("invalid", msg !== "");
  return msg === "";
}

fillCourses($("course"));
fillCourses($("feeCourse"));

// ---------- Eligibility Checker ----------
$("eligForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = $("name").value.trim();
  const marksText = $("marks").value.trim();
  const marks = parseFloat(marksText);
  const course = $("course").value;

  // Validation: every check runs so all errors show at once
  const okName = showError($("name"), $("nameErr"),
    name.length < 3 ? "Enter your full name (at least 3 letters)." :
    !/^[A-Za-z\s.'-]+$/.test(name) ? "Name can only contain letters and spaces." : "");
  const okMarks = showError($("marks"), $("marksErr"),
    marksText === "" || isNaN(marks) ? "Enter your marks as a number." :
    (marks < 0 || marks > 100) ? "Marks must be between 0 and 100." : "");
  const okCourse = showError($("course"), $("courseErr"), course === "" ? "Choose a course." : "");
  if (!(okName && okMarks && okCourse)) return;

  // Eligibility logic
  let message, type;
  if (marks >= 70) {
    message = "Direct admission. Congratulations! You can enrol right away.";
    type = "";
  } else if (marks >= 50) {
    message = "Eligible. Counselling is recommended before you enrol.";
    type = "warn";
  } else {
    message = "Please contact an admission counsellor to discuss your options.";
    type = "bad";
  }

  const box = $("eligResult");
  box.className = "result " + type;
  box.hidden = false;
  box.textContent = "";
  const line1 = document.createElement("p");
  line1.innerHTML = "<strong></strong>, <span></span>% for <em></em>.";
  line1.querySelector("strong").textContent = name;
  line1.querySelector("span").textContent = marks;
  line1.querySelector("em").textContent = course;
  const line2 = document.createElement("p");
  line2.textContent = message + " ";
  if (marks < 70) {
    const link = document.createElement("a");
    link.href = "#contact";
    link.textContent = "Contact a counsellor";
    line2.appendChild(link);
  }
  box.append(line1, line2);

  // Extra feature: remember the last result
  store.set("academyLastCheck", JSON.stringify({ name, marks, course }));
});

// ---------- Fee Calculator ----------
function getDiscountRate(months) {
  if (months >= 6) return 0.10;   // 6+ months -> 10%
  if (months >= 3) return 0.05;   // 3 to 5 months -> 5%
  return 0;                       // 1 to 2 months -> none
}

$("feeForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const course = $("feeCourse").value;
  const monthsText = $("months").value.trim();
  const months = Number(monthsText);

  const okCourse = showError($("feeCourse"), $("feeCourseErr"), course === "" ? "Choose a course." : "");
  const okMonths = showError($("months"), $("monthsErr"),
    monthsText === "" ? "Enter number of months." :
    (!Number.isInteger(months) || months < 1) ? "Enter a whole number of months (1 or more)." :
    months > 36 ? "Maximum duration is 36 months." : "");
  if (!(okCourse && okMonths)) return;

  const original = courseFees[course] * months;
  const rate = getDiscountRate(months);
  const discount = original * rate;
  const finalFee = original - discount;

  $("rOriginal").textContent = rs(original);
  $("rDiscLabel").textContent = `Discount (${rate * 100}%)`;
  $("rDiscount").textContent = "- " + rs(discount);
  $("rFinal").textContent = rs(finalFee);
  $("feeResult").hidden = false;
});

// Extra feature: print fee summary
$("printBtn").addEventListener("click", () => window.print());

// ---------- Contact form (opens the email app with a ready message) ----------
const INQUIRY_EMAIL = "shahana.samar.business@gmail.com";
$("contactForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = $("cName").value.trim();
  const phone = $("cPhone").value.trim();
  const msg = $("cMsg").value.trim();

  const okName = showError($("cName"), $("cNameErr"), name.length < 3 ? "Enter your name (at least 3 letters)." : "");
  const okPhone = showError($("cPhone"), $("cPhoneErr"),
    !/^[+]?[0-9\s-]+$/.test(phone) || phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 15
      ? "Enter a valid phone number (10 to 15 digits)." : "");
  const okMsg = showError($("cMsg"), $("cMsgErr"), msg.length < 10 ? "Write at least 10 characters." : "");
  if (!(okName && okPhone && okMsg)) return;

  const subject = encodeURIComponent("Inquiry from " + name);
  const body = encodeURIComponent(msg + "\n\nName: " + name + "\nPhone: " + phone);
  $("contactResult").hidden = false;
  window.location.href = `mailto:${INQUIRY_EMAIL}?subject=${subject}&body=${body}`;
});

// ---------- Extra feature: dark mode (saved in localStorage) ----------
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  $("themeBtn").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}
applyTheme(store.get("academyTheme") ||
  (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("themeBtn").addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  store.set("academyTheme", next);
});

// ---------- Burger menu ----------
const menuBtn = $("menuBtn"), nav = $("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => {
  if (!nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});
window.addEventListener("resize", () => { if (window.innerWidth > 768) setMenu(false); });

// ---------- Footer year + prefill last name ----------
$("year").textContent = new Date().getFullYear();
try {
  const last = JSON.parse(store.get("academyLastCheck"));
  if (last) { $("name").value = last.name; $("marks").value = last.marks; $("course").value = last.course; }
} catch (err) { /* ignore corrupt data */ }
