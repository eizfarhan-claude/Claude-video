import React from 'react';
import {Composition} from 'remotion';
import {EditProps} from './engine/Edit';
import {GoldDinar, v1} from './videos/v1';
import {Umrah, v2} from './videos/v2';
import {Kahwin, v3} from './videos/v3';
import {HargaEmas, v4} from './videos/v4';
import {GajiEmas, v5} from './videos/v5';
import {DuaPunca, v6} from './videos/v6';
import {Checkpoint, v7} from './videos/v7';
import {HargaJatuh, v8} from './videos/v8';
import {SatuGram, v9} from './videos/v9';
import {TigaRisiko, v10} from './videos/v10';
import {VolumeEmas, v11} from './videos/v11';
import {TigaStrategi, v12} from './videos/v12';
import {DanaKahwin, v13} from './videos/v13';
import {DanaHaji, v14} from './videos/v14';
import {CoverStills} from './covers';
import {MenabungKaya, v21} from './videos/v21';
import {KayaSimpanan, v22} from './videos/v22';
import {AutoDebitCabutan, v23} from './videos/v23';
import {TahniahDisember, v24} from './videos/v24';
import {ChecklistDisember, v25} from './videos/v25';
import {AkaunGap, v26} from './videos/v26';
import {ZakatEmas, v27} from './videos/v27';
import {DividenAsb, v28} from './videos/v28';
import {DuaKesilapan, v29} from './videos/v29';
import {DuitKahwin, v30} from './videos/v30';
import {KayaDulu, v31} from './videos/v31';
import {Azam2027, v32} from './videos/v32';
import {BeliKereta, v33} from './videos/v33';

const defaults: EditProps = {preview: false, showSafeZones: false, hq: false};
const common = {width: 1080, height: 1920, fps: 30, defaultProps: defaults};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GoldDinar" component={GoldDinar} durationInFrames={v1.tl.total} {...common} />
    <Composition id="Umrah" component={Umrah} durationInFrames={v2.tl.total} {...common} />
    <Composition id="Kahwin" component={Kahwin} durationInFrames={v3.tl.total} {...common} />
    <Composition id="HargaEmas" component={HargaEmas} durationInFrames={v4.tl.total} {...common} />
    <Composition id="GajiEmas" component={GajiEmas} durationInFrames={v5.tl.total} {...common} />
    <Composition id="DuaPunca" component={DuaPunca} durationInFrames={v6.tl.total} {...common} />
    <Composition id="Checkpoint" component={Checkpoint} durationInFrames={v7.tl.total} {...common} />
    <Composition id="HargaJatuh" component={HargaJatuh} durationInFrames={v8.tl.total} {...common} />
    <Composition id="SatuGram" component={SatuGram} durationInFrames={v9.tl.total} {...common} />
    <Composition id="TigaRisiko" component={TigaRisiko} durationInFrames={v10.tl.total} {...common} />
    <Composition id="VolumeEmas" component={VolumeEmas} durationInFrames={v11.tl.total} {...common} />
    <Composition id="TigaStrategi" component={TigaStrategi} durationInFrames={v12.tl.total} {...common} />
    <Composition id="DanaKahwin" component={DanaKahwin} durationInFrames={v13.tl.total} {...common} />
    <Composition id="DanaHaji" component={DanaHaji} durationInFrames={v14.tl.total} {...common} />
    <Composition id="MenabungKaya" component={MenabungKaya} durationInFrames={v21.tl.total} {...common} />
    <Composition id="KayaSimpanan" component={KayaSimpanan} durationInFrames={v22.tl.total} {...common} />
    <Composition id="AutoDebitCabutan" component={AutoDebitCabutan} durationInFrames={v23.tl.total} {...common} />
    <CoverStills />
    <Composition id="TahniahDisember" component={TahniahDisember} durationInFrames={v24.tl.total} {...common} />
    <Composition id="ChecklistDisember" component={ChecklistDisember} durationInFrames={v25.tl.total} {...common} />
    <Composition id="AkaunGap" component={AkaunGap} durationInFrames={v26.tl.total} {...common} />
    <Composition id="ZakatEmas" component={ZakatEmas} durationInFrames={v27.tl.total} {...common} />
    <Composition id="DividenAsb" component={DividenAsb} durationInFrames={v28.tl.total} {...common} />
    <Composition id="DuaKesilapan" component={DuaKesilapan} durationInFrames={v29.tl.total} {...common} />
    <Composition id="DuitKahwin" component={DuitKahwin} durationInFrames={v30.tl.total} {...common} />
    <Composition id="KayaDulu" component={KayaDulu} durationInFrames={v31.tl.total} {...common} />
    <Composition id="Azam2027" component={Azam2027} durationInFrames={v32.tl.total} {...common} />
    <Composition id="BeliKereta" component={BeliKereta} durationInFrames={v33.tl.total} {...common} />
  </>
);
