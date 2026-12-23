(() => {
  const CONTAINER = 67.5;
  const $ = (id) => document.getElementById(id);
  // کلیدهای ذخیره‌سازی نسخه قبلی حفظ شده‌اند
  const keys = {
    length: "length", width: "width", height: "height", quantity: "quantity",
    "volume-shipping-cost": "shippingCost", "container-price": "containerPrice",
    weight: "weight", "weight-quantity": "weightQuantity", "weight-shipping-cost": "weightShippingCost",
  };
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  // ارقام فارسی و عربی را هم قبول می‌کند
  const latin = (s) => s
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776)
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632)
    .replace(/[٫/]/g, ".")
    .replace(/[,٬\s]/g, "");
  const num = (id) => Number(latin($(id).value)) || 0;
  const fmt = (n, d = 0) => n.toLocaleString("fa-IR", { maximumFractionDigits: d });
  const toman = (n) => (n > 0 ? fmt(n) + " تومان" : "—");
  const mode = () => document.body.dataset.mode;

  function put(id, text) {
    const el = $(id);
    if (el.textContent === text) return;
    el.textContent = text;
    if (id === "total") {
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    }
  }

  function calc() {
    let total = 0, hint = "";
    if (mode() === "volume") {
      const unit = (num("length") * num("width") * num("height")) / 1e6;
      const cbm = unit * num("quantity");
      const units = unit > 0 ? Math.floor(CONTAINER / unit + 1e-9) : 0;
      total = cbm * num("volume-shipping-cost");
      put("cbm", cbm > 0 ? fmt(cbm, 3) + " متر مکعب" : "—");
      put("units", unit > 0 ? fmt(units) + " واحد" : "—");
      put("per-unit", units > 0 ? toman(num("container-price") / units) : "—");
      if (!unit) hint = "طول، عرض و ارتفاع را وارد کنید.";
      else if (!units) hint = "این کارتن از ظرفیت کانتینر بزرگ‌تر است.";
      else if (!total) hint = "برای کرایه کل، کرایه هر CBM را وارد کنید.";
    } else {
      const w = num("weight") * num("weight-quantity");
      total = w * num("weight-shipping-cost");
      put("total-weight", w > 0 ? fmt(w, 2) + " کیلوگرم" : "—");
      if (!w) hint = "وزن و تعداد را وارد کنید.";
      else if (!total) hint = "برای کرایه کل، کرایه هر کیلو را وارد کنید.";
    }
    put("total", toman(total));
    put("hint", hint);
  }

  function setMode(m) {
    document.body.dataset.mode = m;
    document.querySelectorAll("[data-panel]").forEach((el) => (el.hidden = el.dataset.panel !== m));
    document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === m));
    calc();
  }

  function update(input) {
    if ("money" in input.dataset) {
      const digits = latin(input.value).split(".")[0].replace(/\D/g, "");
      input.value = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
    store.set(keys[input.id], input.value);
    calc();
  }

  Object.entries(keys).forEach(([id, key]) => {
    const input = $(id);
    const saved = store.get(key);
    if (saved !== null) input.value = saved;
    input.addEventListener("input", () => update(input));
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab) setMode(b.dataset.tab);
    if (b.dataset.step) {
      const input = $(b.dataset.for);
      input.value = String(Math.max(1, num(input.id) + Number(b.dataset.step)));
      update(input);
    }
    if (b.classList.contains("btn") && e.clientX) {
      const r = b.getBoundingClientRect();
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.left = e.clientX - r.left + "px";
      s.style.top = e.clientY - r.top + "px";
      b.append(s);
      s.addEventListener("animationend", () => s.remove());
      setTimeout(() => s.remove(), 600);
    }
  });

  $("clear").addEventListener("click", () => {
    document.querySelectorAll(`[data-panel="${mode()}"] input`).forEach((input) => {
      input.value = input.id.endsWith("quantity") ? "1" : "";
      store.set(keys[input.id], input.value);
    });
    calc();
  });

  $("copy").addEventListener("click", async () => {
    const rows = [...document.querySelectorAll(`dl[data-panel="${mode()}"] div`)]
      .map((d) => `${d.children[0].textContent}: ${d.children[1].textContent}`);
    let msg = "کپی شد ✓";
    try {
      await navigator.clipboard.writeText([`کرایه کل: ${$("total").textContent}`, ...rows].join("\n"));
    } catch {
      msg = "کپی نشد";
    }
    $("copy").textContent = msg;
    setTimeout(() => ($("copy").textContent = "کپی نتیجه"), 1500);
  });

  const fromHash = () => setMode(location.hash === "#weight-section" ? "weight" : "volume");
  addEventListener("hashchange", fromHash);
  fromHash();
})();
