import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film} from './Film';
registerRoot(() => <Composition id="TimeTest" component={Film} width={1080} height={1920} fps={30} durationInFrames={1200} />);
