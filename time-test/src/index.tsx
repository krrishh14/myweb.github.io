import React from 'react';
import {Composition, registerRoot, Still} from 'remotion';
import {Film} from './Film';
import {Thumb} from './Thumb';
registerRoot(() => (
  <>
    <Composition id="TimeTest" component={Film} width={1080} height={1920} fps={30} durationInFrames={1200} />
    <Still id="ThumbTall" component={Thumb} width={1080} height={1920} />
    <Still id="ThumbWide" component={Thumb} width={1280} height={720} />
  </>
));
