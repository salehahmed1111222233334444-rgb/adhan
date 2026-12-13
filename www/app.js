const names = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر',
  asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
const plugins = window.Capacitor ? window.Capacitor.Plugins : {};
const $ = id => document.getElementById(id);

// الافتراضي: القاهرة
let place = { lat: 30.0444, lng: 31.2357 };
let saved = false;
try {
  const s = JSON.parse(localStorage.getItem('place'));
  if (s) { place = s; saved = true; }
} catch (e) {}

function timesFor(date) {
  const coords = new adhan.Coordinates(place.lat, place.lng);
  const params = adhan.CalculationMethod.Egyptian();
  return new adhan.PrayerTimes(coords, date, params);
}

const format = d => d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });

function nextPrayer() {
  const now = new Date();
  for (let day = 0; day < 2; day++) {
    const date = new Date();
    date.setDate(date.getDate() + day);
    const t = timesFor(date);
    for (const key in names) {
      if (key !== 'sunrise' && t[key] > now) return { key, time: t[key] };
    }
  }
}

function render() {
  const t = timesFor(new Date());
  const next = nextPrayer();
  $('today').textContent = new Date().toLocaleDateString('ar-EG',
    { weekday: 'long', day: 'numeric', month: 'long' });
  $('next').textContent = 'صلاة ' + names[next.key];
  const s = Math.floor((next.time - new Date()) / 1000);
  const two = n => String(n).padStart(2, '0');
  $('countdown').textContent =
    `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
  $('list').innerHTML = Object.keys(names).map(k =>
    `<li class="${k === next.key ? 'active' : ''}"><span>${names[k]}</span><span>${format(t[k])}</span></li>`
  ).join('');
}

// جدولة تنبيهات 7 أيام قدام
async function schedule() {
  const notify = plugins.LocalNotifications;
  if (!notify) return false;
  const permission = await notify.requestPermissions();
  if (permission.display !== 'granted') return false;
  const pending = await notify.getPending();
  if (pending.notifications.length) await notify.cancel(pending);
  const list = [];
  for (let day = 0; day < 7; day++) {
    const date = new Date();
    date.setDate(date.getDate() + day);
    const t = timesFor(date);
    Object.keys(names).forEach((key, i) => {
      if (key === 'sunrise' || t[key] <= new Date()) return;
      list.push({ id: day * 10 + i + 1, title: 'حان وقت الصلاة',
        body: 'أذان ' + names[key],
        schedule: { at: t[key], allowWhileIdle: true } });
    });
  }
  await notify.schedule({ notifications: list });
  return true;
}

$('locate').onclick = async () => {
  $('status').textContent = 'جاري تحديد الموقع...';
  try {
    const geo = plugins.Geolocation;
    const pos = geo
      ? await geo.getCurrentPosition()
      : await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no));
    place = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    saved = true;
    localStorage.setItem('place', JSON.stringify(place));
    render();
    const done = await schedule();
    $('status').textContent = done ? 'تم تفعيل التنبيهات لمدة 7 أيام'
      : 'تم تحديد الموقع، لكن التنبيهات مش مفعّلة';
  } catch (e) {
    $('status').textContent = 'معرفتش أحدد الموقع. شغّل GPS واسمح للتطبيق.';
  }
};

render();
setInterval(render, 1000);
if (saved) schedule().catch(() => {});
else $('status').textContent = 'المواقيت المعروضة للقاهرة لحد ما تحدد موقعك';
