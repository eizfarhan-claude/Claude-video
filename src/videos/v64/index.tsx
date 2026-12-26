/* v64 — BOP: bisnes yang boleh diwarisi */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {ChecklistCard, IconHouse, IconKid, IconRepeat, IconShield, IconStore, TitleCard} from '../../engine/kit';
import {IconArrowUp} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v64', edl, captions, musicAt: 190, note: 'Pendapatan tidak dijamin, bergantung pada usaha.',
  tag: 'Buat sekali seumur hidup', line1: 'BISNES YANG BOLEH', line2: 'DIWARISI', cta: 'Nak bina bisnes bersistem?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const struktur = at('buat', 'struktur'), wa = at('waris', 'boleh'), tak = at('waris', 'andai', 1), sebab = at('sistem', 'sebab'), kita = at('sistem', 'meninggal');
    return {
      cards: [
        {from: S('buat') + 0.2, to: struktur - 0.05, render: (d) => <TitleCard dur={d} icon={<IconStore size={84} />} label="Bisnes Public Gold" title="NETWORK MARKETING" size={58} />, sfx: 'whoosh_pop', v: 0.34},
        {from: struktur + 0.5, to: E('buat') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconShield size={84} />} label="Struktur boleh bertahan" title="100 TAHUN LAGI" size={62} />},
        {from: wa - 0.1, to: tak - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconKid size={84} />} label="Boleh diwarisi kepada" title="WARIS KITA" size={70} shine sub="Mereka sambung balik bisnes" subAt={r(at('waris', 'sambung'))} />, sfx: 'pop_hard'},
        {from: tak + 0.1, to: E('waris') - 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconHouse size={84} />} label="Dah tak boleh buat kerja?" title="TETAP ADA INCOME" size={60} />},
        {from: S('sistem') + 0.3, to: sebab - 0.05, render: (d) => <TitleCard dur={d} icon={<IconRepeat size={84} />} label="Bisnes dalam bentuk sistem" title="SISTEM AKAN JAGA" size={60} />, sfx: 'pop_hard'},
        {from: sebab + 0.2, to: kita - 0.15, render: (d) => <TitleCard dur={d} icon={<IconStore size={84} />} label="Sebab itu dipanggil" title="BUSINESS OWNER" size={62} />},
        {from: at('sistem', 'jalan') - 0.35, to: E('sistem') + 0.1, render: (d, r) => <ChecklistCard dur={d} label="WALAUPUN KITA DAH TIADA" rows={[{text: 'Bisnes tetap jalan', at: 3}, {text: 'Pendapatan pasif', at: r(at('sistem', 'pendapatan'))}]} />},
      ],
      sfx: [{t: at('waris', 'sambung'), f: 'ui_click', v: 0.2}],
      punches: [at('hook', 'sekali'), at('waris', 'diwarisi'), at('sistem', 'sistem', 1), at('sistem', 'tetap')],
    };
  },
});
export const v64 = def;
export const BisnesDiwarisi = Comp;
