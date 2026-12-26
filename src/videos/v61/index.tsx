/* v61 — BOP: apa tugas dealer sebenarnya? 4 benda yang G100 sediakan */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {ChecklistCard, IconChat, IconGrad, StepCard, TitleCard} from '../../engine/kit';
import {IconCheck} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v61', edl, captions, musicAt: 20,
  tag: 'Ramai salah faham', line1: 'TUGAS DEALER', line2: 'SEBENARNYA APA?', cta: 'Nak jadi dealer emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const kerja = at('team', 'cikgu'), ramai = at('mahal', 'ramai'), tetapi = at('mahal', 'tetapi');
    return {
      cards: [
        {from: S('tak') + 0.75, to: E('tak') + 0.05, render: (d, r) => <ChecklistCard dur={d} label="TAK PERLU" rows={[{text: 'Jual stok', at: 3, bad: true}, {text: 'Hantar barang & COD', at: r(at('tak', 'hantar')), bad: true}, {text: 'Postage barang', at: r(at('tak', 'postage')), bad: true}]} />, sfx: 'whoosh_pop', v: 0.34},
        {from: S('fokus') + 0.3, to: E('fokus') - 0.1, render: (d, r) => <ChecklistCard dur={d} label="HANYA FOKUS 3 BENDA" rows={[{text: 'Konsisten belajar', at: r(at('fokus', 'konsisten'))}, {text: 'Sampaikan ilmu', at: r(at('fokus', 'sampaikan'))}, {text: 'Servis pelanggan', at: r(at('fokus', 'servis'))}]} />},
        {from: at('mentor', 'mentor') - 0.1, to: E('mentor') - 0.1, render: (d, r) => <StepCard dur={d} n={1} total={4} title="ADA MENTOR" sub="Belajar, kemudian sebarkan ilmu" subAt={r(at('mentor', 'sebarkan'))} icon={<IconGrad size={70} />} />, sfx: 'pop_hard'},
        {from: at('team', 'support') - 0.15, to: kerja - 0.1, render: (d, r) => <StepCard dur={d} n={2} total={4} title="SUPPORT SYSTEM" sub="Berkembang bersama team" subAt={r(at('team', 'grow'))} icon={<IconChat size={70} />} />, sfx: 'pop_hard'},
        {from: kerja - 0.05, to: E('team') + 0.05, render: (d, r) => <ChecklistCard dur={d} label="IKUT PROFESI MASING-MASING" rows={[{text: 'Cikgu', at: 3}, {text: 'Engineer', at: r(at('team', 'engineer'))}, {text: 'Doktor', at: r(at('team', 'doktor'))}]} />},
        {from: at('tools', 'toolset') - 0.1, to: E('tools') - 0.1, render: (d, r) => <StepCard dur={d} n={3} total={4} title="TOOLSET & SKILLSET" sub="Video & gambar emas, hanya post" subAt={r(at('tools', 'video'))} icon={<IconCheck size={70} />} />, sfx: 'pop_hard'},
        {from: at('mahal', 'mahal') - 0.1, to: ramai - 0.05, render: (d) => <StepCard dur={d} n={4} total={4} title="MENTORSHIP" sub="Paling mahal dalam bisnes" subAt={4} icon={<IconGrad size={70} />} />, sfx: 'pop_hard'},
        {from: ramai + 0.9, to: tetapi - 0.05, render: (d) => <TitleCard dur={d} label="Kat luar, sanggup bayar" title="RM60,000 – RM70,000" size={60} />},
        {from: tetapi + 0.5, to: E('mahal') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconCheck size={80} />} label="Dalam G100, belajar terus dengan mentor" title="TANPA BAYARAN" size={66} shine />, sfx: 'coin_win', v: 0.2},
      ],
      sfx: [{t: at('fokus', 'servis'), f: 'ui_click', v: 0.2}],
      punches: [at('hook', 'senang'), at('mentor', 'mentor'), at('mahal', 'mahal'), at('mahal', 'direct')],
    };
  },
});
export const v61 = def;
export const TugasDealer = Comp;
