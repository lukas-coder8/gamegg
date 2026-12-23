class Updater {
  constructor({ overlay, hide, free }) {
    Object.assign(this, { overlay, hide, free });
    this.api = window.GameApp && window.GameApp.update;
    this.state = 'none';
    this.asked = false;
    this.can = false;
    document.getElementById('updBtn').onclick = () => this.press();
  }

  async check() {
    if (!this.api) return;
    this.state = 'wait';
    this.draw();
    const r = await this.api.check().catch(() => ({}));
    this.can = !!r.can;
    this.state = r.found ? 'found' : r.online === false ? 'offline' : 'none';
    this.draw();
  }

  async start() {
    await this.check();
    document.querySelector('#setTabs [data-tab="update"]').hidden = !this.can;
    this.offer();
  }

  offer() {
    if (this.state !== 'found' || this.asked || !this.free()) return;
    this.asked = true;
    this.overlay('Есть обновление!', 'В игре появилось новое.\nВсе пройденные уровни останутся.', [
      ['Обновить', () => this.run()],
      ['Потом', this.hide],
    ]);
  }

  press() {
    if (this.state === 'found') this.run();
    else if (this.state !== 'wait') this.check();
  }

  draw() {
    const text = { wait: 'Смотрим, есть ли новое…', found: 'Есть обновление!', offline: 'Сейчас нет интернета', none: 'У тебя самая новая игра' }[this.state];
    document.getElementById('updText').textContent = text;
    const b = document.getElementById('updBtn');
    b.textContent = this.state === 'found' ? 'Обновить игру' : 'Проверить ещё раз';
    b.classList.toggle('off', this.state === 'wait');
  }

  bar(k) {
    const box = document.getElementById('overlayBar');
    box.hidden = k == null;
    if (k != null) box.firstElementChild.style.width = `${k}%`;
    document.querySelector('.overlayButtons').hidden = k != null;
  }

  fail() {
    this.busy = false;
    this.bar(null);
    this.overlay('Не получилось', 'Ничего страшного, играть можно и так.\nОбновим в другой раз.', [['Играть', this.hide]]);
  }

  async run() {
    this.busy = true;
    this.overlay('Обновляем игру', 'Подожди минутку, игра откроется сама.', [['Готово', () => {}]]);
    this.bar(3);
    const r = await this.api.run((p) => this.bar(Math.max(3, p))).catch(() => ({ ok: false }));
    if (!r.ok) return this.fail();
    this.bar(100);
    Progress.flush();
    this.api.restart();
    setTimeout(() => this.fail(), 25000);
  }
}
