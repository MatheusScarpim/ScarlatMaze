export const avatarSkinTones = ['fair', 'light', 'medium', 'dark'] as const;
export const avatarHairColors = ['blonde', 'brown', 'black', 'red'] as const;
export const avatarHairStyles = ['short', 'long', 'curly', 'braids'] as const;
export const avatarAccessories = ['none', 'glasses', 'earrings'] as const;
export const avatarOutfitColors = ['sunrise', 'teal', 'violet', 'slate'] as const;

export type AvatarSkinTone = (typeof avatarSkinTones)[number];
export type AvatarHairColor = (typeof avatarHairColors)[number];
export type AvatarHairStyle = (typeof avatarHairStyles)[number];
export type AvatarAccessory = (typeof avatarAccessories)[number];
export type AvatarOutfitColor = (typeof avatarOutfitColors)[number];

export interface AvatarTraits {
  skinTone: AvatarSkinTone;
  hairColor: AvatarHairColor;
  hairStyle: AvatarHairStyle;
  accessory: AvatarAccessory;
  outfitColor: AvatarOutfitColor;
}

export const avatarDefaults: AvatarTraits = {
  skinTone: 'medium',
  hairColor: 'brown',
  hairStyle: 'short',
  accessory: 'none',
  outfitColor: 'sunrise'
};

export const avatarPalette = {
  skinTone: {
    fair: '#F5D6C6',
    light: '#E7B89E',
    medium: '#C58C6C',
    dark: '#8C5331'
  } satisfies Record<AvatarSkinTone, string>,
  hairColor: {
    blonde: '#F4D06F',
    brown: '#8F5B3E',
    black: '#2C1B18',
    red: '#C04A32'
  } satisfies Record<AvatarHairColor, string>,
  outfitColor: {
    sunrise: '#F36C21',
    teal: '#1B9AAA',
    violet: '#6C63FF',
    slate: '#2E3A59'
  } satisfies Record<AvatarOutfitColor, string>,
  accessory: {
    glasses: '#1F2933',
    earrings: '#D97706'
  } satisfies Record<Exclude<AvatarAccessory, 'none'>, string>
};

export const ensureAvatar = (avatar?: Partial<AvatarTraits> | null): AvatarTraits => ({
  ...avatarDefaults,
  ...(avatar ?? {})
});
