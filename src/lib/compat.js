// Compatibility rules. Parts are never blocked; every problem is explained in plain words.
// Values come from catalogue data (the owner's sheet). A rule is skipped when data is missing.

// Power estimate. Adjust here.
export const POWER = { restOfSystemW: 100, headroom: 1.3, sizes: [450, 550, 650, 750, 850, 1000, 1200, 1600, 2000] };

const BOARDS = ['Mini-ITX', 'Micro-ATX', 'ATX', 'E-ATX'];
const rank = (size) => BOARDS.findIndex((b) => b.toLowerCase() === String(size).toLowerCase());
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const list = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0]);

export function powerNeeded(cpuW, gpuW) {
  return Math.ceil(((cpuW + gpuW + POWER.restOfSystemW) * POWER.headroom) / 10) * 10;
}

// picks: { categoryId: { product, qty } }. Returns [{ categories, message }].
export function checkBuild(picks) {
  const c = (id) => picks[id]?.product.compat ?? {};
  const out = [];
  const warn = (categories, message) => out.push({ categories, message });
  const cpu = c('cpu'); const mb = c('motherboard'); const ram = c('ram'); const box = c('cabinet');
  const gpu = c('gpu'); const cooler = c('cooler'); const psu = c('psu');

  if (cpu.socket && mb.socket && !same(cpu.socket, mb.socket)) {
    warn(['cpu', 'motherboard'], `This processor uses socket ${cpu.socket}. The selected motherboard uses ${mb.socket}.`);
  }
  if (ram.memoryType && mb.memoryType && !same(ram.memoryType, mb.memoryType)) {
    warn(['ram', 'motherboard'], `This is ${ram.memoryType} memory. The selected motherboard needs ${mb.memoryType}.`);
  }
  if (mb.formFactor && box.maxBoardSize && rank(mb.formFactor) > rank(box.maxBoardSize)) {
    const fits = BOARDS.slice(0, rank(box.maxBoardSize) + 1).reverse();
    warn(['motherboard', 'cabinet'], `The motherboard is ${mb.formFactor} size. The selected cabinet only fits ${list(fits)} boards.`);
  }
  if (gpu.gpuLengthMm && box.maxGpuLengthMm && gpu.gpuLengthMm > box.maxGpuLengthMm) {
    warn(['gpu', 'cabinet'], `This card is ${gpu.gpuLengthMm} mm long. The selected cabinet fits cards up to ${box.maxGpuLengthMm} mm.`);
  }
  if (cooler.coolerHeightMm && box.maxCoolerHeightMm && cooler.coolerHeightMm > box.maxCoolerHeightMm) {
    warn(['cooler', 'cabinet'], `This cooler is ${cooler.coolerHeightMm} mm tall. The selected cabinet fits coolers up to ${box.maxCoolerHeightMm} mm.`);
  }
  if (cpu.socket && cooler.sockets?.length && !cooler.sockets.some((s) => same(s, cpu.socket))) {
    warn(['cooler', 'cpu'], `This cooler supports ${list(cooler.sockets)}. The selected processor uses socket ${cpu.socket}.`);
  }
  if (psu.psuWatts && (cpu.powerDrawW || gpu.powerDrawW)) {
    const cards = picks.gpu?.qty ?? 0;
    const need = powerNeeded(cpu.powerDrawW ?? 0, (gpu.powerDrawW ?? 0) * cards);
    if (psu.psuWatts < need) {
      const who = [cpu.powerDrawW && 'processor', gpu.powerDrawW && (cards > 1 ? `${cards} graphics cards` : 'graphics card')].filter(Boolean);
      const plural = who.length > 1 || (gpu.powerDrawW && cards > 1);
      const next = POWER.sizes.find((w) => w >= need);
      const advice = next ? `Choose ${next} W or higher.` : 'Ask Quanta for a suitable supply.';
      warn(['psu'], `This power supply is ${psu.psuWatts} W. Your ${list(who)} ${plural ? 'need' : 'needs'} about ${need} W under load, including headroom. ${advice}`);
    }
  }
  return out;
}

export const warningsFor = (warnings, categoryId) => warnings.filter((w) => w.categories.includes(categoryId));
