/* v54 — Seminar: gaji habis setiap bulan — simpan dulu, baru belanja */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, ChecklistCard, CycleCard, IconWallet, IconX, TitleCard} from '../../engine/kit';
import {BigStat} from '../../engine/kit2';
import {IconBank, IconTarget} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v54', edl, captions, musicAt: 20,
  tag: 'Kesilapan ramai', line1: 'GAJI MASUK,', line2: 'TERUS HABIS?', introShift: 48, cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const belanja = at('sebab', 'dapat', 1), lebih = at('sebab', 'lebih'), salah = at('sebab', 'formula');
    const rm3 = at('sepuluh', 'gaji', 1), rm5 = at('sepuluh', 'gaji', 2), baki = at('sepuluh', 'baki');
    const bawah = at('beza', 'bawah'), tukar = at('tukar', 'tukar'), baru = at('tukar', 'barulah');
    return {
      cards: [
        {from: S('sebab') + 0.1, to: belanja - 0.1, render: (d) => <TitleCard dur={d} icon={<IconWallet size={80} />} label="Bila dapat gaji" title="FOKUS BELANJA DULU" size={54} gold={false} />, sfx: 'whoosh_pop', v: 0.34},
        {from: belanja - 0.1, to: salah - 0.1, render: (d, r) => <CycleCard dur={d} label="Kitaran setiap bulan" nodes={[{text: 'Gaji RM3,000', at: 2}, {text: 'Belanja…', at: r(at('sebab', 'belanja', 1))}, {text: 'Simpan?', at: r(lebih)}]} loopAt={r(at('sebab', 'belanja', 1))} />},
        {from: salah - 0.1, to: E('sebab') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconX size={80} />} label="Ini adalah" title="FORMULA YANG SALAH" gold={false} size={54} />, sfx: 'buzzer', v: 0.16},
        {from: at('salah', 'jadi'), to: E('salah') + 0.1, render: (d, r) => <Choices dur={d} items={[{top: 'Duit banyak', main: 'BELANJA LEBIH', at: 3, bad: true}, {top: 'Duit sikit', main: 'BELANJA SIKIT', at: r(at('salah', 'sikit'))}]} />},
        {from: S('betul') + 0.05, to: E('betul') + 0.15, render: (d, r) => <TitleCard dur={d} icon={<IconTarget size={80} />} label="Formula yang betul" title="TOLAK DULU TABUNGAN" size={54} sub="sebaik sahaja dapat gaji" subAt={r(at('betul', 'tolak')) + 8} shine />, sfx: 'whoosh_pop', v: 0.36},
        {from: at('sepuluh', 'lebih') - 0.1, to: rm3 - 0.1, render: (d) => <BigStat dur={d} label="Simpan lebih kurang" value={10} suffix="%" sub="daripada gaji kita" subAt={16} />, sfx: 'coin_notif', v: 0.24},
        {from: rm3 - 0.1, to: baki - 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Gaji RM3,000', main: 'SIMPAN RM300', at: 3, good: true}, {top: 'Gaji RM5,000', main: 'SIMPAN RM500', at: r(rm5), good: true}]} />},
        {from: S('beza') + 0.9, to: E('beza') + 0.1, render: (d, r) => <Choices dur={d} items={[{top: 'Simpan dulu', main: 'ADA SIMPANAN', sub: 'duit habis, simpanan ada', at: r(at('beza', 'atas')), good: true}, {top: 'Belanja dulu', main: 'HARAPAN SAHAJA', sub: 'duit habis, simpanan tiada', at: r(bawah), bad: true}]} />},
        {from: at('tukar', 'dapat') - 0.25, to: E('tukar') + 0.05, render: (d, r) => <ChecklistCard dur={d} label="Betulkan cara kita" rows={[{text: 'Dapat gaji', at: r(at('tukar', 'dapat'))}, {text: 'Tolak untuk tabungan', at: r(tukar)}, {text: 'Baru berbelanja', at: r(baru)}]} />, sfx: 'pop_hard'},
      ],
      sfx: [{t: rm5, f: 'pop_msg', v: 0.28}, {t: bawah, f: 'pop_msg', v: 0.28}, {t: tukar, f: 'pop_msg', v: 0.26}, {t: baru, f: 'pop_msg', v: 0.26}],
      punches: [at('sebab', 'salah'), at('salah', 'confirm'), at('betul', 'tolak'), at('beza', 'bezanya'), at('tukar', 'kekayaan')],
    };
  },
});
export const v54 = def;
export const GajiHabis = Comp;
