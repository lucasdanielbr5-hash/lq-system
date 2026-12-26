/* Correções do formulário de alunos: exemplos por campo e sexo persistido no cadastro. */
(() => {
  const root = () => document.getElementById('page-content');
  const db = () => window.lqeNewsDb;
  let hookedClient = null;
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  function fieldLabel(field) {
    const pieces = [
      field.getAttribute('aria-label'),
      field.getAttribute('name'),
      field.getAttribute('id'),
      field.labels ? Array.from(field.labels).map(label => label.textContent).join(' ') : ''
    ];
    const wrapper = field.closest('.field,.form-field,.form-group,.input-group') || field.parentElement;
    if (wrapper) {
      const label = wrapper.querySelector(':scope > label,:scope > .field-label,:scope > .form-label,:scope > span');
      if (label) pieces.push(label.textContent);
    }
    return normalize(pieces.join(' '));
  }

  function findStudentForm() {
    const selectors = [
      '#page-content form',
      '#page-content [role="dialog"]',
      '#page-content dialog',
      '#page-content .modal',
      '#page-content .modal-content',
      'body > dialog',
      'body > .modal',
      '.modal form'
    ].join(',');
    const candidates = Array.from(document.querySelectorAll(selectors)).filter(node => {
      if (node.querySelector('[data-lqe-student-gender]')) return false;
      const fields = Array.from(node.querySelectorAll('input:not([type="hidden"]),select,textarea'));
      if (fields.length < 3) return false;
      const labels = fields.map(fieldLabel).join(' ');
      const text = normalize((node.innerText || node.textContent || '').slice(0, 1800));
      const hasName = /nome do aluno|nome completo|student.?name|\bnome\b/.test(labels);
      const hasOtherStudentField = /responsavel|guardian|escola|school|nascimento|birth/.test(labels + ' ' + text);
      const identity = normalize((node.id || '') + ' ' + (typeof node.className === 'string' ? node.className : ''));
      return hasName && (hasOtherStudentField || /student|aluno/.test(identity));
    });
    candidates.sort((a,b) => (a.innerText || '').length - (b.innerText || '').length);
    return candidates[0] || null;
  }

  function getNameField(form) {
    const fields = Array.from(form.querySelectorAll('input:not([type="hidden"]),textarea'));
    return fields.find(field => {
      const label = fieldLabel(field);
      return /nome do aluno|nome completo|student.?name/.test(label) ||
        (/\bnome\b/.test(label) && !/responsavel|escola|professor|mae|pai|contato/.test(label));
    }) || null;
  }

  function getFieldContainer(field) {
    return field.closest('.field,.form-field,.form-group,.input-group') || field.parentElement || field;
  }

  function studentId(form) {
    const field = form.querySelector('input[type="hidden"][name="student_id"],input[type="hidden"][name="id"],input#student-id,input[name="student_id"],input[name="studentId"]');
    return String(field?.value || form.dataset.studentId || form.dataset.id || '').trim();
  }

  async function prefillGender(form, select, nameField) {
    const client = db();
    if (!client) return;
    const id = studentId(form);
    const name = String(nameField?.value || '').trim();
    if (!id && !name) return;
    const token = id ? 'id:' + id : 'name:' + name.toLowerCase();
    if (select.dataset.lqePrefillToken === token) return;
    select.dataset.lqePrefillToken = token;
    try {
      let query = client.from('students').select('id,gender');
      if (id) query = query.eq('id', id).limit(1);
      else query = query.eq('name', name).limit(2);
      const { data, error } = await query;
      if (error || !Array.isArray(data) || data.length !== 1 || select.dataset.userChanged === '1') return;
      const value = data[0].gender || '';
      if (value === 'masculino' || value === 'feminino') select.value = value;
    } catch (error) {
      console.warn('[Legado] Não foi possível carregar o sexo salvo do aluno.', error);
    }
  }

  function addGenderField(form) {
    if (!form || form.querySelector('[data-lqe-student-gender]')) return;
    const nameField = getNameField(form);
    if (!nameField) return;
    const nameContainer = getFieldContainer(nameField);
    if (!nameContainer || !nameContainer.parentElement) return;

    const wrapper = document.createElement('label');
    wrapper.className = 'field lqe-student-gender-field';
    const caption = document.createElement('span');
    caption.textContent = 'Sexo';
    const select = document.createElement('select');
    select.id = 'student-gender';
    select.name = 'gender';
    select.dataset.lqeStudentGender = '1';
    select.setAttribute('aria-label', 'Sexo do aluno');
    const options = [
      ['', 'Selecione'],
      ['masculino', 'Masculino'],
      ['feminino', 'Feminino']
    ];
    options.forEach(([value,label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.appendChild(option);
    });
    const existingSelect = form.querySelector('select:not([data-lqe-student-gender])');
    if (existingSelect && existingSelect.className) select.className = existingSelect.className;
    select.addEventListener('change', () => { select.dataset.userChanged = '1'; });
    wrapper.append(caption, select);
    nameContainer.insertAdjacentElement('afterend', wrapper);
    prefillGender(form, select, nameField);
  }

  function addGenderToPayload(payload) {
    const selects = Array.from(document.querySelectorAll('[data-lqe-student-gender]'));
    const select = selects.reverse().find(node => node.isConnected && node.closest('#page-content, [role="dialog"], dialog, .modal'));
    if (!select) return payload;
    const value = select.value || null;
    const changed = select.dataset.userChanged === '1';
    if (!value && !changed) return payload;
    const add = row => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) return row;
      return { ...row, gender: value };
    };
    return Array.isArray(payload) ? payload.map(add) : add(payload);
  }

  function installDatabaseHook() {
    const client = db();
    if (!client || hookedClient === client) return;
    const originalFrom = client.from.bind(client);
    client.from = function(table, ...args) {
      const builder = originalFrom(table, ...args);
      if (table !== 'students') return builder;
      const wrap = target => new Proxy(target, {
        get(object, property) {
          const value = Reflect.get(object, property, object);
          if (['insert','upsert','update'].includes(String(property)) && typeof value === 'function') {
            return (...params) => {
              if (params.length) params[0] = addGenderToPayload(params[0]);
              return wrap(value.apply(object, params));
            };
          }
          return typeof value === 'function' ? value.bind(object) : value;
        }
      });
      return wrap(builder);
    };
    hookedClient = client;
  }

  function scan() {
    const host = root();
    if (!host) return;
    const form = findStudentForm();
    if (form) addGenderField(form);
  }

  function start() {
    installDatabaseHook();
    scan();
    const host = document.body;
    if (host && !host.dataset.lqeStudentFormObserver) {
      host.dataset.lqeStudentFormObserver = '1';
      new MutationObserver(() => scan()).observe(host, { childList: true, subtree: true });
    }
    document.addEventListener('click', event => {
      if (event.target.closest('#sidebar .nav-item[data-page="students"],#sidebar .nav-item[data-page="alunos"]')) {
        window.setTimeout(scan, 120);
        window.setTimeout(scan, 400);
      }
    });
  }

  if (db()) start();
  window.addEventListener('lqe-news-db-ready', start);
  document.addEventListener('DOMContentLoaded', () => { if (db()) start(); }, { once: true });
})();
