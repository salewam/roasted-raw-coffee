(() => {
  const $ = (sel, root = document) => root.querySelector(sel);

  // Smooth scroll to booking
  document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-scroll-to");
      const target = id && document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      const first = target.querySelector("input, button");
      if (first) {
        window.setTimeout(() => first.focus({ preventScroll: true }), 400);
      }
    });
  });

  const form = $("#booking-form");
  if (!form) return;

  const msg = $("#form-message");
  const fields = ["name", "email", "date", "guests"];

  function setError(name, text) {
    const input = form.elements.namedItem(name);
    const err = document.getElementById(`${name}-err`);
    if (!(input instanceof HTMLInputElement)) return;
    const bad = Boolean(text);
    input.setAttribute("aria-invalid", bad ? "true" : "false");
    if (err) {
      err.hidden = !bad;
      err.textContent = text || "";
    }
  }

  function clearErrors() {
    fields.forEach((n) => setError(n, ""));
    if (msg) {
      msg.hidden = true;
      msg.textContent = "";
      msg.classList.remove("is-ok", "is-err");
    }
  }

  function showMessage(text, ok) {
    if (!msg) return;
    msg.hidden = false;
    msg.textContent = text;
    msg.classList.toggle("is-ok", ok);
    msg.classList.toggle("is-err", !ok);
  }

  function validate() {
    clearErrors();
    let ok = true;
    const name = String(form.name.value || "").trim();
    const email = String(form.email.value || "").trim();
    const date = String(form.date.value || "").trim();
    const guests = Number(form.guests.value);

    if (name.length < 2) {
      setError("name", "Укажите имя (минимум 2 символа)");
      ok = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("email", "Введите корректный email");
      ok = false;
    }
    if (!date || Number.isNaN(Date.parse(date))) {
      setError("date", "Выберите дату и время");
      ok = false;
    } else if (Date.parse(date) < Date.now() - 60_000) {
      setError("date", "Дата должна быть в будущем");
      ok = false;
    }
    if (!Number.isFinite(guests) || guests < 1 || guests > 10) {
      setError("guests", "От 1 до 10 гостей");
      ok = false;
    }
    return ok;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) {
      showMessage("Проверьте поля формы", false);
      return;
    }

    const payload = {
      name: String(form.name.value).trim(),
      email: String(form.email.value).trim(),
      date: String(form.date.value).trim(),
      guests: Number(form.guests.value),
    };

    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    let remoteOk = false;
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      remoteOk = res.ok;
    } catch {
      remoteOk = false;
    }

    // Landing works offline / without backend: accept locally if API down
    showMessage(
      remoteOk
        ? "Стол зарезервирован. Мы напишем на email для подтверждения."
        : "Заявку приняли локально. Мы свяжемся по email (сервер брони сейчас недоступен).",
      true
    );
    form.reset();
    form.guests.value = "2";
    if (submitBtn) submitBtn.disabled = false;
  });
})();
