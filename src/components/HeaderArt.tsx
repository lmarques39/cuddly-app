import React from 'react';
import { Image, useWindowDimensions } from 'react-native';

const ART = require('../../assets/design/topo_ecra.png');

// Figma "topo_ecra" (#114), measured on the 402pt-wide frame: the doodles
// bleed 16pt past the left edge, run 431pt wide and end ~175pt down.
const FRAME_WIDTH = 402;
const ART_LEFT = -16.4;
const ART_WIDTH = 431;
const ART_ASPECT = 1293 / 526;

/**
 * The hand-drawn doodle band at the top of the screens. Absolutely
 * positioned from the top of its parent: put it first inside the screen's
 * scroll content so it scrolls away with the page, and start the content
 * (the name banner) over its lower half. Screens use it through ScreenHeader.
 */
export function HeaderArt() {
  const { width } = useWindowDimensions();
  const scale = width / FRAME_WIDTH;
  const artWidth = ART_WIDTH * scale;
  return (
    <Image
      source={ART}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', top: 0, left: ART_LEFT * scale, width: artWidth, height: artWidth / ART_ASPECT }}
      resizeMode="contain"
    />
  );
}


/** How tall the doodle band is on a screen this wide. */
export function headerArtHeight(screenWidth: number): number {
  return (ART_WIDTH * (screenWidth / FRAME_WIDTH)) / ART_ASPECT;
}
