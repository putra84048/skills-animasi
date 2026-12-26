(() => {
  const TM = window.TM || { gaya: [], kategori: [], versi: "", tutorial: false };
  const $ = (s, r = document) => r.querySelector(s);

  document.getElementById("ver").textContent = `TypeMotion v${TM.versi}`;

  // video tutorial
  const box = $("#vidBox");
  if (TM.tutorial) {
    const v = document.createElement("video");
    v.src = "panduan/tutorial.mp4";
    v.poster = "panduan/tutorial-sampul.png";
    v.controls = true;
    v.playsInline = true;
    v.preload = "metadata";
    box.prepend(v);
  } else {
    const d = document.createElement("div");
    d.className = "noplay";
    d.innerHTML = "<b>3 langkah pasang</b>Gulir ke bawah, ikuti nomor 1 sampai 6.";
    box.prepend(d);
  }

  // salin teks
  const toast = $("#toast");
  let tt;
  const salin = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove("show"), 1400);
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-copy]");
    if (el) salin(el.dataset.copy);
  });

  // katalog
  const grid = $("#grid");
  const filters = $("#filters");
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const render = (kat) => {
    // gaya unggulan duluan (urut angka unggulan), lalu gaya bonus urut nomor
    const urut = (g) => (g.unggulan ? g.unggulan : 1000 + Number(g.no));
    grid.innerHTML = [...TM.gaya]
      .sort((a, b) => urut(a) - urut(b))
      .filter((g) => kat === "semua" || g.kat.includes(kat))
      .map(
        (g) => `<article class="card${g.unggulan ? " unggul" : ""}">
  <div class="thumb"><img src="panduan/gaya/${g.no}.jpg" alt="${esc(g.nama)}" loading="lazy"><span class="no">${g.no}</span>${g.unggulan ? '<span class="ung">Unggulan</span>' : ""}</div>
  <div class="body">
    <h3>${esc(g.nama)}</h3>
    <p class="cocok">${esc(g.cocok)}</p>
    <span class="skill">typemotion-${g.id}</span>
    <div class="p" data-copy="${esc(g.prompt)}"><small>Salin prompt</small>${esc(g.prompt)}</div>
  </div>
</article>`,
      )
      .join("");
  };
  filters.innerHTML = TM.kategori.map((k, i) => `<button data-k="${k.id}" class="${i ? "" : "on"}">${esc(k.label)}</button>`).join("");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    filters.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    render(b.dataset.k);
  });
  render("semua");

  // ketik otomatis di mockup Claude Code
  document.querySelectorAll("[data-typer]").forEach((el) => {
    const full = el.dataset.typer;
    let i = 0;
    const tick = () => {
      i = i > full.length + 40 ? 0 : i + 1;
      el.innerHTML = `${esc(full.slice(0, Math.min(i, full.length)))}<span class="caret"></span>`;
      setTimeout(tick, i === 0 ? 600 : 45);
    };
    tick();
  });

  // langkah muncul saat digulir
  const steps = [...document.querySelectorAll(".step")];
  const reveal = () => {
    const h = window.innerHeight;
    steps.forEach((s) => {
      if (s.getBoundingClientRect().top < h * 0.92) s.classList.add("in");
    });
  };
  window.addEventListener("scroll", reveal, { passive: true });
  window.addEventListener("resize", reveal);
  reveal();
  setTimeout(() => steps.forEach((s) => s.classList.add("in")), 2500);
})();
