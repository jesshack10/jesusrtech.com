import { expect, test } from 'vitest';
import { experienceRows } from './experience';

const e = (org: string, title: string, start: string, kind = 'experience', publish = true) => ({
  data: { kind, org, title, start, publish },
});

const all = [
  e('John Deere', 'Embedded Software Intern', '2016-05'),
  e('John Deere', 'Software Supervisor', '2021-02'),
  e('John Deere', 'Embedded Software Engineer', '2016-12'),
  e('GlobalLogic', 'Senior Software Engineer', '2023-08'),
  e('GlobalLogic', 'Senior Software Engineer', '2023-08'),
  e('3Pillar Global', 'Software Tech Lead', '2022-04'),
  e('Svitla Systems', 'Senior Software Engineer', '2026-03'),
  e('jesusrtech', 'Independent Software Engineer', '2026-06'),
  e('Tec de Monterrey', 'CS Assistant', '2015-01'),
  e('Google Cloud', 'Generative AI Leader', '2025', 'certification'),
  e('Hidden Co', 'Engineer', '2026-09', 'experience', false),
];

test('one row per employer, newest first, skipping own brand and unpublished', () => {
  expect(experienceRows(all, { exclude: ['jesusrtech'], limit: 4 })).toEqual([
    { org: 'Svitla Systems', role: 'Senior Software Engineer' },
    { org: 'GlobalLogic', role: 'Senior Software Engineer' },
    { org: '3Pillar Global', role: 'Software Tech Lead' },
    { org: 'John Deere', role: 'Embedded Software Intern → Software Supervisor' },
  ]);
});
