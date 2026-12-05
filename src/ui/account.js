import { withBase } from '../lib/base.js';
import { auth, parseMobile, isEmail } from '../lib/auth.js';
import { api, DEMO } from '../lib/api.js';
import { el, toast, createDialog, field } from './dom.js';

let afterLogin = null;
let loginDialog;
let buildsDialog;

// Runs a form's async work: one submission at a time, errors shown in the form.
function onSubmit(form, error, work) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.busy) return;
    error.textContent = '';
    form.dataset.busy = 'true';
    try { await work(); } catch (problem) { error.textContent = problem.message; }
    delete form.dataset.busy;
  });
}

function createLoginDialog() {
  const done = (message) => {
    const then = afterLogin;
    afterLogin = null;
    loginDialog.close();
    if (then) then(); else toast(message);
  };
  const errorLine = () => el('p', { class: 'field-error', role: 'alert' });

  /* log in */
  const inUser = field('Username', { name: 'username', autocomplete: 'username' });
  const inPass = field('Password', { name: 'password', type: 'password', autocomplete: 'current-password' });
  const inError = errorLine();
  const logIn = el('form', { novalidate: true, 'data-form': 'login' },
    inUser.row, inPass.row, inError,
    el('button', { class: 'btn btn--solid', type: 'submit' }, 'Log in'),
    el('button', { class: 'link', type: 'button', onclick: () => show(reset) }, 'Forgot password?'));
  onSubmit(logIn, inError, async () => {
    if (!inUser.input.value.trim() || !inPass.input.value) throw new Error('Enter your username and password.');
    await auth.logIn({ username: inUser.input.value.trim(), password: inPass.input.value });
    done('Signed in.');
  });

  /* sign up */
  const user = field('Username', { name: 'username', autocomplete: 'username' });
  const full = field('Full name', { name: 'fullName', autocomplete: 'name' });
  const mobile = field('Mobile number', { name: 'mobile', type: 'tel', autocomplete: 'tel' });
  const email = field('Email address', { name: 'email', type: 'email', autocomplete: 'email' });
  const pass = field('Password (8 characters or more)', { name: 'password', type: 'password', autocomplete: 'new-password' });
  const consent = el('input', { type: 'checkbox', name: 'consent' });
  const trap = el('input', { class: 'trap', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
  const upError = errorLine();
  const signUp = el('form', { novalidate: true, 'data-form': 'signup' },
    user.row, full.row, mobile.row, email.row, pass.row, trap,
    el('label', { class: 'check' }, consent, el('span', {},
      'I agree that Quanta may store these details to save my builds and contact me about quotes. ',
      el('a', { href: withBase('/privacy/'), target: '_blank' }, 'Privacy policy'))),
    upError,
    el('button', { class: 'btn btn--solid', type: 'submit' }, 'Create account'));
  onSubmit(signUp, upError, async () => {
    const details = {
      username: user.input.value.trim(), fullName: full.input.value.trim(),
      mobile: parseMobile(mobile.input.value), email: email.input.value.trim().toLowerCase(),
      password: pass.input.value, consent: consent.checked, website: trap.value,
    };
    if (!/^[a-z0-9._-]{3,30}$/i.test(details.username)) throw new Error('Username: 3–30 letters, numbers, dots, dashes or underscores.');
    if (details.fullName.length < 2) throw new Error('Enter your full name.');
    if (!details.mobile) throw new Error('Enter a valid 10-digit mobile number.');
    if (!isEmail(details.email)) throw new Error('Enter a valid email address.');
    if (details.password.length < 8) throw new Error('Choose a password of at least 8 characters.');
    if (!details.consent) throw new Error('Please tick the consent box to create an account.');
    await auth.signUp(details);
    done('Account created.');
  });

  /* reset by emailed code */
  const who = field('Username', { name: 'username', autocomplete: 'username' });
  const code = field('Code from the email', { name: 'code', inputmode: 'numeric', autocomplete: 'one-time-code' });
  const fresh = field('New password', { name: 'password', type: 'password', autocomplete: 'new-password' });
  const resetError = errorLine();
  const resetButton = el('button', { class: 'btn btn--solid', type: 'submit' }, 'Email me a code');
  const reset = el('form', { novalidate: true, 'data-form': 'reset' },
    who.row, code.row, fresh.row, resetError, resetButton,
    el('button', { class: 'link', type: 'button', onclick: () => show(logIn) }, 'Back to log in'));
  onSubmit(reset, resetError, async () => {
    const username = who.input.value.trim();
    if (!username) throw new Error('Enter your username.');
    if (code.row.hidden) {
      await api.requestReset({ username });
      code.row.hidden = fresh.row.hidden = false;
      resetButton.textContent = 'Set new password';
      code.input.focus();
      return;
    }
    if (fresh.input.value.length < 8) throw new Error('Choose a password of at least 8 characters.');
    await api.resetPassword({ username, code: code.input.value.trim(), password: fresh.input.value });
    show(logIn);
    toast('Password changed. Please log in.');
  });

  const tabs = [['Log in', logIn], ['Sign up', signUp]].map(([label, form]) =>
    el('button', { class: 'seg', type: 'button', onclick: () => show(form) }, label));
  function show(form) {
    for (const f of [logIn, signUp, reset]) f.hidden = f !== form;
    tabs[0].setAttribute('aria-pressed', String(form !== signUp));
    tabs[1].setAttribute('aria-pressed', String(form === signUp));
  }

  const node = createDialog('Your Quanta account',
    DEMO && el('p', { class: 'notice' }, 'Demo mode: nothing is sent anywhere, and passwords are not checked or stored. Please do not type a real password.'),
    el('div', { class: 'segmented' }, ...tabs),
    logIn, signUp, reset,
    DEMO && el('button', { class: 'btn btn--wide', type: 'button', onclick: async () => { await auth.guest(); done('Signed in (demo).'); } }, 'Continue with demo'));

  const clear = () => {
    for (const f of [logIn, signUp, reset]) f.reset();
    for (const line of [inError, upError, resetError]) line.textContent = '';
    code.row.hidden = fresh.row.hidden = true;
    resetButton.textContent = 'Email me a code';
    show(logIn);
  };
  node.addEventListener('close', () => { afterLogin = null; clear(); });
  clear();
  return node;
}

export function openLogin(then = null) {
  loginDialog ??= createLoginDialog();
  loginDialog.showModal();
  afterLogin = then;
}

async function openMyBuilds() {
  buildsDialog?.remove();
  const user = auth.user();
  const body = el('div', {}, el('p', { class: 'muted' }, 'Loading…'));
  buildsDialog = createDialog('My builds',
    el('p', { class: 'muted' }, user.fullName || user.username),
    body,
    el('button', { class: 'btn', type: 'button', onclick: () => { buildsDialog.close(); auth.signOut(); } }, 'Not you? Sign out'));
  buildsDialog.showModal();
  const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
  try {
    const builds = (await auth.savedBuilds()).filter((b) => /^\/(?!\/)/.test(b.link));
    body.replaceChildren(builds.length
      ? el('ul', { class: 'saved' }, ...builds.map((b) => el('li', {},
          el('span', {}, el('a', { href: withBase(b.link) }, b.name), b.quoteId && el('span', { class: 'fine' }, ` Quote #${b.quoteId}`)),
          el('span', { class: 'muted' }, date.format(new Date(b.savedAt))))))
      : el('p', {}, 'No saved builds yet.'));
  } catch (error) {
    body.replaceChildren(el('p', { class: 'field-error' }, error.message));
  }
}

export async function persistBuild(record) {
  try {
    await auth.saveBuild(record);
    toast(`${record.name} saved to My builds.`);
    return true;
  } catch (error) {
    toast(error.message);
    return false;
  }
}

// Page 1: save one of the showcase builds.
export function saveBuild(build) {
  const save = () => persistBuild({ key: build.id, name: build.name, link: `/?build=${encodeURIComponent(build.id)}` });
  if (auth.user()) save(); else openLogin(save);
}

export function initAccount() {
  const header = document.querySelector('.header');
  const shade = () => header?.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', shade, { passive: true });
  shade();
  const slot = document.querySelector('[data-account]');
  if (!slot) return;
  auth.onChange(() => {
    const user = auth.user();
    slot.replaceChildren(user
      ? el('button', { class: 'btn btn--chip', type: 'button', onclick: openMyBuilds },
          el('span', { class: 'avatar', 'aria-hidden': 'true' }, user.username[0].toUpperCase()), 'My builds')
      : el('button', { class: 'btn', type: 'button', onclick: () => openLogin() }, 'Login'));
  });
}
