import { HoroscopeService } from './horoscope.service';

describe('HoroscopeService', () => {
  let service: HoroscopeService;

  beforeEach(() => {
    service = new HoroscopeService();
  });

  it('mengembalikan Aries untuk tanggal 21 Maret', () => {
    const { horoscope } = service.getHoroscopeAndZodiac(new Date('2000-03-21T00:00:00Z'));
    expect(horoscope).toBe('Aries');
  });

  it('mengembalikan Capricorn untuk tanggal 1 Januari', () => {
    const { horoscope } = service.getHoroscopeAndZodiac(new Date('2000-01-01T00:00:00Z'));
    expect(horoscope).toBe('Capricorn');
  });

  it('mengembalikan zodiac yang sesuai berdasarkan tahun', () => {
    // 1992 % 12 = 0 -> 'Monkey' sesuai array di service
    const { zodiac } = service.getHoroscopeAndZodiac(new Date('1992-06-15T00:00:00Z'));
    expect(zodiac).toBe('Monkey');
  });
});



