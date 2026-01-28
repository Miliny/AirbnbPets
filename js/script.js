// AirbnbPets — script.js
(function () {
  const PRICE_PER_DAY = 60;
  const MAX_PETS = 5;

  // ✅ SEU /exec FINAL (o certo)
  const WEB_APP_URL =  "https://script.google.com/macros/s/AKfycbyo9C9qBcMe90UJvk3PbZ1PVcQ7zaLLJON5cVL_YCFu-x50NKPTmtaKAOgwMGr6Pj6y/exec";

  // ===== Elements (datas/preço/botão) =====
  const checkIn = document.getElementById("checkIn");
  const checkOut = document.getElementById("checkOut");
  const daysCountEl = document.getElementById("daysCount");
  const totalPriceEl = document.getElementById("totalPrice");
  const btnReserve = document.getElementById("btnReserve");

  // ===== Tutor =====
  const tutorNome = document.getElementById("tutorNome");
  const tutorCpf = document.getElementById("tutorCpf");
  const tutorTelefone = document.getElementById("tutorTelefone");
  const tutorEmail = document.getElementById("tutorEmail");
  const tutorEndereco = document.getElementById("tutorEndereco");

  // ===== Pagamento =====
  const paymentMethod = document.getElementById("paymentMethod");

  // ===== Pets dinâmicos =====
  const petQuantidade = document.getElementById("petQuantidade");
  const btnBuildPets = document.getElementById("btnBuildPets");
  const petsListEl = document.getElementById("petsList");

  // ===== Info rápida (se existir no HTML) =====
  const btnSavePetInfo = document.getElementById("btnSavePetInfo");
  const petTemperamento = document.getElementById("petTemperamento");
  const petCastrado = document.getElementById("petCastrado");
  const petRestricao = document.getElementById("petRestricao");
  const petFichaMedica = document.getElementById("petFichaMedica");
  const petVacina = document.getElementById("petVacina");

  // =========================================================
  // Utils
  // =========================================================
  function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function normalizeDate(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function daysBetween(startDate, endDate) {
    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);
    const diff = end - start;
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.max(0, Math.round(diff / oneDay));
  }

  function updatePrice() {
    const inVal = checkIn?.value;
    const outVal = checkOut?.value;

    if (!inVal || !outVal) {
      if (daysCountEl) daysCountEl.textContent = "0";
      if (totalPriceEl) totalPriceEl.textContent = "R$ 0";
      return { days: 0, total: 0 };
    }

    const days = daysBetween(inVal, outVal);
    const total = days * PRICE_PER_DAY;

    if (daysCountEl) daysCountEl.textContent = String(days);
    if (totalPriceEl) totalPriceEl.textContent = formatBRL(total);

    return { days, total };
  }

  // =========================================================
  // Notificação no navegador (opcional)
  // =========================================================
  async function tryBrowserNotify(title, body) {
    try {
      if (!("Notification" in window)) return;

      if (Notification.permission === "default") {
        await Notification.requestPermission();
      }
      if (Notification.permission === "granted") {
        new Notification(title, { body });
      }
    } catch (_) {}
  }

  // =========================================================
  // Máscaras (CPF / TELEFONE)
  // =========================================================
  function maskCPF(v) {
    v = (v || "").replace(/\D/g, "").slice(0, 11);
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d)/, "$1.$2");
    v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    return v;
  }

  function maskPhoneBR(v) {
    v = (v || "").replace(/\D/g, "").slice(0, 11);
    if (v.length <= 10) {
      v = v.replace(/(\d{2})(\d)/, "($1) $2");
      v = v.replace(/(\d{4})(\d)/, "$1-$2");
    } else {
      v = v.replace(/(\d{2})(\d)/, "($1) $2");
      v = v.replace(/(\d{5})(\d)/, "$1-$2");
    }
    return v;
  }

  tutorCpf?.addEventListener("input", () => {
    tutorCpf.value = maskCPF(tutorCpf.value);
  });

  tutorTelefone?.addEventListener("input", () => {
    tutorTelefone.value = maskPhoneBR(tutorTelefone.value);
  });

  function isValidCPF(cpf) {
    return (cpf || "").replace(/\D/g, "").length === 11;
  }
  function isValidPhone(p) {
    const d = (p || "").replace(/\D/g, "");
    return d.length === 10 || d.length === 11;
  }
  function isValidEmail(v) {
    const s = String(v || "").trim();
    if (!s) return true; // e-mail é opcional
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  }

  // =========================================================
  // PETS — GERAR CAMPOS PELA QUANTIDADE (MAX 5)
  // =========================================================
  let pets = [];

  function escapeHtml(str) {
    return String(str || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function newPet(i) {
    return {
      id: "pet_" + i + "_" + Date.now(),
      nome: "",
      especie: "",
      idade: "",
      castrado: "",
      restricoes: "",
      caracteristicas: "",
      fichaMedica: "",
    };
  }

  function buildPetsFromQuantity() {
    let qty = Math.max(1, Number(petQuantidade?.value || 1));
    qty = Math.min(MAX_PETS, qty);
    if (petQuantidade) petQuantidade.value = String(qty);

    pets = Array.from({ length: qty }, (_, i) => (pets[i] ? pets[i] : newPet(i)));
    renderPets();
  }

  function renderPets() {
    if (!petsListEl) return;
    petsListEl.innerHTML = "";

    pets.forEach((p, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "ap-petCard";
      wrap.innerHTML = `
        <h4 class="ap-card__heading" style="margin:0 0 10px;">Pet ${idx + 1}</h4>

        <div class="ap-field">
          <label class="ap-label">Nome do pet *</label>
          <input class="ap-input" data-k="nome" data-id="${p.id}" value="${escapeHtml(p.nome)}" />
        </div>

        <div class="ap-fieldset" style="margin-top:10px;">
          <div class="ap-field">
            <label class="ap-label">Espécie *</label>
            <select class="ap-input" data-k="especie" data-id="${p.id}">
              <option value="">Selecione</option>
              <option value="Cachorro" ${p.especie === "Cachorro" ? "selected" : ""}>Cachorro</option>
              <option value="Gato" ${p.especie === "Gato" ? "selected" : ""}>Gato</option>
              <option value="Ave" ${p.especie === "Ave" ? "selected" : ""}>Ave</option>
              <option value="Réptil" ${p.especie === "Réptil" ? "selected" : ""}>Réptil</option>
              <option value="Roedor" ${p.especie === "Roedor" ? "selected" : ""}>Roedor</option>
              <option value="Animal aquático" ${p.especie === "Animal aquático" ? "selected" : ""}>Animal aquático</option>
              <option value="Outro" ${p.especie === "Outro" ? "selected" : ""}>Outro</option>
            </select>
          </div>

          <div class="ap-field">
            <label class="ap-label">Idade (anos)</label>
            <input class="ap-input" data-k="idade" data-id="${p.id}" placeholder="Ex.: 3" value="${escapeHtml(p.idade)}" />
          </div>
        </div>

        <div class="ap-fieldset" style="margin-top:10px;">
          <div class="ap-field">
            <label class="ap-label">Castrado</label>
            <select class="ap-input" data-k="castrado" data-id="${p.id}">
              <option value="">Selecione</option>
              <option value="sim" ${p.castrado === "sim" ? "selected" : ""}>Sim</option>
              <option value="nao" ${p.castrado === "nao" ? "selected" : ""}>Não</option>
            </select>
          </div>

          <div class="ap-field">
            <label class="ap-label">Restrições</label>
            <input class="ap-input" data-k="restricoes" data-id="${p.id}" placeholder="Alergias, restrições..." value="${escapeHtml(p.restricoes)}" />
          </div>
        </div>

        <div class="ap-field" style="margin-top:10px;">
          <label class="ap-label">Características / observações</label>
          <textarea class="ap-input" rows="3" data-k="caracteristicas" data-id="${p.id}">${escapeHtml(p.caracteristicas)}</textarea>
        </div>

        <div class="ap-field" style="margin-top:10px;">
          <label class="ap-label">Ficha médica</label>
          <textarea class="ap-input" rows="3" data-k="fichaMedica" data-id="${p.id}">${escapeHtml(p.fichaMedica)}</textarea>
        </div>
      `;
      petsListEl.appendChild(wrap);
    });

    petsListEl.querySelectorAll("[data-k]").forEach((el) => {
      el.addEventListener("input", () => {
        const id = el.getAttribute("data-id");
        const k = el.getAttribute("data-k");
        const pet = pets.find((x) => x.id === id);
        if (!pet) return;
        pet[k] = el.value;
      });
    });
  }

  btnBuildPets?.addEventListener("click", buildPetsFromQuantity);
  petQuantidade?.addEventListener("change", buildPetsFromQuantity);

  // =========================================================
  // Info rápida (se existir no HTML) — opcional
  // =========================================================
  function getQuickPetInfo() {
    return {
      temperamento: petTemperamento?.value || "",
      castrado: petCastrado?.value || "",
      restricao: petRestricao?.value || "",
      fichaMedica: petFichaMedica?.value || "",
      vacina: petVacina?.value || "",
      savedAt: new Date().toISOString(),
    };
  }

  function hasAnyQuick(info) {
    if (!info) return false;
    return Boolean(
      (info.temperamento && info.temperamento.trim()) ||
      (info.castrado && info.castrado.trim()) ||
      (info.restricao && info.restricao.trim()) ||
      (info.fichaMedica && info.fichaMedica.trim()) ||
      (info.vacina && info.vacina.trim())
    );
  }

  function saveQuick(info) {
    localStorage.setItem("ap_petinfo_quick", JSON.stringify(info));
  }

  function loadQuick() {
    try {
      return JSON.parse(localStorage.getItem("ap_petinfo_quick") || "null");
    } catch {
      return null;
    }
  }

  btnSavePetInfo?.addEventListener("click", () => {
    const info = getQuickPetInfo();
    if (!hasAnyQuick(info)) {
      alert("Preencha pelo menos uma informação antes de salvar.");
      return;
    }
    saveQuick(info);
    alert("Informações salvas ✅");
  });

  // =========================================================
  // Reservas (localStorage)
  // =========================================================
  function getReservations() {
    try {
      return JSON.parse(localStorage.getItem("ap_reservas") || "[]");
    } catch {
      return [];
    }
  }

  function setReservations(list) {
    localStorage.setItem("ap_reservas", JSON.stringify(list));
  }

  // =========================================================
  // Envio para Apps Script
  // =========================================================
  async function sendToWebApp(reserva) {
    const payload = {
      checkIn: reserva.checkIn,
      checkOut: reserva.checkOut,
      days: reserva.days,
      total: reserva.total,
      tutor: reserva.tutor,
      paymentMethod: reserva.paymentMethod,
      petsCount: reserva.petsCount,
      pets: reserva.pets,
      quickPetInfo: reserva.quickPetInfo,
    };

    const resp = await fetch(WEB_APP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });

    const data = await resp.json();
    return data;
  }

  // =========================================================
  // Calendário Visual (SEM DATAS OCUPADAS)
  // =========================================================
  const calPrev = document.getElementById("calPrev");
  const calNext = document.getElementById("calNext");
  const calTitle = document.getElementById("calTitle");
  const calGrid = document.getElementById("calGrid");

  function pad2(n) {
    return String(n).padStart(2, "0");
  }
  function toISODate(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
  }

  let viewDate = new Date();
  viewDate.setDate(1);

  function monthLabel(d) {
    const months = [
      "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
      "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro",
    ];
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function renderCalendar() {
    if (!calGrid || !calTitle) return;

    calTitle.textContent = monthLabel(viewDate);
    calGrid.innerHTML = "";

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const first = new Date(year, month, 1);
    const startDay = first.getDay();
    const last = new Date(year, month + 1, 0);
    const daysInMonth = last.getDate();

    for (let i = 0; i < startDay; i++) {
      const cell = document.createElement("div");
      cell.className = "ap-day ap-day--muted";
      cell.textContent = "";
      calGrid.appendChild(cell);
    }

    const inVal = checkIn?.value;
    const outVal = checkOut?.value;

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      const iso = toISODate(d);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ap-day";
      btn.textContent = String(day);

      if (inVal && iso === inVal) btn.classList.add("ap-day--in");
      if (outVal && iso === outVal) btn.classList.add("ap-day--out");

      if (inVal && outVal) {
        const s = new Date(inVal);
        const e = new Date(outVal);
        const x = new Date(iso);
        s.setHours(0, 0, 0, 0);
        e.setHours(0, 0, 0, 0);
        x.setHours(0, 0, 0, 0);
        if (x >= s && x < e) btn.classList.add("ap-day--sel");
      }

      btn.addEventListener("click", () => {
        if (!checkIn || !checkOut) return;

        if (!checkIn.value || (checkIn.value && checkOut.value)) {
          checkIn.value = iso;
          checkOut.value = "";
        } else {
          if (iso <= checkIn.value) {
            checkIn.value = iso;
            checkOut.value = "";
          } else {
            checkOut.value = iso;
          }
        }

        updatePrice();
        renderCalendar();
      });

      calGrid.appendChild(btn);
    }
  }

  calPrev?.addEventListener("click", () => {
    viewDate.setMonth(viewDate.getMonth() - 1);
    renderCalendar();
  });

  calNext?.addEventListener("click", () => {
    viewDate.setMonth(viewDate.getMonth() + 1);
    renderCalendar();
  });

  checkIn?.addEventListener("change", () => {
    updatePrice();
    renderCalendar();
  });

  checkOut?.addEventListener("change", () => {
    updatePrice();
    renderCalendar();
  });

  // =========================================================
  // Limpar form após sucesso
  // =========================================================
  function resetFormUI() {
    if (checkIn) checkIn.value = "";
    if (checkOut) checkOut.value = "";

    if (tutorNome) tutorNome.value = "";
    if (tutorCpf) tutorCpf.value = "";
    if (tutorTelefone) tutorTelefone.value = "";
    if (tutorEmail) tutorEmail.value = "";
    if (tutorEndereco) tutorEndereco.value = "";

    if (paymentMethod) paymentMethod.value = "pix";

    if (petQuantidade) petQuantidade.value = "1";
    pets = [];
    buildPetsFromQuantity();

    if (petTemperamento) petTemperamento.value = "";
    if (petCastrado) petCastrado.value = "";
    if (petRestricao) petRestricao.value = "";
    if (petFichaMedica) petFichaMedica.value = "";
    if (petVacina) petVacina.value = "";

    updatePrice();
    renderCalendar();
  }

  function getPetsCount() {
    return Math.min(MAX_PETS, Math.max(1, Number(petQuantidade?.value || pets.length || 1)));
  }

  // =========================================================
  // Confirmar solicitação
  // =========================================================
  btnReserve?.addEventListener("click", async () => {
    const inVal = checkIn?.value;
    const outVal = checkOut?.value;

    if (!inVal || !outVal) {
      alert("Selecione check-in e check-out para calcular.");
      return;
    }

    if (!tutorNome?.value?.trim()) {
      alert("Informe o nome completo do responsável.");
      return;
    }
    if (tutorCpf && !isValidCPF(tutorCpf.value)) {
      alert("CPF inválido.");
      return;
    }
    if (tutorTelefone && !isValidPhone(tutorTelefone.value)) {
      alert("Telefone inválido (com DDD).");
      return;
    }
    if (tutorEmail && !isValidEmail(tutorEmail.value)) {
      alert("E-mail inválido.");
      return;
    }

    const { days, total } = updatePrice();
    if (days <= 0) {
      alert("A data de check-out precisa ser depois do check-in.");
      return;
    }

    buildPetsFromQuantity();

    const missing = pets.some((p) => !p.nome.trim() || !p.especie.trim());
    if (missing) {
      alert("Preencha pelo menos o Nome e a Espécie de todos os pets.");
      return;
    }

    const ok = confirm("Confirmar solicitação de hospedagem?");
    if (!ok) return;

    const quickFromForm = getQuickPetInfo();
    const quickSaved = loadQuick();
    const quickToUse = hasAnyQuick(quickFromForm)
      ? quickFromForm
      : quickSaved && hasAnyQuick(quickSaved)
      ? quickSaved
      : null;

    const reserva = {
      id: "r_" + Date.now(),
      checkIn: inVal,
      checkOut: outVal,
      days,
      pricePerDay: PRICE_PER_DAY,
      total,
      createdAt: new Date().toISOString(),
      status: "solicitado",

      tutor: {
        nome: tutorNome?.value?.trim() || "",
        cpf: tutorCpf?.value || "",
        telefone: tutorTelefone?.value || "",
        email: tutorEmail?.value?.trim() || "",
        endereco: tutorEndereco?.value?.trim() || "",
      },

      paymentMethod: paymentMethod?.value || "pix",

      petsCount: getPetsCount(),
      pets: pets.map((p) => ({ ...p })),

      quickPetInfo: quickToUse,
    };

    const list = getReservations();
    list.unshift(reserva);
    setReservations(list);

    let sentOk = false;
    try {
      btnReserve.disabled = true;
      btnReserve.textContent = "Enviando...";

      const result = await sendToWebApp(reserva);

      if (result?.ok) {
        sentOk = true;

        alert(
          "🐶 Solicitação confirmada!\n\n" +
            "Que seu pet tenha uma ótima hospedagem. " +
            "Entraremos em contato via WhatsApp ou e-mail para confirmar."
        );

        resetFormUI();
      } else {
        alert(
          "Solicitação salva no navegador, mas falhou o envio automático:\n" +
            (result?.error || "Erro desconhecido")
        );
      }
    } catch (e) {
      alert(
        "Solicitação salva no navegador, mas falhou o envio automático.\n" +
          "Verifique sua internet ou a configuração do Web App."
      );
    } finally {
      btnReserve.disabled = false;
      btnReserve.textContent = "Confirmar solicitação";
    }

    await tryBrowserNotify(
      sentOk ? "AirbnbPets — Solicitação enviada" : "AirbnbPets — Solicitação salva",
      `De ${inVal} até ${outVal} • ${days} dia(s) • ${formatBRL(total)}`
    );
  });

  // Inicializa
  buildPetsFromQuantity();
  renderCalendar();
  updatePrice();
})();
