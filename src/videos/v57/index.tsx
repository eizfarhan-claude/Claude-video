/* v57 — Seminar: eksperimen dompet — 5 gram emas vs duit, mana habis dulu? */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconChat, IconWallet, TitleCard} from '../../engine/kit';
import {VsCard} from '../../engine/kit2';
import {IconCoin} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v57', edl, captions, musicAt: 80,
  tag: 'Cuba letak dalam dompet', line1: 'EMAS ATAU DUIT', line2: 'MANA HABIS DULU?', cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const hancur = at('buat', 'sampai'), hujan = at('buat', 'motor'), nak = at('cabar', 'nak'), tengok = at('cabar', 'tengok'), tapi = at('hasil', 'tapi');
    return {
      cards: [
        {from: S('buat') + 0.1, to: hancur - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Saya pernah buat" title="5 GRAM DALAM DOMPET" size={54} shine />, sfx: 'whoosh_pop', v: 0.36},
        {from: hujan - 0.1, to: E('buat') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconWallet size={80} />} label="Naik motor, kena hujan" title="SAMPAI ROSAK!" gold={false} size={64} />, sfx: 'pop_hard'},
        {from: S('cabar') + 0.1, to: nak - 0.05, render: (d) => <TitleCard dur={d} icon={<IconChat size={80} />} label="Saranan daripada pakar" title="COMPARE EMAS & DUIT" size={56} />},
        {from: nak + 1.4, to: tengok - 0.05, render: (d, r) => <VsCard dur={d} a={{top: 'Dalam dompet', main: '5 GRAM', at: 3}} b={{top: 'Dalam dompet', main: 'DUIT', at: r(at('cabar', 'letak', 1))}} />},
        {from: tengok - 0.05, to: E('cabar') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconWallet size={80} />} label="Tengok" title="MANA HABIS DULU?" size={62} />, sfx: 'pop_hard'},
        {from: S('hasil') + 0.05, to: E('hasil') + 0.1, render: (d, r) => <Choices dur={d} items={[{top: 'Emas · 2 tahun', main: 'MASIH 5 GRAM', at: r(at('hasil', 'emas')) - 4, good: true}, {top: 'Duit', main: 'DAH TAK ADA', sub: 'masuk, ambil, masuk, ambil…', at: r(tapi) + 4, bad: true}]} />},
        {from: S('cuba') + 0.05, to: E('cuba') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Anda pun boleh" title="CUBA BUAT!" size={66} shine />, sfx: 'coin_win', v: 0.22},
      ],
      sfx: [{t: at('cabar', 'letak', 1), f: 'pop_msg', v: 0.26}, {t: at('hasil', 'emas'), f: 'coins', v: 0.24}, {t: tapi, f: 'pop_hard', v: 0.26}],
      punches: [at('buat', 'hancur'), at('buat', 'rosak'), at('cabar', 'habis'), at('hasil', 'masih')],
    };
  },
});
export const v57 = def;
export const DompetEmas = Comp;
