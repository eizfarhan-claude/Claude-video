/* v56 — Seminar: 4 tips simpan emas dengan tenang */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconRepeat, IconX, StepCard, TitleCard} from '../../engine/kit';
import {MythFact, PillRow, VsCard} from '../../engine/kit2';
import {IconArrowUp, IconCard, IconClock, IconCoin} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v56', edl, captions, musicAt: 100,
  tag: 'Harga naik atau turun', line1: '4 TIPS SIMPAN EMAS', line2: 'DENGAN TENANG', cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const memo = at('satu', 'bukan'), fizikal = at('satu', 'kita'), jangan = at('dua', 'jangan'), betul = at('dua', 'cara', 1), lebih = at('dua', 'lebih'), dca = at('dua', 'jadi');
    const tgl = at('empat', 'hari'), ambil = at('empat', 'kita'), tak = at('empat', 'tak'), compare = at('empat', 'jadi');
    return {
      cards: [
        {from: S('relax') + 0.1, to: E('relax') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Harga naik ke, turun ke" title="KITA RELAX SAHAJA" size={56} />},
        {from: S('satu') + 0.05, to: memo - 0.1, render: (d) => <StepCard dur={d} n={1} total={4} title="BELI EMAS, DAPAT EMAS" icon={<IconCoin size={76} />} />, sfx: 'whoosh_pop', v: 0.38},
        {from: memo - 0.1, to: fizikal - 0.05, render: (d, r) => <PillRow dur={d} label="Bukan dapat…" pills={[{text: 'Memo', at: r(at('satu', 'memo')), bad: true}, {text: 'Surat pajak', at: r(at('satu', 'pajak')) - 6, bad: true}]} />, sfx: 'pop_hard'},
        {from: fizikal - 0.05, to: E('satu') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconCoin size={86} />} label="Kita nak" title="EMAS FIZIKAL" size={64} sub="boleh pegang, tengok & simpan sendiri" subAt={r(at('satu', 'pegang'))} shine />, sfx: 'gold_prize', v: 0.24},
        {from: S('dua') + 0.05, to: jangan - 0.05, render: (d, r) => <StepCard dur={d} n={2} total={4} title="BELI SIKIT-SIKIT" sub="tetapi konsisten" subAt={r(at('dua', 'konsisten'))} icon={<IconRepeat size={70} />} />, sfx: 'whoosh_pop', v: 0.38},
        {from: jangan - 0.05, to: betul - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconX size={80} />} label="Harga jatuh, terus letak RM10,000" title="BUKAN CARA YANG BETUL" gold={false} size={50} />, sfx: 'pop_hard'},
        {from: lebih - 0.05, to: dca - 0.05, render: (d, r) => <VsCard dur={d} a={{top: 'Sikit-sikit', main: 'KONSISTEN', at: 3}} b={{top: 'Banyak', main: 'SEKALI SAHAJA', at: r(at('dua', 'beli', 1))}} winner="a" winAt={r(at('dua', 'je', 1))} />},
        {from: dca - 0.05, to: E('dua') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconArrowUp size={80} />} label="Bila konsisten, kita buat DCA" title="PEMERATAAN HARGA" size={56} />},
        {from: S('tiga') + 0.05, to: E('tiga') + 0.1, render: (d, r) => <StepCard dur={d} n={3} total={4} title="SET UP AUTO DEBIT" sub="alang-alang dah konsisten" subAt={r(at('tiga', 'alang-alang'))} icon={<IconCard size={74} />} />, sfx: 'whoosh_pop', v: 0.38},
        {from: S('empat') + 0.05, to: tgl - 0.05, render: (d) => <StepCard dur={d} n={4} total={4} title="FOKUS JANGKA PANJANG" icon={<IconClock size={72} />} />, sfx: 'whoosh_pop', v: 0.38},
        {from: ambil - 0.05, to: compare - 0.05, render: (d, r) => <MythFact dur={d} myth="UNTUNG DALAM SETAHUN?" fact="SIMPANAN 2–3 TAHUN KE ATAS" strikeAt={r(tak)} factAt={r(at('empat', 'emas', 1))} mythLabel="Harga jatuh 30%" factLabel="Emas adalah" />},
        {from: compare - 0.05, to: E('empat') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconClock size={80} />} label="Harga jatuh hari ini, nak compare bila?" title="LAGI 2–3 TAHUN" size={62} />},
        {from: S('akhir') + 0.05, to: E('akhir') + 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Kecil', main: 'TAPI KONSISTEN', at: 3, good: true}, {top: 'Banyak', main: 'TAPI SEKALI', at: r(at('akhir', 'banyak')), bad: true}]} />},
      ],
      sfx: [{t: at('dua', 'je', 1), f: 'ding_correct', v: 0.2}, {t: at('empat', 'emas', 1), f: 'ding_correct', v: 0.2}, {t: at('akhir', 'banyak'), f: 'pop_msg', v: 0.26}],
      punches: [at('satu', 'fizikal'), at('dua', 'konsisten'), at('dua', 'betul'), at('tiga', 'auto', 1), at('empat', 'atas'), at('akhir', 'konsisten')],
    };
  },
});
export const v56 = def;
export const EmpatTipsTenang = Comp;
