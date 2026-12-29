(() => {
  'use strict';
  const tools = document.getElementById('logo-tools');
  const send = document.getElementById('logo-send');
  const form = document.getElementById('config');
  const request = document.getElementById('request');
  const message = document.getElementById('message');
  let selected = null, previewURL = '', revision = 0, pending = false;
  let draftURL = '', draftReader = null;
  window.phinixLogoLine = () => selected ? 'Mein Firmenlogo liegt als Bilddatei vor.' : '';
  if (!tools || !send || !form || !message || !request) return;

  tools.innerHTML = [
    '<div class="logo-row">',
      '<button id="logo-pick" type="button" aria-describedby="logo-help">',
        '<span class="logo-box" aria-hidden="true"><img id="logo-preview" alt="" hidden></span>',
        '<span class="logo-info"><strong id="logo-action">Firmenlogo auswählen</strong> <small>optional</small>',
        '<span id="logo-help">PNG, JPG oder WebP · max. 5 MB</span></span>',
      '</button>',
      '<input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp" aria-label="Firmenlogo auswählen" hidden>',
      '<button id="logo-remove" type="button" aria-label="Firmenlogo entfernen" title="Logo entfernen" hidden>×</button>',
    '</div>',
    '<p id="logo-state" role="status" aria-atomic="true"></p>'
  ].join('');
  send.hidden = true;
  send.innerHTML = [
    '<strong>Dein Firmenlogo</strong>',
    '<button type="button" class="btn dark full" id="logo-share" hidden>Anfrage mit Logo teilen</button>',
    '<div id="logo-draft" hidden>',
      '<a id="logo-eml" download="PHINIX-NFC-Anfrage.eml" aria-describedby="logo-draft-help">E-Mail-Entwurf mit Logo speichern (.eml)</a>',
      '<p id="logo-draft-help">Für kompatible Mail-Programme. Öffne die Datei und sende die Anfrage selbst ab.</p>',
    '</div>',
    '<p id="logo-share-state" role="status" aria-atomic="true"></p>',
    '<p>Bei „WhatsApp öffnen“ und „E-Mail öffnen“ bitte dein Logo selbst anhängen.</p>'
  ].join('');
  const pick = tools.querySelector('#logo-pick');
  const fileInput = tools.querySelector('#logo-file');
  const remove = tools.querySelector('#logo-remove');
  const preview = tools.querySelector('#logo-preview');
  const action = tools.querySelector('#logo-action');
  const help = tools.querySelector('#logo-help');
  const helpDefault = help.textContent;
  const state = tools.querySelector('#logo-state');
  const share = send.querySelector('#logo-share');
  const shareState = send.querySelector('#logo-share-state');
  const draft = send.querySelector('#logo-draft');
  const download = send.querySelector('#logo-eml');

  function clearDraft() {
    draft.hidden = true;
    download.removeAttribute('href');
    if (draftReader) draftReader.abort();
    draftReader = null;
    if (draftURL) URL.revokeObjectURL(draftURL);
    draftURL = '';
  }

  // RFC 2047 encoded words must stay within 75 characters without splitting UTF-8 characters.
  function encodedSubject(subject) {
    const encoder = new TextEncoder();
    const words = [];
    let bytes = [];
    const flush = () => {
      words.push('=?UTF-8?B?' + btoa(String.fromCharCode(...bytes)) + '?=');
      bytes = [];
    };
    for (const char of subject.replace(/[\x00-\x1f\x7f]+/g, ' ')) {
      const next = encoder.encode(char);
      if (bytes.length + next.length > 42) flush();
      bytes.push(...next);
    }
    if (bytes.length) flush();
    return words.join('\r\n ');
  }

  function makeDraft(file, attachment) {
    const link = document.getElementById('email')?.getAttribute('href');
    const mailto = link && /^mailto:/i.test(link) ? new URL(link) : null;
    const catalog = JSON.parse(document.getElementById('catalog')?.textContent || '{}');
    const to = catalog.mail || decodeURIComponent(mailto?.pathname || '');
    const subject = mailto?.searchParams.get('subject') || 'Unverbindliche NFC-Anfrage';
    const body = message.textContent || mailto?.searchParams.get('body');
    if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(to) || !body) throw new Error();
    const fold = base64 => base64.match(/.{1,76}/g).join('\r\n');
    const text = new TextEncoder().encode(body.replace(/\r\n?|\n/g, '\r\n'));
    // Neither base64 payload can contain a delimiter with '-' or '_'.
    const boundary = '----=_PHINIX_NFC_Anfrage';
    const mime = [
      'X-Unsent: 1',
      'To: ' + to,
      'Subject: ' + encodedSubject(subject),
      'Date: ' + new Date().toUTCString().replace('GMT', '+0000'),
      'MIME-Version: 1.0',
      'Content-Type: multipart/mixed; boundary="' + boundary + '"', '',
      '--' + boundary,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64', '',
      fold(btoa(String.fromCharCode(...text))),
      '--' + boundary,
      'Content-Type: ' + file.type + '; name="' + file.name + '"',
      'Content-Disposition: attachment; filename="' + file.name + '"',
      'Content-Transfer-Encoding: base64', '',
      fold(attachment),
      '--' + boundary + '--', ''
    ].join('\r\n');
    return new Blob([mime], {type:'message/rfc822'});
  }

  // Prepare a local download after app.js has populated the current message and mailto link.
  function prepareDraft() {
    clearDraft();
    if (!selected || pending) return;
    const file = selected;
    const reader = draftReader = new FileReader();
    const failed = () => {
      if (reader === draftReader) shareState.textContent = 'Der E-Mail-Entwurf konnte nicht erstellt werden. Bitte hänge das Logo in deiner App an.';
    };
    reader.onerror = failed;
    reader.onload = () => {
      if (reader !== draftReader || file !== selected) return;
      try {
        const eml = makeDraft(file, reader.result.split(',')[1]);
        draftURL = URL.createObjectURL(eml);
        download.href = draftURL;
        draft.hidden = false;
      } catch { failed(); }
    };
    reader.onloadend = () => {
      if (reader === draftReader) draftReader = null;
    };
    reader.readAsDataURL(file);
  }

  function reset() {
    revision++;
    clearDraft();
    selected = null;
    pending = false;
    preview.hidden = remove.hidden = send.hidden = share.hidden = true;
    preview.removeAttribute('src');
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = '';
    fileInput.value = '';
    action.textContent = 'Firmenlogo auswählen';
    help.textContent = helpDefault;
    state.textContent = shareState.textContent = '';
    state.classList.remove('logo-error');
    tools.removeAttribute('aria-busy');
    share.disabled = false;
  }

  // Only accept raster file signatures. An extension or the picker filter alone is insufficient.
  async function identify(file) {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const starts = (...signature) => signature.every((v, i) => bytes[i] === v);
    if (starts(137, 80, 78, 71, 13, 10, 26, 10)) return 'png';
    if (starts(255, 216, 255)) return 'jpeg';
    if (starts(82, 73, 70, 70) && String.fromCharCode(...bytes.slice(8)) === 'WEBP') return 'webp';
    return '';
  }

  function canSend(data) {
    try {
      return typeof navigator.share === 'function' && navigator.canShare?.(data) === true;
    } catch { return false; }
  }

  async function choose(file) {
    if (!file) return;
    reset();
    const current = revision;
    pending = true;
    tools.setAttribute('aria-busy', 'true');
    state.textContent = 'Logo wird auf deinem Gerät geprüft …';
    let problem = 'Bitte wähle eine lesbare PNG-, JPG- oder WebP-Datei.';
    let url = '';
    try {
      if (file.size > 5 * 1024 * 1024) {
        problem = 'Dein Logo ist zu groß. Bitte wähle eine Datei bis 5 MB.';
        throw new Error();
      }
      const format = await identify(file);
      if (current !== revision) return;
      if (!format || (file.type && file.type !== 'image/' + format) || /\.svgz?$/i.test(file.name)) {
        throw new Error();
      }
      const imageFile = new File([file], 'Firmenlogo.' + (format === 'jpeg' ? 'jpg' : format), {type:'image/' + format});
      url = URL.createObjectURL(imageFile);
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = url;
      });
      if (current !== revision) return;
      if (!image.naturalWidth || !image.naturalHeight) throw new Error();
      selected = imageFile;
      previewURL = url;
      preview.src = url;
      preview.hidden = remove.hidden = send.hidden = false;
      action.textContent = 'Firmenlogo ändern';
      help.textContent = file.name;
      state.textContent = 'Das Logo bleibt bis zum Teilen auf deinem Gerät.';
      share.hidden = !canSend({files: [selected], text: 'NFC-Anfrage'});
    } catch {
      if (current !== revision) return;
      state.classList.add('logo-error');
      state.textContent = problem;
    } finally {
      if (url && url !== previewURL) URL.revokeObjectURL(url);
      if (current === revision) {
        pending = false;
        tools.removeAttribute('aria-busy');
      }
    }
  }

  pick.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => choose(fileInput.files[0]));
  remove.addEventListener('click', () => {
    reset();
    state.textContent = 'Firmenlogo entfernt.';
    pick.focus();
  });
  form.addEventListener('submit', event => {
    if (pending) {
      event.preventDefault();
      event.stopImmediatePropagation();
      pick.focus();
    }
    shareState.textContent = '';
  }, true);
  form.addEventListener('submit', prepareDraft);
  document.getElementById('edit')?.addEventListener('click', clearDraft);
  form.addEventListener('reset', reset);
  request.addEventListener('close', reset);
  share.addEventListener('click', async () => {
    if (!selected || share.disabled) return;
    const current = revision;
    const data = {files:[selected], text:message.textContent};
    const fallback = 'Teilen mit Datei ist hier nicht möglich. Bitte hänge dein Logo in der Ziel-App an.';
    if (!canSend(data)) {
      shareState.textContent = fallback;
      return;
    }
    share.disabled = true;
    shareState.textContent = '';
    try {
      await navigator.share(data);
      if (revision === current) shareState.textContent = 'Prüfe in der gewählten App, ob Text und Logo übernommen wurden.';
    } catch (error) {
      if (revision === current) shareState.textContent = error?.name === 'AbortError' ? 'Teilen abgebrochen.' : fallback;
    } finally {
      if (revision === current) share.disabled = false;
    }
  });
})();
