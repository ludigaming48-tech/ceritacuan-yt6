import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { PisaShort, PISA_FRAMES } from "./videos/pisa/Pisa";
import { SahamShort, SAHAM_FRAMES } from "./videos/saham/Saham";
import { FomoShort, FOMO_FRAMES } from "./videos/fomo/Fomo";
import { Saham2Short, SAHAM2_FRAMES } from "./videos/saham2/Saham2";
import { DepositoShort, DEPOSITO_FRAMES } from "./videos/deposito/Deposito";
import { BankRunShort, BANKRUN_FRAMES } from "./videos/bankrun/BankRun";
import { JualPanikShort, JUALPANIK_FRAMES } from "./videos/jualpanik/JualPanik";
import { Krisis1998Short, KRISIS1998_FRAMES } from "./videos/krisis1998/Krisis1998";
import { EmasPropertiShort, EMASPROPERTI_FRAMES } from "./videos/emasproperti/EmasProperti";
export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PisaShort" component={PisaShort} durationInFrames={PISA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SahamShort" component={SahamShort} durationInFrames={SAHAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FomoShort" component={FomoShort} durationInFrames={FOMO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Saham2Short" component={Saham2Short} durationInFrames={SAHAM2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DepositoShort" component={DepositoShort} durationInFrames={DEPOSITO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BankRunShort" component={BankRunShort} durationInFrames={BANKRUN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="JualPanikShort" component={JualPanikShort} durationInFrames={JUALPANIK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Krisis1998Short" component={Krisis1998Short} durationInFrames={KRISIS1998_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="EmasPropertiShort" component={EmasPropertiShort} durationInFrames={EMASPROPERTI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
