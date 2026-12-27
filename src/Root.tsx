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
import {SeratusVsSepuluh, v34} from './videos/v34';
import {EmasTiadaDividen, v35} from './videos/v35';
import {EmasTiadaIncome, v36} from './videos/v36';
import {Simpanan500, v37} from './videos/v37';
import {DinarRM2500, v38} from './videos/v38';
import {DanaKahwinDinar, v39} from './videos/v39';
import {DanaUmrahDinar, v40} from './videos/v40';
import {KahwinSimpanDuit, v41} from './videos/v41';
import {HadiahEbookPercuma, v42} from './videos/v42';
import {SeribuLimaDinar, v43} from './videos/v43';
import {SepuluhRibuDuaTahun, v44} from './videos/v44';
import {PetakBulat, v45} from './videos/v45';
import {SatuDinarLimaBulan, v46} from './videos/v46';
import {DividenAsbTertinggi, v47} from './videos/v47';
import {DapatDividenAsb, v48} from './videos/v48';
import {SimpanSikitSikit, v49} from './videos/v49';
import {LimaMatlamat, v50} from './videos/v50';
import {CaraCepatLimaDinar, v51} from './videos/v51';
import {DividenSepuluhRibu, v52} from './videos/v52';
import {KayaVsMewah, v53} from './videos/v53';
import {GajiHabis, v54} from './videos/v54';
import {EmasJatuh30, v55} from './videos/v55';
import {EmpatTipsTenang, v56} from './videos/v56';
import {DompetEmas, v57} from './videos/v57';
import {InflasiSejuta, v58} from './videos/v58';
import {SatuDinarKambing, v59} from './videos/v59';
import {KahwinDenganEmas, v60} from './videos/v60';
import {TugasDealer, v61} from './videos/v61';
import {TelefonHarta, v62} from './videos/v62';
import {MakinSeniorSibuk, v63} from './videos/v63';
import {BisnesDiwarisi, v64} from './videos/v64';
import {FormulaSeribu, v65} from './videos/v65';
import {TestimoniIncome, v66} from './videos/v66';
import {KisahTuanMudaRahman, v67} from './videos/v67';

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
    <Composition id="SeratusVsSepuluh" component={SeratusVsSepuluh} durationInFrames={v34.tl.total} {...common} />
    <Composition id="EmasTiadaDividen" component={EmasTiadaDividen} durationInFrames={v35.tl.total} {...common} />
    <Composition id="EmasTiadaIncome" component={EmasTiadaIncome} durationInFrames={v36.tl.total} {...common} />
    <Composition id="Simpanan500" component={Simpanan500} durationInFrames={v37.tl.total} {...common} />
    <Composition id="DinarRM2500" component={DinarRM2500} durationInFrames={v38.tl.total} {...common} />
    <Composition id="DanaKahwinDinar" component={DanaKahwinDinar} durationInFrames={v39.tl.total} {...common} />
    <Composition id="DanaUmrahDinar" component={DanaUmrahDinar} durationInFrames={v40.tl.total} {...common} />
    <Composition id="KahwinSimpanDuit" component={KahwinSimpanDuit} durationInFrames={v41.tl.total} {...common} />
    <Composition id="HadiahEbookPercuma" component={HadiahEbookPercuma} durationInFrames={v42.tl.total} {...common} />
    <Composition id="SeribuLimaDinar" component={SeribuLimaDinar} durationInFrames={v43.tl.total} {...common} />
    <Composition id="SepuluhRibuDuaTahun" component={SepuluhRibuDuaTahun} durationInFrames={v44.tl.total} {...common} />
    <Composition id="PetakBulat" component={PetakBulat} durationInFrames={v45.tl.total} {...common} />
    <Composition id="SatuDinarLimaBulan" component={SatuDinarLimaBulan} durationInFrames={v46.tl.total} {...common} />
    <Composition id="DividenAsbTertinggi" component={DividenAsbTertinggi} durationInFrames={v47.tl.total} {...common} />
    <Composition id="DapatDividenAsb" component={DapatDividenAsb} durationInFrames={v48.tl.total} {...common} />
    <Composition id="SimpanSikitSikit" component={SimpanSikitSikit} durationInFrames={v49.tl.total} {...common} />
    <Composition id="LimaMatlamat" component={LimaMatlamat} durationInFrames={v50.tl.total} {...common} />
    <Composition id="CaraCepatLimaDinar" component={CaraCepatLimaDinar} durationInFrames={v51.tl.total} {...common} />
    <Composition id="DividenSepuluhRibu" component={DividenSepuluhRibu} durationInFrames={v52.tl.total} {...common} />
    <Composition id="KayaVsMewah" component={KayaVsMewah} durationInFrames={v53.tl.total} {...common} />
    <Composition id="GajiHabis" component={GajiHabis} durationInFrames={v54.tl.total} {...common} />
    <Composition id="EmasJatuh30" component={EmasJatuh30} durationInFrames={v55.tl.total} {...common} />
    <Composition id="EmpatTipsTenang" component={EmpatTipsTenang} durationInFrames={v56.tl.total} {...common} />
    <Composition id="DompetEmas" component={DompetEmas} durationInFrames={v57.tl.total} {...common} />
    <Composition id="InflasiSejuta" component={InflasiSejuta} durationInFrames={v58.tl.total} {...common} />
    <Composition id="SatuDinarKambing" component={SatuDinarKambing} durationInFrames={v59.tl.total} {...common} />
    <Composition id="KahwinDenganEmas" component={KahwinDenganEmas} durationInFrames={v60.tl.total} {...common} />
    <Composition id="TugasDealer" component={TugasDealer} durationInFrames={v61.tl.total} {...common} />
    <Composition id="TelefonHarta" component={TelefonHarta} durationInFrames={v62.tl.total} {...common} />
    <Composition id="MakinSeniorSibuk" component={MakinSeniorSibuk} durationInFrames={v63.tl.total} {...common} />
    <Composition id="BisnesDiwarisi" component={BisnesDiwarisi} durationInFrames={v64.tl.total} {...common} />
    <Composition id="FormulaSeribu" component={FormulaSeribu} durationInFrames={v65.tl.total} {...common} />
    <Composition id="TestimoniIncome" component={TestimoniIncome} durationInFrames={v66.tl.total} {...common} />
    <Composition id="KisahTuanMudaRahman" component={KisahTuanMudaRahman} durationInFrames={v67.tl.total} {...common} />
  </>
);
