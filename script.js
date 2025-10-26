const $q = (s) => document.querySelector(s);
const $$q = (s) => document.querySelectorAll(s);

const showSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    const top = el.getBoundingClientRect().top + window.pageYOffset - 10;
    window.scrollTo({ top, behavior: 'smooth' });
};
$$q('[data-open]').forEach(btn => btn.addEventListener('click', () => showSection(btn.dataset.open)));

const ADMIN_PWD = "crew2025!";

const adminOpenBtn = $q('[data-open-admin]');
const adminModal = $q('#adminModal');
const adminForm = $q('#adminForm');
const adminError = $q('#adminError');
const adminCloseBtns = $$q('[data-close-admin]');

const showAdminUI = () => $$q('.admin-only').forEach(el => el.classList.remove('hidden'));
const openAdmin = () => { adminModal.classList.remove('hidden'); adminModal.setAttribute('aria-hidden', 'false'); adminForm.pwd.focus(); };
const closeAdmin = () => { adminModal.classList.add('hidden'); adminModal.setAttribute('aria-hidden', 'true'); adminError.textContent = ""; };

adminOpenBtn?.addEventListener('click', openAdmin);
adminCloseBtns.forEach(b => b.addEventListener('click', closeAdmin));
$q('#adminModal .modal__overlay').addEventListener('click', closeAdmin);
window.addEventListener('keydown', e => { if (e.key === 'Escape') closeAdmin(); });

adminForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (adminForm.pwd.value.trim() !== ADMIN_PWD) {
        adminError.textContent = "Невірний пароль";
        window.showToast?.("Невірний пароль", true);
        return;
    }
    sessionStorage.setItem('isAdmin', '1');
    showAdminUI();
    closeAdmin();
    window.showToast?.("Вхід успішний ✅");
});
if (sessionStorage.getItem('isAdmin') === '1') showAdminUI();

const crewModal = $q('#crewModal');
const modalOverlay = crewModal.querySelector('.modal__overlay');
const form = $q('#crewForm');
const successMsg = $q('#formSuccess');
const crewOutput = $q('#crewOutput');

const btnCreate = $q('#btnCreate');
const btnUpdate = $q('#btnUpdate');
const btnDelete = $q('#btnDelete');
const selExisting = $q('#existingCrew');

const openCrew = () => { crewModal.classList.remove('hidden'); crewModal.setAttribute('aria-hidden', 'false'); form.fullName.focus(); };
const closeCrew = () => { crewModal.classList.add('hidden'); crewModal.setAttribute('aria-hidden', 'true'); successMsg.classList.add('hidden'); clearSelection(); };

$$q('[data-open-modal]').forEach(b => b.addEventListener('click', openCrew));
$$q('[data-close-modal]').forEach(b => b.addEventListener('click', closeCrew));
modalOverlay.addEventListener('click', closeCrew);
window.addEventListener('keydown', e => { if (e.key === 'Escape') closeCrew(); });

const setError = (input, msg) => {
    input.classList.add('error');
    const s = input.parentElement.querySelector('.error-msg');
    if (s) s.textContent = msg;
};
const clearError = (input) => {
    input.classList.remove('error');
    const s = input.parentElement.querySelector('.error-msg');
    if (s) s.textContent = "";
};

const onlyLetters = v => /^[А-Яа-яІіЇїЄєҐґA-Za-z\s'-]+$/.test(v);
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isUaPhone = v => /^\+380\d{9}$/.test(v);
const isFutureOrToday = iso => { if (!iso) return false; const d = new Date(iso), t = new Date(); t.setHours(0, 0, 0, 0); return d >= t; };
const isCertId = v => /^STCW-?\d{3,5}$/.test(v);

const validate = () => {
    const f = form; let ok = true;
    if (!f.fullName.value.trim()) { setError(f.fullName, 'Поле не може бути порожнім'); ok = false; }
    else if (!onlyLetters(f.fullName.value)) { setError(f.fullName, 'Використовуйте лише літери'); ok = false; }
    else clearError(f.fullName);

    if (!f.position.value) { setError(f.position, 'Оберіть посаду'); ok = false; } else clearError(f.position);
    if (!isEmail(f.email.value.trim())) { setError(f.email, 'Некоректний email'); ok = false; } else clearError(f.email);
    if (!isUaPhone(f.phone.value.trim())) { setError(f.phone, 'Формат: +380XXXXXXXXX'); ok = false; } else clearError(f.phone);
    if (!isFutureOrToday(f.startDate.value)) { setError(f.startDate, 'Дата сьогодні або пізніше'); ok = false; } else clearError(f.startDate);

    const dur = Number(f.duration.value);
    if (!Number.isFinite(dur) || dur < 1 || dur > 12) { setError(f.duration, 'Вкажіть 1–12 міс.'); ok = false; } else clearError(f.duration);

    if (!isCertId(f.certId.value.trim())) { setError(f.certId, 'Формат: STCW-XXXX'); ok = false; } else clearError(f.certId);
    if (!isFutureOrToday(f.certValidTo.value)) { setError(f.certValidTo, 'Дата у майбутньому'); ok = false; } else clearError(f.certValidTo);

    return ok;
};

let crewData = [];
let editIndex = -1;

const asText = (m) =>
    `${m.fullName} | ${m.position} | ${m.startDate} -> ${m.duration} міс. | STCW: ${m.certId} (${m.certValidTo}) | ${m.email} | ${m.phone}`;

const renderCrewList = () => {
    crewOutput.innerHTML = "";
    crewData.forEach((m) => {
        const li = document.createElement('li');
        li.textContent = asText(m);
        crewOutput.appendChild(li);
    });
    selExisting.innerHTML = '<option value="">— Оберіть моряка —</option>';
    crewData.forEach((m, i) => {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = `${m.fullName} — ${m.position}`;
        selExisting.appendChild(opt);
    });
};

const fillForm = (m) => {
    form.fullName.value = m.fullName;
    form.position.value = m.position;
    form.email.value = m.email;
    form.phone.value = m.phone;
    form.startDate.value = m.startDate;
    form.duration.value = m.duration;
    form.certId.value = m.certId;
    form.certValidTo.value = m.certValidTo;
};

const getFromForm = () => ({
    fullName: form.fullName.value.trim(),
    position: form.position.value,
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    startDate: form.startDate.value,
    duration: Number(form.duration.value),
    certId: form.certId.value.trim(),
    certValidTo: form.certValidTo.value
});

const clearForm = () => {
    form.reset();
    $$q('.error').forEach(el => el.classList.remove('error'));
    $$q('.error-msg').forEach(s => s.textContent = "");
};

const clearSelection = () => {
    editIndex = -1;
    selExisting.value = "";
    btnUpdate.disabled = true;
    btnDelete.disabled = true;
};

selExisting.addEventListener('change', () => {
    const val = selExisting.value;
    if (val === "") { clearSelection(); clearForm(); return; }
    editIndex = Number(val);
    const m = crewData[editIndex];
    fillForm(m);
    btnUpdate.disabled = false;
    btnDelete.disabled = false;
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
        window.showToast?.("Будь ласка, виправте помилки у формі", true);
        return;
    }
    const m = getFromForm();
    crewData.push(m);
    renderCrewList();
    successMsg.textContent = "Моряка додано ✅";
    successMsg.classList.remove('hidden');
    window.showToast?.("Моряка успішно додано ✅");
    clearForm();
    clearSelection();
    setTimeout(() => { successMsg.classList.add('hidden'); }, 1200);
});

btnUpdate.addEventListener('click', () => {
    if (editIndex < 0) return;
    if (!validate()) {
        window.showToast?.("Перевірте заповнення форми", true);
        return;
    }
    crewData[editIndex] = getFromForm();
    renderCrewList();
    successMsg.textContent = "Запис оновлено ✅";
    successMsg.classList.remove('hidden');
    window.showToast?.("Запис оновлено ✅");
    setTimeout(() => { successMsg.classList.add('hidden'); }, 1200);
});

btnDelete.addEventListener('click', () => {
    if (editIndex < 0) return;
    const name = crewData[editIndex]?.fullName || "обраний моряк";
    const ok = confirm(`Видалити запис: ${name}?`);
    if (!ok) return;
    crewData.splice(editIndex, 1);
    renderCrewList();
    successMsg.textContent = "Запис видалено 🗑️";
    successMsg.classList.remove('hidden');
    window.showToast?.("Запис видалено 🗑️");
    clearForm();
    clearSelection();
    setTimeout(() => { successMsg.classList.add('hidden'); }, 1200);
});

const crewOpenBtns = $$q('[data-open-modal]');
crewOpenBtns.forEach(b => b.addEventListener('click', () => {
    renderCrewList();
}));