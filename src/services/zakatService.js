import { getSettings } from "./settingService";

/**
 * Mendapatkan parameter nisab zakat terkini dari pengaturan sistem
 */
export function getZakatConfig() {
  const settings = getSettings();
  const zakat = settings.zakat || {};
  return {
    hargaEmasPerGram: Number(zakat.hargaEmasPerGram) || 1350000,
    nisabGramEmas: Number(zakat.nisabZakatMaalGram) || 85,
    hargaBerasPerKg: Number(zakat.hargaBerasPerKg) || 15000,
    kadarZakatPersen: Number(zakat.kadarZakatPersen) || 2.5,
  };
}

/**
 * Hitung zakat penghasilan berdasarkan kadar zakat & nisab di pengaturan sistem.
 * @param {number} penghasilanBulanan
 * @param {object} [customConfig]
 * @param {object} [options] - { requireNisab: boolean }
 */
export function hitungZakatPenghasilan(
  penghasilanBulanan,
  customConfig = null,
  options = {}
) {
  const { hargaEmasPerGram, nisabGramEmas, kadarZakatPersen } =
    customConfig || getZakatConfig();
  const { requireNisab = false } = options;

  const penghasilan = Math.max(Number(penghasilanBulanan) || 0, 0);
  const nisab = nisabGramEmas * hargaEmasPerGram;
  const nisabBulan = Math.round(nisab / 12);
  const mencapaiNisab = penghasilan > 0 && penghasilan >= nisabBulan;
  const wajibZakat = requireNisab ? mencapaiNisab : penghasilan > 0;
  const estimasiZakat = Math.round(penghasilan * (kadarZakatPersen / 100));
  const jumlahZakat = wajibZakat ? estimasiZakat : 0;

  return {
    nisab,
    nisabBulan,
    mencapaiNisab,
    wajibZakat,
    jumlahZakat,
    estimasiZakat,
    kadarZakatPersen,
    hargaEmas: hargaEmasPerGram,
    nisabGramEmas,
  };
}

/**
 * Hitung zakat maal berdasarkan harga emas acuan (Nisab 85 gram emas, Haul 1 tahun)
 */
export function hitungZakatMaal(
  totalHarta,
  totalUtang = 0,
  customConfig = null
) {
  const { hargaEmasPerGram, nisabGramEmas, kadarZakatPersen } =
    customConfig || getZakatConfig();
  const nisab = nisabGramEmas * hargaEmasPerGram;
  const harta = Math.max(Number(totalHarta) || 0, 0);
  const utang = Math.max(Number(totalUtang) || 0, 0);
  const hartaBersih = Math.max(harta - utang, 0);
  const wajibZakat = hartaBersih > 0 && hartaBersih >= nisab;
  const jumlahZakat = wajibZakat
    ? Math.round(hartaBersih * (kadarZakatPersen / 100))
    : 0;

  return {
    nisab,
    wajibZakat,
    jumlahZakat,
    hartaBersih,
    hargaEmas: hargaEmasPerGram,
    kadarZakatPersen,
    nisabGramEmas,
  };
}

/**
 * Hitung zakat fitrah (2,5 kg beras per jiwa) berdasarkan harga beras acuan
 */
export function hitungZakatFitrah(jumlahJiwa, customConfig = null) {
  const { hargaBerasPerKg } = customConfig || getZakatConfig();
  const jiwa = Math.max(Math.floor(Number(jumlahJiwa) || 0), 0);
  const perJiwa = Math.round(2.5 * hargaBerasPerKg);
  const jumlahZakat = jiwa * perJiwa;

  return {
    jumlahZakat,
    perJiwa,
    hargaBeras: hargaBerasPerKg,
  };
}
