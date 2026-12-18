import React from 'react';
import {Composition} from 'remotion';
import {Legion} from './Video';
import data from './data.json';

export const RemotionRoot: React.FC = () => {
	const total = (data as any).total ?? 300;
	return (
		<Composition id="Legion" component={Legion} durationInFrames={Math.ceil(total * 30)} fps={30} width={1920} height={1080} />
	);
};
