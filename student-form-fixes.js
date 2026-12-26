/* Correções do formulário de alunos: exemplos por campo e sexo persistido no cadastro. */
(() => {
  const root = () => document.getElementById('page-content');
  const db = () => window.lqeNewsDb;
  const activePage = name => !!document.querySelector('#sidebar .nav-item.is-active[data-page="' + name + '"]');
  let hookedClient = null;
  let scheduled = false;
  let started = false;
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
    const isStudents = activePage('students');
    const isWaitlist = activePage('waitlist');
    if (!isStudents && !isWaitlist) return null;
    const host = root();
    if (!host) return null;
    const hasFormSurface = host.querySelector('form,[role="dialog"],dialog,.modal,.modal-content,.modal-body') || document.querySelector('dialog[open],[role="dialog"][aria-modal="true"],.modal.show');
    if (!hasFormSurface) return null;
    const selectors = 'form,[role="dialog"],dialog,.modal,.modal-content,.modal-body';
    const candidates = [
      ...(host.matches(selectors) ? [host] : []),
      ...host.querySelectorAll(selectors),
      ...document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"],.modal.show')
    ].filter((node,index,list) => list.indexOf(node)===index).filter(node => {
      if (node.querySelector('[data-lqe-student-gender]')) return false;
      if (node.getClientRects && node.getClientRects().length===0) return false;
      const fields = Array.from(node.querySelectorAll('input:not([type="hidden"]),select,textarea'));
      if (fields.length < 2) return false;
      const labels = fields.map(fieldLabel).join(' ');
      const text = normalize((node.innerText || node.textContent || '').slice(0,1200));
      const hasName = /nome do aluno|nome completo|student.?name|\bnome\b/.test(labels);
      const hasStudentContext = /responsavel|guardian|escola|school|nascimento|birth|fila de espera|prioridade/.test(labels+' '+text);
      return hasName && hasStudentContext;
    });
    candidates.sort((a,b) => a.querySelectorAll('input,select,textarea').length-b.querySelectorAll('input,select,textarea').length);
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
    const table = select.dataset.lqeTable || 'students';
    const id = studentId(form);
    const name = String(nameField?.value || '').trim();
    if (!id && !name) return;
    const token = table+':'+(id ? 'id:' + id : 'name:' + name.toLowerCase());
    if (select.dataset.lqePrefillToken === token) return;
    select.dataset.lqePrefillToken = token;
    try {
      let query = client.from(table).select('id,gender');
      if (id) query = query.eq('id', id).limit(1);
      else query = query.eq('name', name).limit(2);
      const { data, error } = await query;
      if (error || !Array.isArray(data) || data.length !== 1 || select.dataset.userChanged === '1') return;
      const value = data[0].gender || '';
      if (value === 'masculino' || value === 'feminino') select.value = value;
    } catch (error) {
      console.warn('[Legado] Não foi possível carregar o sexo salvo do cadastro.', error);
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
    select.dataset.lqeTable = activePage('waitlist') ? 'waitlist' : 'students';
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

  function addGenderToPayload(payload, table) {
    const select = Array.from(document.querySelectorAll('[data-lqe-student-gender]'))
      .reverse()
      .find(node => node.isConnected && !node.disabled && node.dataset.lqeTable === table && node.getClientRects().length > 0);
    if (!select) return payload;
    const value = select.value || null;
    const changed = select.dataset.userChanged === '1';
    if (!value && !changed) return payload;
    const add = row => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) return row;
      const result = { ...row, gender: value };
      if (changed) result.avatar_key = value === 'masculino' ? 'boy' : value === 'feminino' ? 'girl' : null;
      return result;
    };
    return Array.isArray(payload) ? payload.map(add) : add(payload);
  }

  function installDatabaseHook() {
    const client = db();
    if (!client || hookedClient === client) return;
    const originalFrom = client.from.bind(client);
    client.from = function(table, ...args) {
      const builder = originalFrom(table, ...args);
      if (table !== 'students' && table !== 'waitlist') return builder;
      const wrap = target => new Proxy(target, {
        get(object, property) {
          const value = Reflect.get(object, property, object);
          if (['insert','upsert','update'].includes(String(property)) && typeof value === 'function') {
            return (...params) => {
              if (params.length) params[0] = addGenderToPayload(params[0], table);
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
    if (!activePage('students') && !activePage('waitlist')) return;
    const form = findStudentForm();
    if (form) addGenderField(form);
  }

  function start() {
    installDatabaseHook();
    if (started) { scan(); return; }
    started = true;
    scan();
    const host = root();
    if (host && !host.dataset.lqeStudentFormObserver) {
      host.dataset.lqeStudentFormObserver = '1';
      new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => { scheduled = false; scan(); });
      }).observe(host, { childList: true, subtree: true });
    }
    document.addEventListener('click', event => {
      if (event.target.closest('#sidebar .nav-item[data-page="students"],#sidebar .nav-item[data-page="waitlist"]')) {
        window.setTimeout(scan, 160);
        window.setTimeout(scan, 420);
        return;
      }
      const action = event.target.closest('#page-content button,#page-content a');
      if (action && (activePage('students') || activePage('waitlist'))) {
        const label = normalize(action.innerText || action.textContent || action.getAttribute('aria-label'));
        if (/novo aluno|adicionar aluno|editar aluno|novo cadastro|editar cadastro|incluir na fila|adicionar a fila/.test(label)) {
          window.setTimeout(scan, 160);
          window.setTimeout(scan, 420);
        }
      }
    });
  }

  if (db()) start();
  window.addEventListener('lqe-news-db-ready', start);
  document.addEventListener('DOMContentLoaded', () => { if (db()) start(); }, { once: true });
})();
