/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ExperienceStep {
  GATE = 0,
  DARKNESS = 1,
  SHRIKS_LOGO = 2,
  LOKIAI_LOGO = 3,
  FOUNDERS_REVEAL = 4,
  PERSONAL_MESSAGE = 5,
  THE_DECISION = 6,
  ACCEPTED_WARP = 7,
  DECLINED_SILENCE = 8,
}

export interface StarType {
  x: number;
  y: number;
  z: number;
  px: number;
  py: number;
}
