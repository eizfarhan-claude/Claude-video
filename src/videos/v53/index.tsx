/* v53 — Seminar: kaya vs mewah + formula kaya */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {ChecklistCard, Choices, IconWallet, TitleCard} from '../../engine/kit';
import {VsCard} from '../../engine/kit2';
import {IconBank, IconTarget} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v53', edl, captions, musicAt: 40,
  tag: 'Formula kaya', line1: 'KAYA LAIN,', line2: 'MEWAH PUN LAIN', outline: true, introBlur: false, cta: 'Nak mula bina simpanan?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const kalau = at('mewah', 'kalau'), tapi = at('mewah', 'tapi'), sebab = at('mewah', 'sebab');
    const bina = at('formula', 'membina'), harta = at('formula', 'membina', 1), hutang = at('formula', 'kurangkan');
    const apa = at('semak', 'apa'), di = at('semak', 'di');
    return {
      cards: [
        {from: S('mewah') + 0.05, to: kalau - 0.05, render: (d, r) => <VsCard dur={d} a={{top: 'Kaya', main: 'APA KITA SIMPAN', at: 3}} b={{top: 'Mewah', main: 'APA KITA BELANJA', at: r(at('mewah', 'belanja')) - 8}} winner="a" winAt={r(at('mewah', 'dua'))} />},
        {from: kalau - 0.05, to: sebab - 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Orang kaya', main: 'BOLEH MEWAH', at: r(at('mewah', 'boleh')), good: true}, {top: 'Orang mewah', main: 'BELUM TENTU KAYA', at: r(tapi) + 6, bad: true}]} />},
        {from: at('jutawan', 'boleh') - 0.05, to: at('jutawan', 'sebab') - 0.05, render: (d) => <TitleCard dur={d} icon={<IconWallet size={80} />} label="Orang di sebelah kita" title="BOLEH JADI JUTAWAN" size={56} />, sfx: 'pop_hard'},
        {from: S('formula') + 0.05, to: bina - 0.1, render: (d) => <TitleCard dur={d} icon={<IconTarget size={80} />} label="Kaya ni senang sahaja" title="FORMULA KAYA" size={66} shine />, sfx: 'whoosh_pop', v: 0.36},
        {from: bina - 0.1, to: E('formula') + 0.1, render: (d, r) => <ChecklistCard dur={d} label="Kaya =" rows={[{text: 'Tambah tabungan', at: 4}, {text: 'Tambah harta', at: r(harta)}, {text: 'Kurangkan hutang', at: r(hutang)}]} />},
        {from: S('semak') + 0.2, to: apa - 0.1, render: (d) => <TitleCard dur={d} icon={<IconBank size={80} />} label="Semak setiap bulan" title="BAJET & KEWANGAN" size={58} />},
        {from: apa - 0.1, to: di - 0.05, render: (d, r) => <ChecklistCard dur={d} label="Apa yang bertambah?" rows={[{text: 'Tabungan?', at: r(at('semak', 'tabungan'))}, {text: 'Harta?', at: r(at('semak', 'harta'))}, {text: 'Hutang?', at: r(at('semak', 'hutang')), bad: true}]} />},
        {from: di - 0.05, to: E('semak') + 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Bergerak ke arah', main: 'KEKAYAAN', at: 6, good: true}, {top: 'Atau ke arah', main: 'KEMISKINAN', at: r(at('semak', 'kemiskinan')) - 12, bad: true}]} />},
      ],
      sfx: [
        {t: harta, f: 'pop_msg', v: 0.26}, {t: hutang, f: 'pop_msg', v: 0.26},
        {t: at('semak', 'tabungan'), f: 'pop_msg', v: 0.24}, {t: at('semak', 'harta'), f: 'pop_msg', v: 0.24}, {t: at('semak', 'hutang'), f: 'pop_hard', v: 0.24},
      ],
      punches: [at('mewah', 'mewah'), at('jutawan', 'jutawan'), at('formula', 'senang'), hutang, at('semak', 'kekayaan')],
    };
  },
});
export const v53 = def;
export const KayaVsMewah = Comp;
