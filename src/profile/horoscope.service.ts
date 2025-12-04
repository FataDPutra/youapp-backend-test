import { Injectable } from '@nestjs/common';

@Injectable()
export class HoroscopeService {
  getHoroscopeAndZodiac(birthDate: Date): { horoscope: string; zodiac: string } {
    const month = birthDate.getUTCMonth() + 1;
    const day = birthDate.getUTCDate();
    const year = birthDate.getUTCFullYear();

    const horoscope = this.getHoroscope(month, day);
    const zodiac = this.getZodiac(year);

    return { horoscope, zodiac };
  }

  private getHoroscope(month: number, day: number): string {
    // Range tanggal disesuaikan dengan file "Horoscope & Zodiac Calculation For Test - Horoscope.csv"
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
    if ((month === 5 && day >= 21) || (month === 6 && day <= 21)) return 'Gemini';
    if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return 'Cancer';
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
    if ((month === 9 && day >= 23) || (month === 10 && day <= 23)) return 'Libra';
    if ((month === 10 && day >= 24) || (month === 11 && day <= 21)) return 'Scorpius';
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius';
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricornus';
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Pisces';
    return 'Unknown';
  }

  private getZodiac(year: number): string {
    const zodiacs = [
      'Monkey',
      'Rooster',
      'Dog',
      'Pig',
      'Rat',
      'Ox',
      'Tiger',
      'Rabbit',
      'Dragon',
      'Snake',
      'Horse',
      'Goat',
    ];
    const index = year % 12;
    return zodiacs[index] ?? 'Unknown';
  }
}


