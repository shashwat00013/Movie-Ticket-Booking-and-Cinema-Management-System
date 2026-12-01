// ============================================================
//  admin-register.js  —  Admin Registration Logic
// ============================================================

(function () {
  const form       = document.getElementById('adminRegisterForm');
  const nameEl     = document.getElementById('adminName');
  const emailEl    = document.getElementById('adminEmail');
  const usernameEl = document.getElementById('adminUsername');
  const passwordEl = document.getElementById('adminPassword');
  const confirmEl  = document.getElementById('adminConfirm');
  const matchError = document.getElementById('matchError');

  function setFieldError(input, type) {
    const siblings = input.parentElement.querySelectorAll('.field-error');
    siblings.forEach(el => el.style.display = 'none');
    if (type) {
      const target = input.parentElement.querySelector('.error-' + type);
      if (target) target.style.display = 'block';
    }
  }

  function setCustomError(input, message) {
    let custom = input.parentElement.querySelector('.error-custom');
    if (!custom) {
      custom = document.createElement('small');
      custom.className = 'field-error error-custom';
      custom.style.color = 'var(--danger-color, #c0392b)';
      custom.style.display = 'block';
      custom.style.marginTop = '0.4rem';
      custom.style.fontSize = '0.82rem';
      input.insertAdjacentElement('afterend', custom);
    }
    custom.textContent = message;
    custom.style.display = 'block';
  }

  function clearAllErrors() {
    document.querySelectorAll('.field-error').forEach(el => el.style.display = 'none');
    if (matchError) matchError.style.display = 'none';
  }

  // Notice: async handler to properly allow await API.create(...)
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearAllErrors();

    let hasError = false;

    // Full name check
    if (!nameEl.value.trim()) {
      setFieldError(nameEl, 'empty'); hasError = true;
    } else if (!nameEl.validity.valid) {
      setFieldError(nameEl, 'invalid'); hasError = true;
    }

    // Email check
    const emailVal = emailEl.value.trim();
    if (!emailVal) {
      setFieldError(emailEl, 'empty'); hasError = true;
    } else if (!emailEl.validity.valid) {
      setFieldError(emailEl, 'invalid'); hasError = true;
    } else if (Store.getAdmins && Store.getAdmins().some(a => a.email && a.email.toLowerCase() === emailVal.toLowerCase())) {
      setCustomError(emailEl, 'This admin email is already registered.');
      hasError = true;
    }

    // Username check
    const userVal = usernameEl.value.trim();
    if (!userVal) {
      setFieldError(usernameEl, 'empty'); hasError = true;
    } else if (!usernameEl.validity.valid) {
      setFieldError(usernameEl, 'invalid'); hasError = true;
    } else if (Store.adminUsernameExists && Store.adminUsernameExists(userVal)) {
      setCustomError(usernameEl, 'This admin username is already taken.');
      hasError = true;
    }

    // Password check
    if (!passwordEl.value) {
      setFieldError(passwordEl, 'empty'); hasError = true;
    } else if (!passwordEl.validity.valid) {
      setFieldError(passwordEl, 'invalid'); hasError = true;
    }

    // Confirm password check
    if (!confirmEl.value) {
      setFieldError(confirmEl, 'empty'); hasError = true;
    } else if (passwordEl.value !== confirmEl.value) {
      if (matchError) matchError.style.display = 'block';
      hasError = true;
    }

    if (hasError) return;

    const newAdmin = {
      id:       Store.generateId ? Store.generateId('a') : 'a_' + Date.now(),
      name:     nameEl.value.trim(),
      email:    emailVal,
      username: userVal,
      password: passwordEl.value,
      createdAt: new Date().toISOString()
    };

    if (window.API) {
      try {
        await API.create('admins', newAdmin);
      } catch (err) {
        console.warn('[API] Could not sync admin to backend:', err);
      }
    }

    const admins = Store.getAdmins ? Store.getAdmins() : [];
    admins.push(newAdmin);
    if (Store.saveAdmins) {
      Store.saveAdmins(admins);
    } else {
      localStorage.setItem('ch_admins', JSON.stringify(admins));
    }

    if (typeof showToast === 'function') {
      showToast('Admin account created! Redirecting to login... ✅', 'success');
    }

    setTimeout(function () {
      window.location.href = 'admin-login.html';
    }, 1200);
  });

  // Clear errors dynamically when admin types in any input
  [nameEl, emailEl, usernameEl, passwordEl, confirmEl].forEach(function (input) {
    if (input) {
      input.addEventListener('input', function () {
        const siblings = input.parentElement.querySelectorAll('.field-error');
        siblings.forEach(el => el.style.display = 'none');
        if (matchError) matchError.style.display = 'none';
      });
    }
  });
})();
