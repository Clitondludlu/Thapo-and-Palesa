// ---------- RSVP (only on rsvp.html) ----------
// Step 1: guest enters their name. Step 2: details, then it is emailed by FormSubmit (formsubmit.co).
// Change the address to send RSVPs elsewhere. The first ever submission triggers an
// activation email to this address: click the link in it once.
const RSVP_EMAIL = 'thaposekoaila@gmail.com';

const form = document.getElementById('rsvp-form');
if (form) {
  const step1 = form.querySelector('.step1');
  const step2 = form.querySelector('.step2');
  const errorEl = document.getElementById('form-error');
  const okEl = document.getElementById('form-ok');
  const nameInput = form.elements.name;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) { errorEl.textContent = 'Please enter your first and last name.'; errorEl.hidden = false; return; }
    errorEl.hidden = true;

    if (!step1.hidden) {                       // Step 1 -> Step 2
      document.getElementById('greet-name').textContent = name.split(' ')[0];
      step1.hidden = true; step2.hidden = false;
      form.elements.guests.focus();
      return;
    }

    const data = new FormData(form);
    const days = data.getAll('day');
    if (!days.length) { errorEl.textContent = 'Please choose at least one option.'; errorEl.hidden = false; return; }
    const others = (data.get('others') || '').trim();
    const button = step2.querySelector('button[type=submit]');
    button.disabled = true; button.textContent = 'Sending\u2026';

    try {
      const res = await fetch('https://formsubmit.co/ajax/' + RSVP_EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          Name: name, Guests: data.get('guests'), 'With me': others || '-', Attending: days.join(', '),
          _subject: 'RSVP \u2013 ' + name, _template: 'table', _honey: data.get('_honey') || ''
        })
      });
      const result = await res.json();
      if (!res.ok || result.success === 'false' || result.success === false) throw new Error('Failed');
      step2.hidden = true; okEl.hidden = false;
    } catch (err) {
      // Fallback: open the guest's email app instead
      const body = ['Hi Thapo & Palesa,', '', 'Name: ' + name, 'Guests: ' + data.get('guests'),
        others ? 'With me: ' + others : null, 'Attending: ' + days.join(', ')].filter(Boolean).join('\n');
      errorEl.textContent = 'We couldn\u2019t send that automatically, so we\u2019re opening your email app instead.';
      errorEl.hidden = false;
      window.location.href = 'mailto:' + RSVP_EMAIL + '?subject=' + encodeURIComponent('RSVP \u2013 ' + name) + '&body=' + encodeURIComponent(body);
      button.disabled = false; button.textContent = 'Send RSVP';
    }
  });
}
